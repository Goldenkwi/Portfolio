import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { appOrigin, sessionActive } from "@/src/features/auth/oauth";
import { mutateContent } from "@/src/features/content/mutations";
import { isId, isKind } from "@/src/features/content/types";
import { InputError, maxImageBytes } from "@/src/features/content/uploads";

export async function POST(request: NextRequest, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const origin = appOrigin(request);
  if (!origin || request.headers.get("origin") !== origin) return Response.json({ error: "Request origin is not allowed." }, { status: 403 });
  if (!await sessionActive("admin/github")) return Response.json({ error: "Sign in to manage content." }, { status: 401 });
  const { kind, id } = await params;
  if (!isKind(kind) || (id !== "new" && !isId(id))) return Response.json({ error: "Invalid content route." }, { status: 404 });

  const length = Number(request.headers.get("content-length"));
  if (!length || length > maxImageBytes + 32 * 1024) return Response.json({ error: "Image exceeds the 2 MB limit or the request length is invalid." }, { status: 413 });
  const form = await request.formData().catch(() => null);
  const operation = form?.get("operation");
  if (!form || (operation !== "save" && operation !== "status" && operation !== "delete") || (id === "new" && operation !== "save")) {
    return Response.json({ error: "Invalid content action." }, { status: 400 });
  }
  try {
    const result = await mutateContent(kind, id === "new" ? null : id, operation, form);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/projects/[slug]", "page");
    revalidatePath("/journey");
    const messages = { save: "Content saved.", status: "Status updated.", delete: "Content permanently deleted." };
    return Response.json({
      id: result.id,
      message: result.complete ? messages[operation] : "Content updated. Local image cleanup is pending a retry.",
    });
  } catch (error) {
    if (error instanceof InputError) return Response.json({ error: error.message }, { status: 400 });
    console.error("Content mutation failed:", error);
    return Response.json({ error: "Content could not be updated. Check database and storage configuration." }, { status: 503 });
  }
}
