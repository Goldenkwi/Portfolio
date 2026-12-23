"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "@/src/components/uilib/toast/toast";
import { statuses, type ContentRecord, type Kind } from "./types";

function useContentMutation(kind: Kind, id?: string) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const list = `/admin/${kind}`;

  async function submit(event: FormEvent<HTMLFormElement>, operation: "save" | "status" | "delete") {
    event.preventDefault();
    if (inFlight.current) return;
    const form = new FormData(event.currentTarget);
    form.set("operation", operation);
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/content/${kind}/${id ?? "new"}`, { method: "POST", body: form });
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to update content.");
      toast(result.message);
      if (operation === "delete") router.replace(list);
      if (operation === "save") router.replace(`${list}/${result.id}`);
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update content.";
      setError(message);
      toast(message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  return { busy, error, submit };
}

export function ContentForm({ kind, record }: { kind: Kind; record?: ContentRecord }) {
  const { busy, error, submit } = useContentMutation(kind, record?.id);
  const published = record?.status === "published";
  return (
    <form className="admin-form" onSubmit={event => submit(event, "save")}>
      <label className="field">Name<input name="Name" defaultValue={record?.name} required maxLength={140} /></label>
      <label className="field">Description<textarea name="Description" defaultValue={record?.description} required={published || kind !== "projects"} rows={4} maxLength={4000} /></label>
      {kind === "projects" ? <>
        <label className="field">Tech Stack<input name="Tech Stack" defaultValue={record?.techStack.join(", ")} required={published} maxLength={1000} /><small>Separate items with commas.</small></label>
        <label className="field">Live Demo URL<input name="Live Demo URL" type="url" placeholder="https://" defaultValue={record?.liveDemoUrl ?? ""} required={published} maxLength={2048} /></label>
      </> : <label className="field">{kind === "experiences" ? "Event Date" : "Issued Date"}<input name="Date" type="date" required defaultValue={record?.eventDate ?? record?.issuedDate ?? ""} /></label>}
      <fieldset>
        <legend>Image{record ? " · Leave blank to keep existing image" : " · Required"}</legend>
        <label className="field">Upload image<input type="file" name="Image file" accept=".jpg,.jpeg,.png,.webp" /><small>JPG, PNG, or WEBP · Maximum 2 MB.</small></label>
        <label className="field">Or use an external image URL<input type="url" name="Image URL" placeholder="https://" maxLength={2048} /></label>
      </fieldset>
      {error && <p className="alert" role="alert">{error}</p>}
      <div><button className="cta cta-primary" disabled={busy} type="submit">{busy ? "SAVING…" : record ? "SAVE CHANGES" : "CREATE DRAFT"}</button></div>
    </form>
  );
}

export function AdminActions({ record }: { record: ContentRecord }) {
  const base = `/admin/${record.kind}/${record.id}`;
  const { busy, error, submit } = useContentMutation(record.kind, record.id);
  const confirm = useRef<HTMLDialogElement>(null);

  return (
    <>
      <div className="actions admin-actions">
        <Link className="cta cta-primary" href={`${base}/edit`}>EDIT ↗</Link>
        <form className="actions" onSubmit={event => submit(event, "status")}>
          <label className="field">Status
            <select name="Status" defaultValue={record.status} key={record.status} className="capitalize">
              {statuses.map(status => <option key={status}>{status}</option>)}
            </select>
          </label>
          <button className="cta self-end" disabled={busy} type="submit">CHANGE STATUS</button>
        </form>
        <button type="button" className="cta" disabled={busy} onClick={() => confirm.current?.showModal()}>PERMANENT DELETE</button>
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
      <dialog className="modal" ref={confirm} aria-labelledby="delete-title">
        <h2 id="delete-title">Permanently delete this item?</h2>
        <p className="muted mb-4">{record.name} and any local image will be removed.</p>
        <form onSubmit={event => { confirm.current?.close(); void submit(event, "delete"); }} className="actions">
          <button className="cta" type="button" onClick={() => confirm.current?.close()}>CANCEL</button>
          <button className="cta cta-primary" type="submit">DELETE PERMANENTLY</button>
        </form>
      </dialog>
    </>
  );
}
