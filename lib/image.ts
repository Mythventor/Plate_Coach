"use client";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_EDGE = 1024;
const QUALITY = 0.8;

export type PreparedImage = { base64: string; mediaType: "image/jpeg"; previewUrl: string; width: number; height: number };

export class ImageError extends Error {}

async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup: () => void }> {
  if ("createImageBitmap" in window) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { source: bmp, width: bmp.width, height: bmp.height, cleanup: () => bmp.close() };
    } catch {
      /* fall back to <img> below (e.g. some HEIC/Safari cases) */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, cleanup: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    throw new ImageError("We couldn't open that photo. Try a JPG or PNG!");
  }
}

/** Resize to ≤1024px on the long edge and compress to JPEG (~0.8). Nothing is stored. */
export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) {
    throw new ImageError("That's not a photo. Try a picture of your plate!");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ImageError("That photo is too big (over 8MB). Try a smaller one!");
  }

  const { source, width, height, cleanup } = await decode(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageError("Your browser couldn't process that photo.");
  ctx.fillStyle = "#fff"; // flatten transparency for JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  cleanup();

  const dataUrl = canvas.toDataURL("image/jpeg", QUALITY);
  return { base64: dataUrl.split(",")[1], mediaType: "image/jpeg", previewUrl: dataUrl, width: w, height: h };
}
