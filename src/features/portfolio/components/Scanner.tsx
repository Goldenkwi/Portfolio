"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { stage, type Frame } from "../gl";
import { late, waited, whenSeen } from "../opening";
import { scanScene, type Sheets } from "../scan";
import { glideTo } from "./SmoothScroll";

export type Entry = { id: string; when: string; from: string; title: string };

/** What lies on the glass at the start. Each thing leads to its own story, so it is only there when that story is. */
const things = [
  { id: "difera-2026", name: "print", src: "/kept/print.webp", width: 860, height: 1180, says: "Photo of Ammar with a first-place certificate" },
  { id: "marcoding", name: "disks", src: "/about/disks.webp", width: 780, height: 650, says: "Three floppy disks" },
  { id: "cheva-laundry", name: "socks", src: "/info/wear-socks.webp", width: 275, height: 408, says: "A pair of red socks" },
  { id: "internship-data", name: "pawns", src: "/kept/pawns.webp", width: 560, height: 508, says: "Two pawns" },
  { id: "notes-rag", name: "marker", src: "/info/marker.webp", width: 900, height: 440, says: "A yellow marker" },
];

/** One pass of the lamp over the whole screen, in milliseconds. */
const PASS = 2900;
/** Nobody waits for the lamp to warm up for longer than this. */
const PATIENCE = 3500;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

type Phase = "warm" | "run" | "done";

/**
 * The journey as things on a scanner. The lamp comes down once over the cover and then waits at the bottom of the screen,
 * so whatever you scroll to passes over it. While it scans, the cover moves along with your hand.
 */
export function Scanner({ entries, children }: { entries: Entry[]; children: React.ReactNode }) {
  const cover = useRef<HTMLElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const index = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<Phase>("warm");
  const [live, setLive] = useState(false);
  /** The story that is on the screen. The cover is before the first one. */
  const [at, setAt] = useState(-1);
  const machine = useRef({ again: () => {}, save: () => {} });
  const lying = things.filter(({ id }) => entries.some(entry => entry.id === id));

  useEffect(() => {
    const top = cover.current!, holder = glass.current!, lid = holder.nextElementSibling as HTMLElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gone = new AbortController(), born = performance.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => { top.dataset.phase = "done"; setPhase("done"); };
    if (calm) { finish(); return; }

    /** When the lamp set off. */
    let began: number | undefined, wanted = false, slips = { stretch: 2, wave: 2, end: 2, much: 1 };
    const hand = { x: 0, y: 0, tx: 0, ty: 0 }, held: { x?: number; y?: number } = {};
    const start = (by: "canvas" | "lid") => {
      if (began !== undefined || gone.signal.aborted) return;
      began = performance.now();
      top.dataset.by = by; top.dataset.phase = "run";
      Object.assign(hand, { x: 0, y: 0, tx: 0, ty: 0 }); held.x = held.y = undefined;
      setPhase("run");
      if (by === "canvas") scene.wake(); else timer = setTimeout(() => { began = undefined; finish(); }, PASS);
    };

    /** Draws what the page shows onto two sheets, at the same places. */
    const paint = (width: number, height: number, ratio: number): Sheets => {
      const sheets = ["loose", "still"].map(() => {
        const sheet = document.createElement("canvas");
        sheet.width = Math.round(width * ratio); sheet.height = Math.round(height * ratio);
        const pen = sheet.getContext("2d")!;
        pen.scale(ratio, ratio);
        return { sheet, pen };
      });
      const [loose, still] = sheets;
      /** The line the letters of a word stand on. */
      const base = (word: HTMLElement) => word.offsetTop + word.querySelector("i")!.offsetTop;
      top.querySelectorAll<HTMLElement>("[data-ink]").forEach(word => {
        const look = getComputedStyle(word), pen = loose.pen;
        pen.font = `${look.fontStyle} ${look.fontWeight} ${parseFloat(look.fontStretch) < 90 ? "condensed " : ""}${look.fontSize} ${look.fontFamily}`;
        if ("letterSpacing" in pen) pen.letterSpacing = look.letterSpacing === "normal" ? "0px" : look.letterSpacing;
        pen.fillStyle = word.dataset.ink!;
        pen.fillText(word.dataset.word!, word.offsetLeft, base(word));
      });
      top.querySelectorAll<HTMLImageElement>("img").forEach(image => {
        const box = image.closest<HTMLElement>("[data-lies]") ?? image, { pen } = box.dataset.lies === "print" ? still : loose;
        const [w, h] = [box.offsetWidth, box.offsetHeight];
        pen.save();
        pen.translate(box.offsetLeft + w / 2, box.offsetTop + h / 2);
        pen.rotate((parseFloat(getComputedStyle(box).rotate) || 0) * Math.PI / 180);
        if (box !== image) { pen.shadowColor = "#18191b66"; pen.shadowBlur = 22 * ratio; pen.shadowOffsetY = 9 * ratio; }
        pen.drawImage(image, -w / 2, -h / 2, w, h);
        pen.restore();
      });
      // By itself, the paper gets stuck once halfway the first word, and slides a little under the second line.
      const [first, , last] = [...top.querySelectorAll<HTMLElement>("[data-ink]")], size = parseFloat(getComputedStyle(first).fontSize);
      slips = { stretch: (base(first) - size * .3) / height, wave: (base(last) - size * .5) / height, end: (base(last) + size * .3) / height, much: width < 700 ? .4 : .75 };
      return { loose: loose.sheet, still: still.sheet };
    };
    const slip = (y: number) => {
      const { stretch, wave, end, much } = slips, stuck = .075 * much, back = .13;
      const moved = y < stretch ? 0 : y < stretch + stuck ? y - stretch : y < stretch + stuck + back ? stuck * (1 - smooth((y - stretch - stuck) / back)) : 0;
      const part = clamp((y - wave) / (end - wave), 0, 1);
      return { x: .016 * much * Math.sin(part * Math.PI * 4) * Math.sin(part * Math.PI), y: moved };
    };

    const next = ({ now, step, width, height }: Frame) => {
      const from = 72 / height;
      if (began === undefined) return { lamp: top.dataset.phase === "done" ? 1.2 : from, hand: { x: 0, y: 0 }, slip, more: false, after: wanted ? save : undefined };
      const gone = clamp((now - began) / PASS, 0, 1), lamp = from + (1.03 - from) * gone, ease = 1 - Math.exp(-step * 16);
      hand.x += (hand.tx / width - hand.x) * ease; hand.y += (hand.ty / height - hand.y) * ease;
      // The words that aren't part of the picture come in as the lamp passes them.
      top.style.setProperty("--lamp", lamp.toFixed(4));
      if (gone === 1) { began = undefined; finish(); }
      return { lamp, hand: { x: hand.x, y: hand.y }, slip, more: gone < 1 };
    };
    const save = (canvas: HTMLCanvasElement) => {
      wanted = false;
      canvas.toBlob(file => {
        if (!file) return;
        const link = document.createElement("a"), url = URL.createObjectURL(file);
        link.href = url; link.download = "things-i-kept.png"; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    };

    const leave = (by: "canvas" | "lid") => whenSeen(() => start(by), gone.signal);
    const heard = (share: number) => {
      lid.style.setProperty("--warm", share.toFixed(3));
      if (share < 1) return;
      const works = "live" in holder.dataset;
      setLive(works);
      if (top.dataset.phase === "warm") timer = setTimeout(leave, Math.max(0, 500 - (performance.now() - born)), works ? "canvas" : "lid");
    };
    const pictures = [...top.querySelectorAll("img")];
    const scene = stage(holder, async (gl, told) => {
      await Promise.all([document.fonts.ready, ...pictures.map(picture => picture.decode().catch(() => {}))]);
      told(.6);
      return scanScene(gl, paint, told, next);
    }, { heard, first: true });
    top.dataset.phase = "warm";
    // Somebody who is already reading further down, or has seen everything already, doesn't get it switched off again.
    if (late() || scrollY > innerHeight * .1) finish();
    else timer = setTimeout(() => { if (top.dataset.phase === "warm") leave("lid"); }, Math.max(600, PATIENCE - waited()));

    const move = (event: PointerEvent) => {
      if (began === undefined) return;
      held.x ??= event.clientX; held.y ??= event.clientY;
      // Enough to bend the words, not enough to lose them.
      hand.tx = clamp(event.clientX - held.x, -innerWidth * .1, innerWidth * .1); hand.ty = clamp(event.clientY - held.y, -innerHeight * .06, innerHeight * .06);
    };
    addEventListener("pointermove", move, { passive: true });
    machine.current = {
      again: () => { if (began === undefined && "live" in holder.dataset) { glideTo(0, .6); start("canvas"); } },
      save: () => { wanted = true; scene.wake(); },
    };
    return () => { gone.abort(); clearTimeout(timer); removeEventListener("pointermove", move); scene.stop(); machine.current = { again: () => {}, save: () => {} }; };
  }, []);

  // Which story is being read: the one across the middle of the screen.
  useEffect(() => {
    const parts = [cover.current!, ...entries.map(({ id }) => document.getElementById(id)!)].filter(Boolean);
    const watch = new IntersectionObserver(seen => seen.forEach(({ isIntersecting, target }) => { if (isIntersecting) setAt(parts.indexOf(target as HTMLElement) - 1); }), { rootMargin: "-50% 0px -50% 0px" });
    parts.forEach(part => watch.observe(part));
    return () => watch.disconnect();
  }, [entries]);

  function visit(id: string) {
    index.current?.close();
    const title = document.getElementById(`${id}-title`);
    // The dialog gives the focus back first.
    requestAnimationFrame(() => { title?.setAttribute("tabindex", "-1"); title?.focus({ preventScroll: true }); });
  }

  const now = entries[at];
  return <div className="kept" data-tone="white" id="kept">
    <section ref={cover} className="kept-cover" data-phase="warm" aria-labelledby="kept-title">
      <h1 id="kept-title">
        <span data-ink="#18191b" data-word="Things">Things<i /></span>{" "}
        <span data-ink="#18191b" data-word="I">I<i /></span>{" "}
        <em data-ink="#ff4a2e" data-word="kept.">kept.<i /></em>
      </h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="kept-line" src="/kept/line.svg" alt="" width={600} height={60} />
      {lying.map(({ id, name, src, width, height, says }) => <a key={id} href={`#${id}`} className={`kept-${name}`} data-lies={name} draggable={false} aria-label={`${says}. Read ${entries.find(entry => entry.id === id)!.title}`}>
        <Image src={src} alt="" width={width} height={height} sizes={name === "print" ? "(max-width: 860px) 60vw, 27vw" : "(max-width: 860px) 40vw, 24vw"} loading="eager" draggable={false} />
      </a>)}
      <p className="kept-lead">A spreadsheet, a certificate and four attempts at the same CD. A few things I saved along the way.</p>
      <div ref={glass} className="kept-glass" aria-hidden="true" />
      <div className="kept-lid" aria-hidden="true" />
    </section>
    {children}
    {/* The lamp waits here. It stays at the bottom of the screen for as long as there is something left to scan. */}
    <div className="lamp" data-phase={phase} data-at={at < 0 ? "cover" : "story"}>
      <div className="lamp-left">
        {at >= 0 && now ? <p><time>{now.when}</time> <span>{now.title}</span></p>
          : phase === "warm" ? <p className="lamp-tip">Warming up</p>
          : phase === "run" ? <p className="lamp-tip"><span className="by-mouse">Move your mouse while it scans</span><span className="by-hand">Drag sideways while it scans</span></p>
          : live ? <><button type="button" onClick={() => machine.current.again()}>Scan again</button><button type="button" onClick={() => machine.current.save()}>Save as picture</button></>
          : <p className="lamp-tip">Scroll to scan the rest</p>}
      </div>
      <ol className="lamp-marks" aria-hidden="true">{entries.map(({ id }, i) => <li key={id} data-on={i === at || undefined} data-past={i < at || undefined} />)}</ol>
      <button type="button" className="lamp-index" aria-haspopup="dialog" onClick={() => index.current?.showModal()}>Index</button>
    </div>
    <dialog ref={index} className="kept-index" aria-labelledby="kept-index-title" onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>
        <h2 id="kept-index-title">Everything I kept</h2>
        <button type="button" className="kept-close" onClick={() => index.current?.close()} aria-label="Close the index">✕</button>
        <ol>{entries.map(({ id, when, from, title }, i) => <li key={id}><a href={`#${id}`} aria-current={i === at ? "true" : undefined} onClick={() => visit(id)}><time>{when}<br />{from}</time><span>{title}</span></a></li>)}</ol>
      </div>
    </dialog>
  </div>;
}
