"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Accordion } from "@/src/components/uilib/accordion/accordion";

const parts = [
  { id: "web", title: "Send a report", drawing: "Next.js → POST /api/reports", content: <>A resident writes “Lampu jalan mati” (street light out) and hits send. The Next.js form passes their own words to the API. They don’t have to know which department fixes the light.</> },
  { id: "ai", title: "Ask the model", drawing: "Laravel → FastAPI → IndoBERT", content: <>I gave the AI service three seconds to suggest a category and urgency. If it takes longer, Laravel moves on. <Link href="/projects/laporku#wait">Try the timeout</Link></> },
  { id: "api", title: "Save it either way", drawing: "MySQL → Pending review", content: <>My backend saves the report and its first history entry in MySQL, even if the model never answers. An officer checks the report and the resident can follow its progress.</> },
];

/** One illustrated page of the manual for each step in a LaporKu report. */
export function Manual() {
  const [open, setOpen] = useState(["web"]);
  return <div className="manual">
    <h2 id="manual-title">Behind the click</h2>
    <figure>
      {parts.map(({ id, drawing }) => <div key={id} data-on={id === open[0] || undefined} aria-hidden={id !== open[0]}>
        <Image src={`/manual/${id}.webp`} alt="" width={1200} height={900} sizes="(max-width: 860px) 92vw, 50vw" />
        <figcaption>{drawing}</figcaption>
      </div>)}
    </figure>
    <div className="manual-steps">
      <p>What happens when someone reports a broken street light in LaporKu?</p>
      <Accordion className="question-list" items={parts} value={open} onValueChange={setOpen} />
      <Link href="/projects/laporku">Read the case study →</Link>
    </div>
  </div>;
}
