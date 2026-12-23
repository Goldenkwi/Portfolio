"use client";

import { useId, useRef, useState } from "react";
import type { ContentRecord } from "@/src/features/content/types";

export function Picture({ src, alt, lightbox = false }: { src: string; alt: string; lightbox?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src) {
    return <div className="picture-placeholder" role="img" aria-label={`Placeholder for ${alt}`} aria-hidden={!alt || undefined}>[ · ]</div>;
  }
  // eslint-disable-next-line @next/next/no-img-element -- Admin may supply any valid external image URL.
  return <img className={lightbox ? "modal-image" : "content-photo"} src={src} alt={alt} onError={() => setFailedSrc(src)} loading={lightbox ? "eager" : "lazy"} />;
}

export function ProjectImage({ src, name }: { src: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [opened, setOpened] = useState(false);
  return (
    <>
      <button type="button" className="media-button" onClick={() => { setOpened(true); dialog.current?.showModal(); }} aria-label={`Enlarge image: ${name}`}>
        <Picture src={src} alt={name} />
        <span className="media-zoom" aria-hidden="true">⤢</span>
      </button>
      <dialog className="modal" ref={dialog} aria-labelledby={id} onClose={() => setOpened(false)}>
        <h2 id={id} className="sr-only">{name}</h2>
        <button type="button" className="cta-close" onClick={() => dialog.current?.close()} aria-label="Close image">✕</button>
        {opened && <Picture src={src} alt={name} lightbox />}
      </dialog>
    </>
  );
}

export function JourneyCard({ entry }: { entry: ContentRecord }) {
  const modal = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [opened, setOpened] = useState(false);
  const type = entry.kind === "experiences" ? "Experience" : "Certification";
  const date = entry.eventDate ?? entry.issuedDate ?? "";
  const dateLabel = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(date));
  return (
    <article className="catalog-card">
      <button type="button" className="journey-card" onClick={() => { setOpened(true); modal.current?.showModal(); }}>
        <div className="w-full">
          <Picture src={entry.image} alt="" />
          <span className="spec-label mt-3">{type}<time dateTime={date}>{dateLabel}</time></span>
          <h2>{entry.name}</h2>
        </div>
        <span className="period" aria-hidden="true">↗</span>
      </button>
      <dialog className="modal" ref={modal} aria-labelledby={id} onClose={() => setOpened(false)}>
        <button type="button" className="cta-close" onClick={() => modal.current?.close()} aria-label="Close detail">✕</button>
        <p className="eyebrow journey-meta">{type} <time dateTime={date}>{dateLabel}</time></p>
        <h2 id={id}>{entry.name}</h2>
        <p className="plain mb-4">{entry.description}</p>
        {opened && <ProjectImage src={entry.image} name={entry.name} />}
      </dialog>
    </article>
  );
}
