"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Shot } from "../projects";

export function Picture({ src, alt, lightbox = false }: { src: string; alt: string; lightbox?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src) {
    return <div className="picture-placeholder" role="img" aria-label={`Placeholder for ${alt}`} aria-hidden={!alt || undefined}>[ · ]</div>;
  }
  // eslint-disable-next-line @next/next/no-img-element -- Admin may supply any valid external image URL.
  return <img className={lightbox ? undefined : "content-photo"} src={src} alt={alt} onError={() => setFailedSrc(src)} loading={lightbox ? "eager" : "lazy"} draggable={false} />;
}

const closest = 5;

/** A screenshot that opens over the whole screen. Tap, pinch or use the buttons to zoom, drag to look around. */
export function ProjectImage({ shot, eager = false, sizes = "(max-width: 760px) 94vw, 70vw" }: { shot: Shot; eager?: boolean; sizes?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);
  const [zoom, setZoom] = useState(1);

  /** Zooms while the point under the finger stays where it is. */
  function zoomTo(level: number, x = innerWidth / 2, y = innerHeight / 2) {
    const box = view.current, picture = box?.firstElementChild as HTMLElement | null;
    if (!box || !picture) return;
    const next = Math.max(1, Math.min(closest, level)), before = picture.getBoundingClientRect();
    picture.style.setProperty("--zoom", String(next));
    const after = picture.getBoundingClientRect();
    box.scrollLeft += after.left + (x - before.left) / before.width * after.width - x;
    box.scrollTop += after.top + (y - before.top) / before.height * after.height - y;
    setZoom(next);
  }

  useEffect(() => {
    const box = view.current;
    if (!box || !opened) return;
    const level = () => Number((box.firstElementChild as HTMLElement).style.getPropertyValue("--zoom") || 1);
    let apart = 0, from = 1, held: { x: number; y: number; left: number; top: number } | undefined, moved = false;
    const pinch = (event: TouchEvent) => {
      if (event.touches.length !== 2) { apart = 0; return; }
      event.preventDefault();
      const [a, b] = event.touches, now = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (!apart) { apart = now; from = level(); }
      zoomTo(from * now / apart, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    };
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      zoomTo(level() * Math.exp(-event.deltaY * .01), event.clientX, event.clientY);
    };
    // Fingers already scroll by themselves. A mouse has to be told.
    const down = (event: PointerEvent) => {
      moved = false;
      if (event.pointerType === "mouse") held = { x: event.clientX, y: event.clientY, left: box.scrollLeft, top: box.scrollTop };
    };
    const move = (event: PointerEvent) => {
      if (!held) return;
      if (Math.hypot(event.clientX - held.x, event.clientY - held.y) > 5) moved = true;
      box.scrollTo(held.left + held.x - event.clientX, held.top + held.y - event.clientY);
    };
    const up = () => { held = undefined; };
    const tap = (event: MouseEvent) => {
      if (moved) return;
      if (event.target === box) dialog.current?.close();
      else zoomTo(level() > 1 ? 1 : 2.5, event.clientX, event.clientY);
    };
    box.addEventListener("touchstart", pinch, { passive: false });
    box.addEventListener("touchmove", pinch, { passive: false });
    box.addEventListener("touchend", pinch);
    box.addEventListener("wheel", wheel, { passive: false });
    box.addEventListener("pointerdown", down);
    box.addEventListener("click", tap);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    return () => {
      box.removeEventListener("touchstart", pinch);
      box.removeEventListener("touchmove", pinch);
      box.removeEventListener("touchend", pinch);
      box.removeEventListener("wheel", wheel);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("click", tap);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
    };
  }, [opened]);

  return (
    <>
      <button type="button" className="shot" onClick={() => { setZoom(1); setOpened(true); dialog.current?.showModal(); }} aria-label={`Enlarge: ${shot.alt || "screenshot"}`}>
        <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} unoptimized={shot.src.startsWith("http")} />
      </button>
      <dialog className="lightbox" ref={dialog} aria-label={shot.alt || "Screenshot"} onClose={() => setOpened(false)}>
        <div className="lightbox-bar">
          <button type="button" onClick={() => zoomTo(zoom / 1.6)} disabled={zoom <= 1} aria-label="Zoom out">−</button>
          <button type="button" onClick={() => zoomTo(zoom * 1.6)} disabled={zoom >= closest} aria-label="Zoom in">+</button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close image">✕</button>
        </div>
        <div ref={view} className="lightbox-view" data-zoomed={zoom > 1 || undefined} style={{ "--ratio": shot.width / shot.height } as React.CSSProperties}>
          {opened && <Picture src={shot.src} alt={shot.alt} lightbox />}
        </div>
      </dialog>
    </>
  );
}
