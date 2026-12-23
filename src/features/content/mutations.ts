import type { PoolClient } from "pg";
import { database, recordColumns } from "./store";
import { InputError, deleteUpload, validateUpload, writeUpload } from "./uploads";
import { isStatus, type ContentRecord, type Kind, type Status } from "./types";

const mediaLock = 1827114;

function text(form: FormData, key: string, max: number) {
  const value = form.get(key);
  if (typeof value !== "string") return "";
  if (value.length > max) throw new InputError(`${key} exceeds ${max} characters.`);
  return value.trim();
}

function httpsUrl(raw: string, label: string) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    // Use a field-specific validation error below.
  }
  throw new InputError(`${label} must be a valid HTTPS URL.`);
}

function eventDay(form: FormData, key: string) {
  const value = text(form, key, 10);
  const date = new Date(value);
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date.getTime()) || !date.toISOString().startsWith(value)) {
    throw new InputError("Enter a valid calendar date.");
  }
  return value;
}

function validatePublication(kind: Kind, status: Status, values: Pick<ContentRecord, "description" | "techStack" | "liveDemoUrl">) {
  if (kind !== "projects" && !values.description) throw new InputError("Description is required.");
  if (kind === "projects" && status === "published" && (!values.description || !values.techStack.length || !values.liveDemoUrl)) {
    throw new InputError("A published Project requires a description, a technology, and a Live Demo URL.");
  }
}

async function allocateSlug(client: PoolClient, name: string) {
  const base = name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").slice(0, 90).replace(/^-|-$/g, "") || "project";
  const { rows } = await client.query<{ slug: string }>(
    "SELECT slug FROM portfolio_content WHERE slug = $1 OR slug LIKE $2", [base, `${base}-%`],
  );
  const existing = new Set(rows.map(row => row.slug));
  let slug = base;
  for (let i = 2; existing.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}

async function cleanup(client: PoolClient) {
  const { rows } = await client.query<{ filename: string }>(`
    SELECT filename FROM media_cleanup
    WHERE NOT EXISTS (SELECT 1 FROM portfolio_content WHERE image_file = filename)
  `);
  let complete = true;
  for (const { filename } of rows) {
    try {
      await deleteUpload(filename);
      await client.query("DELETE FROM media_cleanup WHERE filename = $1", [filename]);
    } catch (error) {
      complete = false;
      console.error("Persistent media cleanup failed:", error);
    }
  }
  return complete;
}

export async function retryMediaCleanup() {
  const client = await database().connect();
  let failure: Error | undefined;
  try {
    const { rows: [lock] } = await client.query<{ acquired: boolean }>(
      "SELECT pg_try_advisory_lock($1) AS acquired", [mediaLock],
    );
    if (lock.acquired) {
      try {
        await cleanup(client);
      } finally {
        await client.query("SELECT pg_advisory_unlock($1)", [mediaLock]);
      }
    }
  } catch (error) {
    failure = error as Error;
    throw error;
  } finally {
    client.release(failure);
  }
}

export async function mutateContent(kind: Kind, id: string | null, operation: "save" | "status" | "delete", form: FormData) {
  const client = await database().connect();
  let locked = false;
  try {
    // Serialize content writes and the filesystem cleanup across server instances.
    await client.query("SELECT pg_advisory_lock($1)", [mediaLock]);
    locked = true;
    const { rows: [previous] } = id
      ? await client.query<ContentRecord>(`SELECT ${recordColumns} FROM portfolio_content WHERE kind = $1 AND id = $2`, [kind, id])
      : { rows: [] };
    if (id && !previous) throw new InputError("This item no longer exists.");

    let upload: Awaited<ReturnType<typeof validateUpload>> | undefined;
    let imageUrl = previous?.imageUrl ?? null;
    let imageFile = previous?.imageFile ?? null;
    const status = operation === "status" ? form.get("Status") : (previous?.status ?? "draft");
    if (!isStatus(status)) throw new InputError("Invalid status.");

    let fields: Pick<ContentRecord, "name" | "description" | "techStack" | "liveDemoUrl" | "eventDate" | "issuedDate"> | undefined;
    if (operation === "save") {
      const name = text(form, "Name", 140);
      if (!name) throw new InputError("Name is required.");
      const description = text(form, "Description", 4000);
      const techStack = kind === "projects" ? [...new Set(text(form, "Tech Stack", 1000).split(",").map(tag => tag.trim()).filter(Boolean))] : [];
      const liveDemoUrl = kind === "projects" ? httpsUrl(text(form, "Live Demo URL", 2048), "Live Demo URL") : null;
      fields = {
        name, description, techStack, liveDemoUrl,
        eventDate: kind === "experiences" ? eventDay(form, "Date") : null,
        issuedDate: kind === "certifications" ? eventDay(form, "Date") : null,
      };
      validatePublication(kind, status, fields);
      const file = form.get("Image file");
      const suppliedUrl = httpsUrl(text(form, "Image URL", 2048), "Image URL");
      if (file instanceof File && file.size) {
        if (suppliedUrl) throw new InputError("Choose either an image file or an image URL.");
        upload = await validateUpload(file);
        imageFile = upload.filename;
        imageUrl = null;
      } else if (suppliedUrl) {
        imageUrl = suppliedUrl;
        imageFile = null;
      }
      if (!imageFile && !imageUrl) throw new InputError("Provide an image file or a URL.");
    }

    if (operation === "status" && previous) validatePublication(kind, status, previous);
    if (upload) {
      // Journal the new file before writing it so a crash cannot leave an untracked upload.
      await client.query("INSERT INTO media_cleanup VALUES ($1)", [upload.filename]);
      await writeUpload(upload);
    }

    await client.query("BEGIN");
    let recordId = id;
    if (operation === "delete") {
      await client.query("DELETE FROM portfolio_content WHERE id = $1", [id]);
    } else if (operation === "status") {
      await client.query("UPDATE portfolio_content SET status = $1 WHERE id = $2", [status, id]);
    } else if (fields) {
      const values = [fields.name, fields.description, fields.techStack, fields.liveDemoUrl, fields.eventDate, fields.issuedDate, imageUrl, imageFile];
      if (id) {
        await client.query(`
          UPDATE portfolio_content SET name=$1, description=$2, tech_stack=$3, live_demo_url=$4,
          event_date=$5, issued_date=$6, image_url=$7, image_file=$8 WHERE id=$9
        `, [...values, id]);
      } else {
        const slug = kind === "projects" ? await allocateSlug(client, fields.name) : null;
        const { rows: [created] } = await client.query<{ id: string }>(`
          INSERT INTO portfolio_content (name, description, tech_stack, live_demo_url, event_date,
          issued_date, image_url, image_file, kind, slug) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id
        `, [...values, kind, slug]);
        recordId = created.id;
      }
    }
    if (upload) await client.query("DELETE FROM media_cleanup WHERE filename=$1", [upload.filename]);
    if (previous?.imageFile && (operation === "delete" || previous.imageFile !== imageFile)) {
      await client.query("INSERT INTO media_cleanup VALUES ($1) ON CONFLICT DO NOTHING", [previous.imageFile]);
    }
    await client.query("COMMIT");
    const complete = await cleanup(client).catch(error => {
      console.error("Unable to read media cleanup queue:", error);
      return false;
    });
    return { id: recordId, complete };
  } catch (error) {
    if (locked) {
      if (client.getTransactionStatus() === "T" || client.getTransactionStatus() === "E") await client.query("ROLLBACK").catch(() => {});
      await cleanup(client).catch(cleanupError => console.error("Unable to retry media cleanup:", cleanupError));
    }
    throw error;
  } finally {
    if (locked) {
      try {
        await client.query("SELECT pg_advisory_unlock($1)", [mediaLock]);
        client.release();
      } catch (error) {
        client.release(error as Error);
      }
    } else {
      client.release();
    }
  }
}
