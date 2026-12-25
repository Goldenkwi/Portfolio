"use client";

import { useEffect, useRef } from "react";
import hands from "./hands.json";

const inks = " .:;i/+xvczJLOQ0#@";

/** Two ASCII hands, painted shortly before they scroll into view. When `met`, the fingers reach each other and a spark jumps over (see .hands in site.css). */
export function Hands({ met = false }: { met?: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = holder.current;
    if (!box) return;
    let frame = 0;
    const observer = new IntersectionObserver(entries => {
      if (!entries[entries.length - 1].isIntersecting) return;
      observer.disconnect();
      // Every letter is drawn once and then stamped, which is far quicker than writing 22,000 of them.
      const stamps = document.createElement("canvas"), ink = stamps.getContext("2d")!;
      stamps.width = inks.length * 12; stamps.height = 20;
      ink.font = "bold 16px monospace"; ink.fillStyle = "#ff4a2e";
      [...inks].forEach((letter, i) => { ink.globalAlpha = Math.min(1, .42 + i / 24); ink.fillText(letter, i * 12, 15); });
      const canvases = [...box.querySelectorAll("canvas")];
      const paint = () => {
        const index = hands.length - canvases.length, sheet = canvases.shift()?.getContext("2d");
        if (!sheet) return;
        sheet.clearRect(0, 0, sheet.canvas.width, sheet.canvas.height);
        hands[index].split("\n").forEach((row, y) => [...row].forEach((letter, x) => {
          const i = inks.indexOf(letter);
          if (i > 0) sheet.drawImage(stamps, i * 12, 0, 12, 20, x * 10, y * 16, 12, 20);
        }));
        frame = requestAnimationFrame(paint);
      };
      paint();
    }, { rootMargin: "100% 0px" });
    observer.observe(box);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={holder} className="hands" data-met={met || undefined} aria-hidden="true">
    <canvas width="1570" height="1056" /><canvas width="1770" height="1056" />
    <pre>{"  \\ | /  \n-- >*< --\n  / | \\  "}</pre>
  </div>;
}
