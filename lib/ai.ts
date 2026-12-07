import "server-only";
import {
  BedrockRuntimeClient,
  ConverseCommand,
  type ContentBlock,
  type ToolInputSchema,
} from "@aws-sdk/client-bedrock-runtime";
import { z } from "zod";

/**
 * Amazon Nova 2 Lite on Amazon Bedrock: low cost, fast, and reads photos well.
 * Override with AI_MODEL (any Bedrock model that supports images and tool use
 * through the Converse API, e.g. us.amazon.nova-pro-v1:0).
 */
export const MODEL = process.env.AI_MODEL || "us.amazon.nova-2-lite-v1:0";

/** Overall time budget per AI request (spec: 30s timeout). */
const TIME_BUDGET_MS = 30_000;

/** Mock mode is on when asked for, or when no Bedrock API key is set. */
export function isMockMode() {
  return process.env.NEXT_PUBLIC_MOCK_MODE === "true" || !process.env.AWS_BEARER_TOKEN_BEDROCK;
}

let client: BedrockRuntimeClient | null = null;
function getClient() {
  // The AWS SDK reads the API key from AWS_BEARER_TOKEN_BEDROCK.
  if (!client) client = new BedrockRuntimeClient({ region: process.env.AWS_REGION || "us-east-1", maxAttempts: 1 });
  return client;
}

/** A failure we can explain to a kid. `status` is the HTTP status our route returns. */
export class CoachError extends Error {
  constructor(
    public code: "timeout" | "busy" | "refusal" | "bad_output" | "config" | "unknown",
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export function toCoachError(err: unknown): CoachError {
  if (err instanceof CoachError) return err;
  const name = err instanceof Error ? err.name : "";
  const status = (err as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;

  if (name === "TimeoutError" || name === "AbortError" || name === "ModelTimeoutException") {
    return new CoachError("timeout", 504, "Coach is taking too long right now. Try again in a moment!");
  }
  if (
    ["AccessDeniedException", "UnrecognizedClientException", "ExpiredTokenException", "ResourceNotFoundException"].includes(name) ||
    status === 401 ||
    status === 403
  ) {
    return new CoachError("config", 500, "Coach isn't set up yet. Ask the grown-up running this app to check the AI key.");
  }
  if (name === "ThrottlingException" || name === "ServiceQuotaExceededException" || status === 429) {
    return new CoachError("busy", 429, "Coach is helping lots of athletes right now. Try again in a minute!");
  }
  if (name === "ValidationException" || status === 400) {
    return new CoachError("unknown", 400, "Coach couldn't read that. Try a different photo!");
  }
  if (status && status >= 500) {
    return new CoachError("busy", 503, "Coach is taking a quick break. Try again in a moment!");
  }
  if (!status && err instanceof Error && /ENOTFOUND|ECONNREFUSED|ECONNRESET|fetch failed|socket/i.test(err.message)) {
    return new CoachError("timeout", 503, "Coach can't connect right now. Check your internet and try again!");
  }
  return new CoachError("unknown", 500, "Something went sideways. Try again!");
}

export type UserContent = (
  | { type: "text"; text: string }
  | { type: "image"; mediaType: "image/jpeg" | "image/png" | "image/webp"; base64: string }
)[];

function toBlocks(content: UserContent): ContentBlock[] {
  return content.map((c): ContentBlock =>
    c.type === "text"
      ? { text: c.text }
      : {
          image: {
            format: c.mediaType === "image/png" ? "png" : c.mediaType === "image/webp" ? "webp" : "jpeg",
            source: { bytes: Buffer.from(c.base64, "base64") },
          },
        }
  );
}

const TOOL_NAME = "submit_answer";

/**
 * Asks the model for an answer shaped like `schema`. The schema is sent as the
 * input of a single required tool, so the reply comes back as JSON; we then
 * validate it with zod. Retries once (within a 30s budget) if the JSON doesn't
 * match or `validate` rejects it as unsafe.
 */
export async function generateStructured<S extends z.ZodType>(opts: {
  system: string;
  content: UserContent;
  schema: S;
  maxTokens?: number;
  validate?: (value: z.infer<S>) => string | null;
}): Promise<z.infer<S>> {
  const started = Date.now();
  const jsonSchema = z.toJSONSchema(opts.schema) as Record<string, unknown>;
  delete jsonSchema.$schema;
  let lastProblem = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    const remaining = TIME_BUDGET_MS - (Date.now() - started);
    if (attempt > 0 && remaining < 8_000) break;

    const blocks = toBlocks(opts.content);
    if (attempt > 0) {
      blocks.push({ text: `Your last answer had a problem (${lastProblem}). Follow every rule and answer again with the ${TOOL_NAME} tool.` });
    }

    try {
      const res = await getClient().send(
        new ConverseCommand({
          modelId: MODEL,
          system: [{ text: opts.system }],
          messages: [{ role: "user", content: blocks }],
          inferenceConfig: { maxTokens: opts.maxTokens ?? 4000, temperature: 0.3 },
          toolConfig: {
            tools: [
              {
                toolSpec: {
                  name: TOOL_NAME,
                  description: "Return your full answer. Always call this tool exactly once.",
                  inputSchema: { json: jsonSchema } as ToolInputSchema,
                },
              },
            ],
            toolChoice: { tool: { name: TOOL_NAME } },
          },
        }),
        { abortSignal: AbortSignal.timeout(Math.max(remaining, 1_000)) }
      );

      if (res.stopReason === "guardrail_intervened" || res.stopReason === "content_filtered") {
        throw new CoachError("refusal", 422, "Coach couldn't help with that one. Try a photo of just your food!");
      }

      const toolUse = res.output?.message?.content?.find((b) => b.toolUse?.name === TOOL_NAME)?.toolUse;
      if (!toolUse || res.stopReason === "max_tokens") {
        lastProblem = "the answer was missing or cut off";
        continue;
      }

      const parsed = opts.schema.safeParse(toolUse.input);
      if (!parsed.success) {
        lastProblem = `the JSON didn't match the schema: ${parsed.error.issues
          .slice(0, 3)
          .map((i) => `${i.path.join(".")} ${i.message}`)
          .join("; ")}`;
        continue;
      }

      const issue = opts.validate?.(parsed.data);
      if (issue) {
        lastProblem = issue;
        continue;
      }
      return parsed.data;
    } catch (err) {
      const coachErr = toCoachError(err);
      // Log the provider's reason (never the photo) so setup problems are easy to spot.
      if (!(err instanceof CoachError)) console.error(`[ai] ${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}`);
      throw coachErr;
    }
  }
  throw new CoachError("bad_output", 502, "Coach got a little mixed up. Try again!");
}
