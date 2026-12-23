import { randomUUID } from "node:crypto";
import { mkdir, realpath, unlink, writeFile } from "node:fs/promises";
import { isAbsolute, resolve, sep } from "node:path";
import sharp from "sharp";

export const maxImageBytes = 2 * 1024 * 1024;
const extensions = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

export function mediaType(filename: string) {
  const match = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp)$/.exec(filename);
  return match ? extensions[match[1] as keyof typeof extensions] : undefined;
}

export async function mediaPath(filename: string) {
  if (!mediaType(filename)) throw new Error("Invalid local image filename.");
  const dir = process.env.UPLOAD_DIR;
  if (!dir || !isAbsolute(dir)) throw new Error("Persistent upload directory is not configured.");
  await mkdir(dir, { recursive: true });
  const canonical = await realpath(dir);
  const app = await realpath(process.cwd());
  if (canonical === app || canonical.startsWith(app + sep)) {
    throw new Error("Upload directory must be outside the application.");
  }
  return resolve(canonical, filename);
}

export async function validateUpload(file: File) {
  if (file.size > maxImageBytes) throw new InputError("Image exceeds the 2 MB limit.");
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/^jpeg$/, "jpg") as keyof typeof extensions;
  if (!Object.hasOwn(extensions, extension) || extensions[extension] !== file.type) {
    throw new InputError("Upload a JPG, PNG, or WEBP image.");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const image = sharp(bytes, { limitInputPixels: 25_000_000 });
  try {
    const expected = extension === "jpg" ? "jpeg" : extension;
    if ((await image.metadata()).format !== expected) throw new Error("Unexpected image type.");
    await image.stats(); // Decode the pixels to reject corrupt or truncated files.
  } catch {
    throw new InputError("The image is invalid or exceeds 25 megapixels.");
  }
  return { filename: `${randomUUID()}.${extension}`, bytes };
}

export async function writeUpload(upload: Awaited<ReturnType<typeof validateUpload>>) {
  await writeFile(await mediaPath(upload.filename), upload.bytes, { flag: "wx", mode: 0o640, flush: true });
}

export async function deleteUpload(filename: string) {
  try {
    await unlink(await mediaPath(filename));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

export class InputError extends Error {}
