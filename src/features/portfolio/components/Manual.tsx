"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Accordion } from "@/src/components/uilib/accordion/accordion";

const parts = [
  { id: "web", title: "Web apps", drawing: "The part you look at", content: <>Interfaces people can use without a manual, from the first screen to the admin panel. I work with Next.js, React and Laravel. <Link href="/projects/laporku">See LaporKu</Link></> },
  { id: "api", title: "APIs and databases", drawing: "The part you don’t see", content: <>Accounts, permissions, payments, and data that stays correct. I work with Laravel, NestJS, Express and PostgreSQL. <Link href="/projects/cheva-laundry">See Cheva Laundry</Link></> },
  { id: "ai", title: "AI that does a job", drawing: "The part that reads for you", content: <>Language models wired into a real product, to sort, search or remember things for you. I work with Python, FastAPI and PyTorch. <Link href="/projects/notes-rag">See Notes RAG</Link></> },
];

/** What Ammar can build, as a page of an old computer's manual. The drawing belongs to the part that is open. */
export function Manual() {
  const [open, setOpen] = useState(["web"]);
  const [shown, setShown] = useState("web");
  return <div className="manual">
    <h2>What can I build for you?</h2>
    <figure>
      {parts.map(({ id, drawing }) => <div key={id} data-on={id === shown || undefined} aria-hidden={id !== shown}>
        <Image src={`/manual/${id}.webp`} alt="" width={1200} height={900} sizes="(max-width: 860px) 92vw, 50vw" />
        <figcaption>{drawing}</figcaption>
      </div>)}
    </figure>
    <Accordion className="question-list" items={parts} value={open} onValueChange={next => { setOpen(next); if (next[0]) setShown(next[0]); }} collapsible />
  </div>;
}
