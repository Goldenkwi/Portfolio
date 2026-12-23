import { Pool } from "pg";
import { connection } from "next/server";
import type { ContentRecord, Kind, Status } from "./types";

let pool: Pool | undefined;
export function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Database configuration is missing.");
  return pool ??= new Pool({ connectionString, connectionTimeoutMillis: 3000, statement_timeout: 8000 });
}

export const recordColumns = `
  id, kind, status, name, slug, description,
  tech_stack AS "techStack", live_demo_url AS "liveDemoUrl",
  event_date::text AS "eventDate", issued_date::text AS "issuedDate",
  image_url AS "imageUrl", image_file AS "imageFile",
  COALESCE(image_url, '/api/media/' || image_file) AS image,
  created_at::text AS "createdAt"
`;

export async function publishedContent(kind: "projects" | "journey", limit?: number) {
  await connection();
  if (!process.env.DATABASE_URL) return [];
  const projects = kind === "projects";
  const { rows } = await database().query<ContentRecord>(`
    SELECT ${recordColumns} FROM portfolio_content
    WHERE status = 'published' AND (kind = 'projects') = $1
    ORDER BY COALESCE(event_date, issued_date) DESC NULLS LAST, created_at DESC, id DESC
    LIMIT $2
  `, [projects, limit ?? null]);
  return rows;
}

export async function publishedProject(slug: string) {
  await connection();
  if (!process.env.DATABASE_URL) return;
  const { rows } = await database().query<ContentRecord>(`
    SELECT ${recordColumns} FROM portfolio_content WHERE slug = $1 AND status = 'published'
  `, [slug]);
  return rows[0];
}

export async function adminContent(kind: Kind, status: Status | null) {
  const { rows } = await database().query<ContentRecord>(`
    SELECT ${recordColumns} FROM portfolio_content
    WHERE kind = $1 AND ($2::text IS NULL OR status = $2)
    ORDER BY COALESCE(event_date, issued_date) DESC NULLS LAST, created_at DESC, id DESC
  `, [kind, status]);
  return rows;
}

export async function adminRecord(kind: Kind, id: string) {
  const { rows } = await database().query<ContentRecord>(`
    SELECT ${recordColumns} FROM portfolio_content WHERE kind = $1 AND id = $2
  `, [kind, id]);
  return rows[0];
}

export async function contentCounts() {
  const { rows } = await database().query<{ kind: Kind; status: Status; total: number }>(`
    SELECT kind, status, count(*)::int AS total FROM portfolio_content GROUP BY kind, status
  `);
  return rows;
}
