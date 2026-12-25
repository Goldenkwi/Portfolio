"use client";

import { useEffect } from "react";

const clamp = (value: number, edge: number) => Math.max(-edge, Math.min(edge, value));

/**
 * Gives a page depth. [data-drift] moves a little slower or faster than the page, [data-lean] leans away from the pointer.
 * Both read their strength from a number: hundredths of the screen for the drift, pixels for the lean.
 */
export function Depth() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    // Chrome and Safari move [data-drift] by themselves, see "drift" in site.css. Firefox needs a hand.
    const drifting = CSS.supports("animation-timeline: view()") ? [] : [...document.querySelectorAll<HTMLElement>("[data-drift]")].map(item => ({ item, by: Number(item.style.getPropertyValue("--drift")), middle: 0, reach: 1 }));
    const leaning = [...document.querySelectorAll<HTMLElement>("[data-lean]")].map(item => ({ item, by: Number(item.dataset.lean) }));
    let frame = 0, last = 0, late = 0, seen = scrollY, x = 0, y = 0, toX = 0, toY = 0;

    const measure = () => drifting.forEach(thing => {
      let top = 0;
      for (let box: HTMLElement | null = thing.item; box; box = box.offsetParent as HTMLElement | null) top += box.offsetTop;
      thing.reach = (innerHeight + thing.item.offsetHeight) / 2;
      thing.middle = top + thing.item.offsetHeight / 2;
    });
    const drift = () => drifting.forEach(({ item, by, middle, reach }) => {
      const away = (middle - scrollY - innerHeight / 2) / reach;
      if (Math.abs(away) < 1.1) item.style.translate = `0 ${(clamp(away, 1) * by * innerHeight / 100).toFixed(1)}px`;
    });
    const lean = () => {
      if (Math.abs(toX - x) + Math.abs(toY - y) < .004) return false;
      x += (toX - x) * .12; y += (toY - y) * .12;
      for (const { item, by } of leaning) item.style.transform = `translate3d(${(x * by).toFixed(1)}px,${(y * by * .6).toFixed(1)}px,0)`;
      return true;
    };
    const tick = (now: number) => {
      frame = 0;
      // On a machine that can't keep up, things simply stay where they are.
      if (last) late = now - last > 45 ? late + 1 : late * .95;
      if (late > 5) return stop();
      const scrolled = seen !== scrollY;
      seen = scrollY;
      drift();
      // `last` is only set while frames follow each other, so a pause doesn't count as a slow frame.
      last = lean() || scrolled ? now : 0;
      if (last) ask();
    };
    const ask = () => { frame ||= requestAnimationFrame(tick); };
    const point = (event: PointerEvent) => { toX = event.clientX / innerWidth * -2 + 1; toY = event.clientY / innerHeight * -2 + 1; ask(); };
    const watch = new ResizeObserver(() => { measure(); ask(); });
    const stop = () => { cancelAnimationFrame(frame); watch.disconnect(); removeEventListener("scroll", ask); removeEventListener("pointermove", point); };

    watch.observe(document.body);
    addEventListener("scroll", ask, { passive: true });
    addEventListener("pointermove", point, { passive: true });
    return stop;
  }, []);

  return null;
}
