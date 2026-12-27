"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "../../projects";
import { late } from "../../opening";
import { glideTo } from "../SmoothScroll";
import { everyone, type Label, plan, provinces, teams } from "./crowd";
import { Poster } from "./Poster";

const scenes = [
  { name: "Everyone" },
  { name: "Women and men", title: "Mostly women.", text: "338 of them, and 125 men. That’s nearly three out of four." },
  { name: "Teams", title: "Two teams took half.", text: "Finance and Human Resources got 242 people. WordPress was the only team where men outnumbered women, 10 to 7." },
  { name: "Home", title: "Mostly from Java.", text: "371 people came from five of the 26 provinces. The data doesn’t say who was who here, so everybody looks the same." },
  { name: "Skills", title: "So many leaders.", text: "303 people listed leadership as a skill, more than any other. Public speaking came second, with 259." },
];

/** How much of a screen you scroll for each question. */
const step = .8;

/** 463 pawns, one for every applicant. The same crowd stands up differently for every question. */
export function Applicants(project: Project) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState(0);
  const [labels, setLabels] = useState<Label[]>([]);

  useEffect(() => {
    const place = root.current!, screen = canvas.current!, pen = screen.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const x = new Float32Array(everyone), y = new Float32Array(everyone), fromX = new Float32Array(everyone), fromY = new Float32Array(everyone);
    const begin = new Float64Array(everyone), span = new Float32Array(everyone), hops = new Uint8Array(everyone), pushX = new Float32Array(everyone), pushY = new Float32Array(everyone);
    const order = Array.from({ length: everyone }, (_, at) => at);
    const women = teams.reduce((sum, team) => sum + team[1], 0);
    let now = plan(0, 1, 1, 0), at = -1, width = 0, height = 0, scale = 1, frame = 0, tall = 0, fromTall = 0, changed = 0, plain = 0, seen = true, timer = 0;
    let light: HTMLCanvasElement, dark: HTMLCanvasElement, shade: HTMLCanvasElement, mouse: { x: number; y: number } | undefined;

    /** A pawn at the size it's drawn, so the browser doesn't have to shrink it 463 times a frame. */
    const cut = (left: number) => {
      const size = Math.ceil(Math.max(now.tall, tall) * scale), piece = document.createElement("canvas");
      piece.width = Math.ceil(size * .6); piece.height = size;
      const brush = piece.getContext("2d")!;
      brush.imageSmoothingQuality = "high";
      brush.drawImage(picture, left, 0, 119, 200, 0, 0, piece.width, piece.height);
      return piece;
    };
    const cutAll = () => {
      light = cut(0); dark = cut(120);
      shade = document.createElement("canvas");
      shade.width = light.width * 2; shade.height = light.width;
      const brush = shade.getContext("2d")!;
      brush.scale(1, .5);
      const glow = brush.createRadialGradient(light.width, light.width, light.width * .2, light.width, light.width, light.width);
      glow.addColorStop(0, "#5a0f08a0"); glow.addColorStop(1, "#5a0f0800");
      brush.fillStyle = glow; brush.fillRect(0, 0, light.width * 2, light.width * 2);
    };

    const draw = (time: number) => {
      frame = 0;
      let moving = false;
      const grown = Math.min(1, (time - changed) / 900), ease = 1 - (1 - grown) ** 3;
      tall = fromTall + (now.tall - fromTall) * ease;
      plain += ((now.plain ? 1 : 0) - plain) * (still ? 1 : .09);
      if (Math.abs(plain - (now.plain ? 1 : 0)) > .01) moving = true; else plain = now.plain ? 1 : 0;
      if (grown < 1) moving = true;
      const lift = new Float32Array(everyone), wide = tall * .6;
      for (let one = 0; one < everyone; one++) {
        const [toX, toY] = now.spots[one], part = (time - begin[one]) / span[one];
        if (part < 1) {
          moving = true;
          const gone = part <= 0 ? 0 : part < .5 ? 2 * part * part : 1 - (2 - 2 * part) ** 2 / 2;
          x[one] = fromX[one] + (toX - fromX[one]) * gone; y[one] = fromY[one] + (toY - fromY[one]) * gone;
          lift[one] = Math.abs(Math.sin(Math.PI * hops[one] * gone)) * tall * .55;
        } else { x[one] = toX; y[one] = toY; }
        // The crowd makes room for the pointer.
        let away = 0, sideX = 0, sideY = 0;
        if (mouse) {
          sideX = x[one] - mouse.x; sideY = (y[one] - tall * .3 - mouse.y) * 1.5;
          away = Math.max(0, 1 - Math.hypot(sideX, sideY) / (tall * 2.1));
        }
        const far = Math.hypot(sideX, sideY) || 1, wantX = sideX / far * away * tall * 1.3, wantY = sideY / far * away * tall * .8;
        pushX[one] += (wantX - pushX[one]) * .16; pushY[one] += (wantY - pushY[one]) * .16;
        if (Math.abs(wantX - pushX[one]) + Math.abs(wantY - pushY[one]) > .3) moving = true;
        x[one] += pushX[one]; y[one] += pushY[one];
      }
      order.sort((a, b) => y[a] - y[b]);
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      pen.clearRect(0, 0, width, height);
      for (const one of order) pen.drawImage(shade, x[one] - wide * .72, y[one] - wide * .42, wide * 1.9, wide * .62);
      for (const one of order) {
        const top = y[one] - tall - lift[one] + wide * .12, left = x[one] - wide / 2;
        if (one < women || plain === 1) pen.drawImage(light, left, top, wide, tall);
        else {
          pen.drawImage(dark, left, top, wide, tall);
          if (plain) { pen.globalAlpha = plain; pen.drawImage(light, left, top, wide, tall); pen.globalAlpha = 1; }
        }
      }
      // Once everybody has found their mark, the marks can go.
      if (!moving && !("live" in place.dataset)) place.dataset.live = "";
      if (moving && seen) ask();
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };

    const go = (next: number, jump: boolean) => {
      at = next;
      const words = place.querySelectorAll<HTMLElement>(".ap-words")[at - 1];
      now = plan(at, width, height, 64, words ? words.offsetTop + words.offsetHeight : 0);
      const time = performance.now();
      if (!jump && !tall) {
        // They come in from both sides.
        tall = now.tall;
        now.spots.forEach(([, down], one) => { x[one] = one % 2 ? width * (1.02 + Math.random() * .3) : width * (-.02 - Math.random() * .3); y[one] = down + (Math.random() - .5) * tall * 5; });
      }
      fromTall = jump ? now.tall : tall; changed = jump ? -1e4 : time;
      cutAll();
      for (let one = 0; one < everyone; one++) {
        fromX[one] = x[one]; fromY[one] = y[one];
        const far = Math.hypot(now.spots[one][0] - x[one], now.spots[one][1] - y[one]);
        begin[one] = jump ? -1e6 : time + Math.random() * 420;
        span[one] = 480 + Math.min(900, far * .9);
        hops[one] = Math.max(1, Math.min(6, Math.round(far / (now.tall * 2.4))));
      }
      setScene(at); setLabels(now.labels);
      ask();
    };
    const look = () => {
      const passed = -place.getBoundingClientRect().top / height, next = Math.max(0, Math.min(scenes.length - 1, Math.floor(passed / step + .5)));
      if (next !== at) go(next, still || (at < 0 && (next > 0 || !("loading" in place.dataset))));
    };
    const fit = () => {
      const box = screen.parentElement!.getBoundingClientRect();
      if (box.width === width && box.height === height) return;
      width = box.width; height = box.height;
      scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.8e6 / (width * height)));
      screen.width = Math.round(width * scale); screen.height = Math.round(height * scale);
      if (at >= 0) go(at, true); else look();
    };
    const point = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = screen.getBoundingClientRect();
      mouse = { x: event.clientX - box.left, y: event.clientY - box.top };
      ask();
    };
    const leave = () => { mouse = undefined; ask(); };
    /** Somebody in the crowd always gets impatient. */
    const fidget = () => {
      if (!seen || document.hidden) return;
      const time = performance.now();
      for (let some = 0; some < 5; some++) {
        const one = Math.floor(Math.random() * everyone);
        if (time < begin[one] + span[one]) continue;
        fromX[one] = now.spots[one][0]; fromY[one] = now.spots[one][1];
        begin[one] = time + some * 90; span[one] = 380; hops[one] = 1;
      }
      ask();
    };

    const picture = document.createElement("img"), size = new ResizeObserver(fit);
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) ask(); });
    picture.onload = () => {
      size.observe(screen.parentElement!);
      watch.observe(place);
      addEventListener("scroll", look, { passive: true });
      if (still) return;
      place.addEventListener("pointermove", point); place.addEventListener("pointerleave", leave);
      timer = window.setInterval(fidget, 2200);
    };
    // Without them, there is still the picture of the crowd.
    picture.onerror = () => { place.dataset.flat = ""; };
    if (!late()) place.dataset.loading = "";
    picture.src = "/info/pawns.webp";
    return () => {
      picture.onload = picture.onerror = null; cancelAnimationFrame(frame); clearInterval(timer); size.disconnect(); watch.disconnect();
      removeEventListener("scroll", look); place.removeEventListener("pointermove", point); place.removeEventListener("pointerleave", leave);
    };
  }, []);

  const visit = (to: number) => glideTo(root.current!.getBoundingClientRect().top + scrollY + to * step * root.current!.querySelector(".ap-stage")!.clientHeight);
  return <>
    <div className="ap" data-tone="red" ref={root}>
      <div className="ap-stage">
        <Image className="ap-still" src="/info/crowd.webp" alt="" width={1600} height={646} sizes="91vw" loading="eager" />
        <canvas ref={canvas} aria-hidden="true" />
        <div className="ap-scene" data-on={scene === 0 || undefined}><Poster {...project} title="Applicants" ask={<>Who <br />applied?</>}><div className="ap-two" aria-hidden="true">{["dark", "light"].map(tone => <Image key={tone} src={`/info/pawn-${tone}.webp`} alt="" width={420} height={700} sizes="40vw" />)}</div></Poster></div>
        {scenes.map(({ title, text }, at) => title && <div className="ap-scene ap-words" key={title} data-on={scene === at || undefined}><h2>{title}</h2><p>{text}</p></div>)}
        <div className="ap-labels" key={scene} aria-hidden="true">{labels.map(({ name, value, x, y, look }) => <p key={name} data-look={look} style={{ left: x, top: y }}><b>{value}</b> {name}</p>)}{scene === 2 && <p className="ap-key"><span><i />women</span> <span><i />men</span></p>}</div>
        <nav className="ap-steps" aria-label="Questions">{scenes.map(({ name }, at) => <button type="button" key={name} aria-current={scene === at || undefined} onClick={() => visit(at)}>{name}</button>)}</nav>
      </div>
    </div>
    <details className="ap-data" data-tone="white">
      <summary>All the numbers as a table</summary>
      <div>
        <table><caption>People per team</caption><thead><tr><th>Team</th><th>Women</th><th>Men</th></tr></thead><tbody>{teams.map(([name, women, men]) => <tr key={name}><th scope="row">{name}</th><td>{women}</td><td>{men}</td></tr>)}</tbody></table>
        <table><caption>People per province</caption><tbody>{[...provinces].sort((a, b) => b[1] - a[1]).map(([name, people]) => <tr key={name}><th scope="row">{name}</th><td>{people}</td></tr>)}</tbody></table>
      </div>
    </details>
  </>;
}
