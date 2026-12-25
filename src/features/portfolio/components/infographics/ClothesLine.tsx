"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const clothes = [
  { status: "Pending", src: "shirt", width: 501, height: 607, answer: ["No.", "It’s still in the bag."] },
  { status: "Washing", src: "socks", width: 275, height: 408, answer: ["No.", "It’s swimming."] },
  { status: "Drying", src: "shorts", width: 433, height: 495, answer: ["Almost.", "Give it some sun."] },
  { status: "Ironing", src: "batik", width: 510, height: 602, answer: ["Yes.", "It’s getting flat."] },
  { status: "Ready", src: "towel", width: 286, height: 543, answer: ["Yes.", "Come and get it."] },
  { status: "Delivered", src: "hoodie", width: 464, height: 634, answer: ["Yes.", "It’s at your door."] },
  { status: "Completed", src: "stripes", width: 443, height: 595, answer: ["Yes.", "You’re wearing it."] },
];

/** The seven statuses of an order. It moves on by itself while it's on screen, until somebody picks one. */
export function ClothesLine() {
  const [at, setAt] = useState(1);
  const [picked, setPicked] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (picked || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const watch = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => setAt(now => (now + 1) % clothes.length), 2600);
    }, { threshold: .5 });
    watch.observe(root.current!);
    return () => { clearInterval(timer); watch.disconnect(); };
  }, [picked]);

  return <div className="cl-line" ref={root}>
    <div className="cl-answer">
      <h2 id="cl-flow">“Is my shirt dry yet?”</h2>
      <p key={at} aria-live={picked ? "polite" : "off"}>{clothes[at].answer[0]}<br />{clothes[at].answer[1]}</p>
    </div>
    <div className="cl-hung">
      <svg className="cl-rope" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 1.6Q50 7.4 102 1.2" /></svg>
      <ol aria-label="The seven statuses of an order">{clothes.map(({ status, src, width, height }, index) => <li key={status} style={{ "--n": index, "--w": width } as React.CSSProperties}>
        <button type="button" aria-pressed={index === at} onClick={() => { setAt(index); setPicked(true); }}>
          <Image src={`/info/wear-${src}.webp`} alt="" width={width} height={height} sizes="(max-width: 860px) 26vw, 14vw" />
          <span>{status}</span>
        </button>
      </li>)}</ol>
      <p className="cl-cancel">can still be cancelled</p>
    </div>
  </div>;
}
