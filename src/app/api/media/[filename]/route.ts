import { open } from "node:fs/promises";
import { constants } from "node:fs";
import { sessionActive } from "@/src/features/auth/oauth";
import { database } from "@/src/features/content/store";
import { mediaPath, mediaType } from "@/src/features/content/uploads";

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  const type = mediaType(filename);
  if (!type || !process.env.DATABASE_URL) return new Response(null, { status: 404 });
  try {
    const { rows: [record] } = await database().query<{ status: string }>(
      "SELECT status FROM portfolio_content WHERE image_file = $1", [filename],
    );
    if (!record || (record.status !== "published" && !await sessionActive("admin/github"))) return new Response(null, { status: 404 });
    const file = await open(await mediaPath(filename), constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
      const bytes = await file.readFile();
      return new Response(new Uint8Array(bytes), { headers: {
        "Content-Type": type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store",
      } });
    } finally {
      await file.close();
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, { status: 404 });
    console.error("Unable to serve media:", error);
    return new Response(null, { status: 503 });
  }
}
