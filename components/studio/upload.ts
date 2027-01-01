import type { Media } from "@/lib/posts";
import { supabaseBrowser } from "@/lib/supabase/browser";

export type Folder = "projects" | "posts" | "personal";

const LONGEST_SIDE = 2000;

/**
 * Shrinks a picture and stores it. Redrawing it also drops hidden details such
 * as the GPS location that phones save inside photos.
 */
export async function uploadImage(file: File, folder: Folder): Promise<Media> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error(`“${file.name}” couldn’t be opened. Use a JPG, PNG or WebP picture (iPhone HEIC files need converting first).`);
  });
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.86));
  let blob = await encode("image/webp");
  if (blob && blob.type !== "image/webp") {
    // Safari can't write WebP and hands back a huge PNG, so use JPEG there.
    // JPEG has no transparency; put white behind see-through parts.
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    blob = await encode("image/jpeg");
  }
  if (!blob) throw new Error(`“${file.name}” couldn’t be prepared for upload.`);

  const path = `${folder}/${crypto.randomUUID()}.${blob.type === "image/webp" ? "webp" : "jpg"}`;
  const bucket = supabaseBrowser().storage.from("media");
  const { error } = await bucket.upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw new Error(`“${file.name}” didn’t upload: ${error.message}`);
  return { url: bucket.getPublicUrl(path).data.publicUrl, path, width, height };
}

/** Clears out files nothing points to any more. Failing only wastes a little space. */
export async function removeUnused(before: Media[], after: Media[]) {
  const kept = new Set(after.map((m) => m.path));
  const gone = before.map((m) => m.path).filter((path) => path && !kept.has(path));
  if (gone.length) await supabaseBrowser().storage.from("media").remove(gone);
}
