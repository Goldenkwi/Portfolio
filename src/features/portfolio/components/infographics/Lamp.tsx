"use client";

import { useEffect, useRef, useState } from "react";

/** The room is dark, and the pointer carries the only light. */
export function Lamp() {
  const lamp = useRef<HTMLElement>(null), [lit, setLit] = useState(false);
  useEffect(() => {
    const light = lamp.current, room = light?.closest<HTMLElement>(".poster");
    if (!light || !room) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, x = .46, y = .5, toX = x, toY = y, wide = room.clientWidth, tall = room.clientHeight;
    const draw = () => {
      frame = 0;
      x += (toX - x) * (calm ? 1 : .14); y += (toY - y) * (calm ? 1 : .14);
      light.style.transform = `translate3d(${(x * wide).toFixed(1)}px,${(y * tall).toFixed(1)}px,0)`;
      if (Math.abs(toX - x) + Math.abs(toY - y) > .0008) frame = requestAnimationFrame(draw);
    };
    const follow = (event: PointerEvent) => {
      const box = room.getBoundingClientRect();
      toX = (event.clientX - box.left) / box.width; toY = (event.clientY - box.top) / box.height;
      frame ||= requestAnimationFrame(draw);
    };
    const size = new ResizeObserver(() => { wide = room.clientWidth; tall = room.clientHeight; frame ||= requestAnimationFrame(draw); });
    size.observe(room);
    room.addEventListener("pointermove", follow, { passive: true });
    room.addEventListener("pointerdown", follow, { passive: true });
    return () => { cancelAnimationFrame(frame); size.disconnect(); room.removeEventListener("pointermove", follow); room.removeEventListener("pointerdown", follow); };
  }, []);
  return <>
    <div className="hv-dark" data-lit={lit || undefined} aria-hidden="true"><i ref={lamp} /></div>
    <button className="hv-switch" type="button" aria-pressed={lit} onClick={() => setLit(!lit)}>{lit ? "Put them out" : "Light the room"}</button>
  </>;
}
