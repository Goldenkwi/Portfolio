"use client";

import Link from "next/link";
import { useState } from "react";
import { PhotoFigure } from "./PhotoFigure";

const sides = [
  { say: "build web apps and APIs", href: "/projects", more: "See what I built", tone: "white" },
  { say: "draw faces in pencil", href: "/about#draw", more: "See the drawings", tone: "yellow" },
  { say: "take the bike out after dark", href: "/about", more: "More about me", tone: "ink" },
];

/** One photograph with a head full of thoughts. Three phrases in the text show it another way each. */
export function Identity() {
  const [at, setAt] = useState(0);
  // Radio buttons, because only these can break over two lines inside a sentence.
  const phrase = (i: number) => <label onPointerEnter={event => { if (event.pointerType === "mouse") setAt(i); }}><input type="radio" name="side" checked={i === at} onChange={() => setAt(i)} />{sides[i].say}</label>;
  return <section className="bio" data-tone={sides[at].tone} aria-labelledby="bio">
    <div className="rush" key={at} aria-hidden="true" />
    <h2 id="bio"><small>Professional</small> <span>over</span><span>thinker</span></h2>
    <PhotoFigure name="peace" look={at} label="Ammar in round glasses and a white jacket, holding up two peace signs" />
    <div className="bio-copy">
      <p role="radiogroup" aria-label="Show the photo another way">I {phrase(0)}. Away from the keyboard I {phrase(1)} or {phrase(2)}.</p>
      <p className="bio-more"><Link className="button" href={sides[at].href}>{sides[at].more}</Link></p>
    </div>
  </section>;
}
