# Plate Coach 🍽️

**Eat like a pro. No chef required.**

Plate Coach is a web app prototype that gives youth athletes (ages 10–16) a small piece of what pro athletes get from team chefs and dietitians:

- **Plate guides** — Pre-Game, Recovery, and Everyday plates with simple recipes
- **Snap My Plate** — upload a meal photo and get friendly feedback that explains *why*
- **Cook With What I Have** — type in ingredients and get a kid-friendly recipe
- **My Habit** — pick one habit and check it off daily

Built for *Sports, Technology, and Learning* (Northwestern University, Fall 2026). It's a demo / small-user-test prototype, not a production app.

> Plate Coach gives general tips, not medical advice. Talk to a doctor or dietitian about allergies or health questions.

---

## Set it up yourself

You need about 10 minutes, a computer, and (for the real AI) an AWS account.

### 1. Install the tools

- **Node.js 20 or newer**: download it from [nodejs.org](https://nodejs.org) (pick the LTS version). Check it with `node -v`.
- **Git**: [git-scm.com](https://git-scm.com/downloads). Check it with `git -v`.

### 2. Download the code and install

```bash
git clone https://github.com/Mythventor/Plate_Coach.git
cd Plate_Coach
npm install
```

### 3. Get an AI API key (Amazon Bedrock)

Plate Coach uses Amazon Nova 2 Lite on Amazon Bedrock to read meal photos and write recipes.

1. Sign in to the [AWS console](https://console.aws.amazon.com/). Create a free account if you don't have one (it needs a card for billing; each photo costs well under a cent).
2. In the region menu at the top right, pick **US East (N. Virginia)** (`us-east-1`), or the region you want to use.
3. Search for **Amazon Bedrock** and open it.
4. In the left menu, open **API keys** and generate a **long-term API key**. Set an expiry date that covers your testing or demo. (Short-term keys stop working after 12 hours.)
5. Copy the key right away. AWS only shows it once.
6. If a later step says the model isn't available, open **Model access** in the Bedrock menu and turn on **Amazon Nova 2 Lite**.

Keep the key private: don't paste it in chats, screenshots, or commits.

### 4. Put the key in `.env.local`

Copy the example settings file:

```bash
cp .env.example .env.local
```

Open `.env.local` in any text editor and paste your key:

```
AWS_BEARER_TOKEN_BEDROCK=paste-your-key-here
AWS_REGION=us-east-1
NEXT_PUBLIC_MOCK_MODE=false
```

`.env.local` is ignored by git, so your key never gets uploaded.

### 5. Start the app

```bash
npm run dev
```

Open http://localhost:3000. Click **Get Started**, fill in the quick setup, then try **Snap** with a meal photo. A real answer comes back in about 3 seconds.

No accounts or sign-in: the profile and habit streak are saved in the browser.

### No key? Use mock mode

Leave `AWS_BEARER_TOKEN_BEDROCK` empty (or set `NEXT_PUBLIC_MOCK_MODE=true`) and restart. The whole app still works with built-in answers: Snap My Plate cycles through three sample results, editing foods still updates the feedback, and Cook returns sample recipes that respect allergies. This is also the backup plan if the Wi-Fi fails during a demo.

### All settings (`.env.local`)

| Variable | What it does |
|---|---|
| `AWS_BEARER_TOKEN_BEDROCK` | Your Amazon Bedrock API key, used only by the server. **Never** prefix it with `NEXT_PUBLIC_`. |
| `AWS_REGION` | The AWS region the key works in (default `us-east-1`). |
| `NEXT_PUBLIC_MOCK_MODE` | `true` = built-in answers, no key or internet needed. Also turns on by itself when the key is empty. |
| `AI_MODEL` | Optional. Defaults to `us.amazon.nova-2-lite-v1:0`. Any Bedrock model that takes images and tool use through the Converse API works, for example `us.amazon.nova-pro-v1:0`. |
| `RATE_LIMIT_PER_HOUR` | Optional. Max AI requests per visitor per hour (default `20`). Raise it for accuracy-study sessions. |

After changing `.env.local`, stop the app (Ctrl+C) and run `npm run dev` again.

### Troubleshooting

| What you see | What to do |
|---|---|
| "Coach isn't set up yet… check the AI key" | The key is wrong, expired, or for another region, or the model isn't turned on. The terminal running `npm run dev` prints the exact reason on a line starting with `[ai]`. |
| Snap always shows the same three results in order | Mock mode is on. Check that the key is in `.env.local` and `NEXT_PUBLIC_MOCK_MODE=false`, then restart. |
| "Coach is helping lots of athletes right now" | You hit the hourly limit. Raise `RATE_LIMIT_PER_HOUR` and restart. |
| `npm install` fails | Check `node -v` shows 20 or newer. |

---

## Demo script

1. Landing → **Get Started** → one quick setup screen: *Jordan, 13, Soccer, peanut allergy*.
2. Home shows **Today's plate** (Recovery on weekdays, Everyday on weekends, Pre-Game on game days you add in Profile), a peanut-free recipe, and your habit.
3. Guides → **Pre-Game** → plate visual and "Why it works."
4. **Snap** → upload a photo of chicken, rice, and broccoli → detected foods, plate comparison, tips with whys.
5. Tap ✕ on a food → feedback updates.
6. **Cook** → `eggs, tortillas, cheese, spinach`, goal Recovery → recipe with "Ask an adult" flags.
7. **Home → Pick a habit** → "Bring a water bottle" → **I did it today** → the streak fills.

---

## Researcher page: `/eval`

Not linked in the app. Upload a photo, pick a meal type, run `/api/analyze`, record your judgment, and save the trial (stored in this browser's `localStorage`). **Export CSV** downloads every trial with the columns:

`trial_id, timestamp, meal_type, detected_foods, confidence, rating, foods_correct, missed, wrong, category_correct, kid_appropriate, notes, source, latency_ms`

The last two columns are extra context: `source` is `ai` or `mock` (so mock trials can be filtered out) and `latency_ms` is the round-trip time. The file is UTF-8 with a BOM, so it opens cleanly in Excel and Google Sheets.

Tip: running many trials? Set `RATE_LIMIT_PER_HOUR=200` for the session.

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project →** import the repo (framework: Next.js, no build settings to change).
3. Under **Settings → Environment Variables**, add `AWS_BEARER_TOKEN_BEDROCK` and `AWS_REGION` (and `NEXT_PUBLIC_MOCK_MODE=false`). Use a long-term key with an expiry past your demo.
4. Deploy, then open the URL on a phone. Use the browser's "Add to Home Screen" for an app-like icon.

The in-memory rate limit is per server instance, which is fine for a prototype.

---

## How it's built

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui (Base UI) |
| Icons / motion | lucide-react, framer-motion (respects reduced motion) |
| AI | Amazon Bedrock (Nova 2 Lite by default) through the Converse API, called only from server routes; answers come back as JSON and are validated by zod |
| State | `localStorage` via a small `useProfile` hook — no accounts, no database |

```
app/            routes (landing, onboarding, home, guides, recipes, snap, cook, habit, profile, about, eval)
app/api/        analyze (photo → feedback), feedback (edited food list → feedback), cook (ingredients → recipe)
components/     PlateVisual, FoodCategoryBadge, TipCard, RecipeCard, StepList, HabitStreak, nav, states…
content/        guides, recipes, habits, tips, sports, allergens
lib/            AI client (ai.ts), prompts, zod schemas, guards, mocks, local rule-based coach,
                allergy/diet filters, image resize, storage, dates
```

### Safety rails (product principles in code)

- **No calories, weight, or body talk.** Prompts forbid it, and `lib/guards.ts` checks every AI answer for banned language. Unsafe answers are retried once, then unsafe tips are dropped and replaced by the rule-based coach.
- **Allergies & diet.** Recipe lists are filtered (`lib/filters.ts`). AI "level it up" tips and generated recipes are checked against the athlete's allergies and diet on the server, and conflicting tips never reach the kid.
- **Kitchen safety.** Generated steps that mention the stove, oven, knives, or hot pans are always flagged "Ask an adult to help."
- **Privacy.** Photos are resized in the browser (max 1024px, JPEG ~0.8), sent once for analysis, and never stored or logged. Only errors are logged. The athlete's name is never sent to the AI.
- **Cost guards.** 8MB client upload limit, 1024px images, 30s timeout, and a per-IP hourly rate limit.

### Scripts

```bash
npm run dev     # local dev server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```
