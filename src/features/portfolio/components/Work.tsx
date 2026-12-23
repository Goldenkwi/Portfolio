"use client";

import Link from "next/link";
import { Picture, ProjectImage } from "./Media";

export type WorkItem = { name: string; href: string; image: string; field: string; project?: boolean };

export function Work({ items, archive = false }: { items: WorkItem[]; archive?: boolean }) {
  const Heading = archive ? "h1" : "h2";
  return <div className="work-index">
    <div className="work-title">
      <Heading aria-label="Work"><span aria-hidden="true">w<i>o</i>rk</span></Heading>
      {!archive && <Link href="/projects">All projects ↗</Link>}
    </div>
    {items.map(item => <article key={item.href} className="work-row" onPointerMove={event => {
      if (event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--cursor", `${Math.max(39, Math.min(76, (event.clientX - rect.left) / rect.width * 100))}%`);
    }}>
      <Link href={item.href}>
        <strong>{item.name}</strong><small>{item.field}</small><span aria-hidden="true">↖</span>
        <div className="work-preview"><Picture src={item.image} alt="" /></div>
      </Link>
      {item.project && <ProjectImage name={item.name} src={item.image} />}
    </article>)}
  </div>;
}
