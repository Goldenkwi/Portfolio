"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

let lenis: Lenis | undefined;

/** Scroll to a position with the same glide as the wheel. */
export function glideTo(top: number, duration = 1.3) {
  if (lenis) lenis.scrollTo(top, { duration, easing: t => 1 - (1 - t) ** 4 });
  else scrollTo({ top });
}

/**
 * Gives the wheel some weight, and eases content in and out.
 * [data-reveal] fades in when it arrives; [data-fade] fades out as it leaves at the top.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  // A plain #link makes a history entry the router knows nothing about, and coming back to it would leave the other page on the screen.
  useEffect(() => {
    let known: unknown = history.state;
    const keep = () => {
      // While the address ends in #part, Back goes to that part. Somebody who has scrolled on wants to return to where they were.
      const part = document.getElementById(location.hash.slice(1));
      if (part && Math.abs(part.getBoundingClientRect().top) > innerHeight / 4) history.replaceState(history.state, "", location.pathname + location.search);
      if (history.state) known = history.state;
    };
    const sign = () => { if (!history.state && known) history.replaceState(known, ""); };
    addEventListener("click", keep, true);
    addEventListener("hashchange", sign);
    return () => { removeEventListener("click", keep, true); removeEventListener("hashchange", sign); };
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const instance = new Lenis({ lerp: .085, wheelMultiplier: .95, anchors: true, autoRaf: true, prevent: node => Boolean(node.closest("dialog")) });
    lenis = instance;
    return () => { instance.destroy(); if (lenis === instance) lenis = undefined; };
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Don't carry momentum over from the previous page.
    lenis?.scrollTo(scrollY, { immediate: true, force: true });
    const reveals = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      (entry.target as HTMLElement).dataset.reveal = "in";
      observer.unobserve(entry.target);
    }), { rootMargin: "0px 0px -12% 0px" });
    for (const item of reveals) {
      if (item.getBoundingClientRect().top > innerHeight * .9) item.dataset.reveal = "wait";
      observer.observe(item);
    }
    const fades = [...document.querySelectorAll<HTMLElement>("[data-fade]")];
    // On a phone the links below the text are close, so it sinks less.
    const drop = innerWidth > 860 ? 14 : 3.5;
    const fade = () => fades.forEach(item => {
      const box = item.parentElement!.getBoundingClientRect();
      const out = Math.max(0, Math.min(1, (-box.top / box.height - .12) / .7));
      item.style.opacity = String(1 - out * out);
      item.style.transform = out ? `translateY(${(out * drop).toFixed(2)}vh)` : "";
    });
    fade();
    addEventListener("scroll", fade, { passive: true });
    return () => { observer.disconnect(); removeEventListener("scroll", fade); };
  }, [pathname]);

  return null;
}
