"use client";

import Image from "next/image";
import { useRef, useState } from "react";

/** A colour print of one of Ammar's sketches. It slides off the paper on hover or press, and the pencil original is underneath. */
export function Print({ name, alt, width, height, sizes }: { name: string; alt: string; width: number; height: number; sizes: string }) {
  const [off, setOff] = useState(false);
  const from = useRef(0);
  return <button type="button" className="print" aria-pressed={off} onClick={() => setOff(now => !now)}
    onTouchStart={({ touches }) => { from.current = touches[0].clientX; }}
    onTouchEnd={({ changedTouches }) => { if (Math.abs(changedTouches[0].clientX - from.current) > 30) setOff(now => !now); }}>
    <span className="sr-only">Show the pencil original: </span>
    <span className="print-frame">
      <Image src={`/about/pencil-${name}.webp`} alt="" width={width} height={height} sizes={sizes} />
      <Image src={`/about/print-${name}.webp`} alt={alt} width={width} height={height} sizes={sizes} />
    </span>
  </button>;
}
