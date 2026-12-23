import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { sessionActive } from "@/src/features/auth/oauth";
import { adminContent, adminRecord } from "@/src/features/content/store";
import { contentLabels, isId, isKind, isStatus, statuses } from "@/src/features/content/types";
import { AdminActions, ContentForm } from "@/src/features/content/AdminForms";
import { Picture } from "@/src/features/portfolio/components/Media";

export default async function ManagePage({ params, searchParams }: {
  params: Promise<{ kind: string; entry?: string[] }>;
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  if (!await sessionActive("admin/github")) redirect("/admin/login");
  const { kind, entry } = await params;
  if (!isKind(kind)) notFound();
  const [singular, plural] = contentLabels[kind];
  const list = `/admin/${kind}`;

  if (!entry?.length) {
    const filter = (await searchParams).status;
    const status = isStatus(filter) ? filter : null;
    const rows = await adminContent(kind, status);
    return (
      <>
        <p className="eyebrow">CONTENT / MANAGE</p>
        <h1>{plural}</h1>
        <Link href={`${list}/new`} className="cta cta-primary">NEW {singular.toUpperCase()} +</Link>
        <nav className="actions admin-filters" aria-label="Filter by status">
          <Link className="cta" href={list} aria-current={status === null ? "page" : undefined}>All</Link>
          {statuses.map(option => <Link className="cta capitalize" key={option} href={`${list}?status=${option}`} aria-current={status === option ? "page" : undefined}>{option}</Link>)}
        </nav>
        {rows.length ? (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th scope="col">Name</th><th scope="col">Date</th><th scope="col">Status</th></tr></thead>
              <tbody>{rows.map(row => (
                <tr key={row.id}>
                  <td><Link className="text-link" href={`${list}/${row.id}`}>{row.name} ↗</Link></td>
                  <td>{row.eventDate ?? row.issuedDate ?? row.createdAt.slice(0, 10)}</td>
                  <td className="capitalize">{row.status}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p>No items match this status.</p>}
      </>
    );
  }
  if (entry[0] === "new" && entry.length === 1) {
    return <><Link href={list} className="text-link">← {plural}</Link><h1>New {singular}</h1><ContentForm kind={kind} /></>;
  }

  const [id, mode] = entry;
  if (!isId(id) || entry.length > 2 || (mode && mode !== "edit")) notFound();
  const record = await adminRecord(kind, id);
  if (!record) notFound();
  if (mode === "edit") return <><Link className="text-link" href={`${list}/${id}`}>← DETAILS</Link><h1>Edit {singular}</h1><ContentForm kind={kind} record={record} /></>;

  return (
    <>
      <Link href={list} className="text-link">← {plural}</Link>
      <h1>{record.name}</h1>
      <p className="eyebrow">{singular} / {record.status.toUpperCase()}</p>
      <div className="admin-thumb"><Picture src={record.image} alt={record.name} /></div>
      <dl className="grid gap-2">
        <div><dt className="muted">Description</dt><dd className="plain">{record.description || "—"}</dd></div>
        <div><dt className="muted">Image source</dt><dd className="break-all">{record.imageUrl ?? `Local upload: ${record.imageFile}`}</dd></div>
        {kind === "projects" ? <>
          <div><dt className="muted">Slug</dt><dd>{record.slug}</dd></div>
          <div><dt className="muted">Tech Stack</dt><dd>{record.techStack.join(", ") || "—"}</dd></div>
          <div><dt className="muted">Live Demo URL</dt><dd className="break-all">{record.liveDemoUrl ?? "—"}</dd></div>
        </> : <div><dt className="muted">Date</dt><dd>{record.eventDate ?? record.issuedDate}</dd></div>}
        <div><dt className="muted">Created</dt><dd>{record.createdAt}</dd></div>
      </dl>
      <AdminActions record={record} />
    </>
  );
}
