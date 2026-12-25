"use client";

import Image from "next/image";
import { useState } from "react";

/** Next to its own face, the Mac knows three of Ammar's own drawings. Every face comes with a line for its bubble. */
const says = ["poke me!", "hey!", "again!", "okay, stop."];

/** The Mac on the front page. Every press on its screen shows the next face. The Mac floats, the part you press doesn't, so it is easy to hit. */
export function Mac() {
  const [presses, setPresses] = useState(0);
  const at = presses % says.length;
  return <div className="machine">
    <div className="machine-body">
      <div className="orbit" />
      <Image className="mac" src="/mac-cover.webp" alt="" width={545} height={639} unoptimized preload />
      <span className="screen" data-face={at}>
        <i /><i /><b />
        {says.slice(1).map((_, i) => <Image key={i} src={`/mac-face-${i + 1}.webp`} alt="" width={320} height={260} sizes="18vw" data-on={at === i + 1 || undefined} />)}
      </span>
      {/* It goes round on the same line as the ring, and behind the Mac on its way back. */}
      <div className="moon" aria-hidden="true"><Image src="/disc/moon.webp" alt="" width={320} height={320} sizes="9vw" loading="eager" /></div>
    </div>
    <button type="button" className="poke" aria-label="Show another face on the Mac" onClick={() => setPresses(presses + 1)} />
    <p className="bubble" key={presses} data-said={presses > 0 || undefined} aria-hidden="true">{says[at]}</p>
  </div>;
}
