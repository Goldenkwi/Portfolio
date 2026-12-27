"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { discScene, loadPrint, madeDiscs, type DiscPose } from "../discs";
import { stage } from "../gl";
import type { Project } from "../projects";
import { glideTo } from "./SmoothScroll";

type Item = Pick<Project, "slug" | "name" | "year" | "kind" | "pitch" | "poster">;
const turn = Math.PI * 2;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** Discs riding the ring from the front page. Scrolling brings the next one round and opens its window. */
export function ProjectOrbit({ projects }: { projects: Item[] }) {
  const root = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const finger = useRef<{ x: number; y: number } | undefined>(undefined);
  const [active, setActive] = useState(0);
  const project = projects[active], count = projects.length;

  function go(index: number) {
    const section = root.current;
    if (section) glideTo(section.getBoundingClientRect().top + scrollY + (section.offsetHeight - innerHeight) * index / Math.max(1, count - 1), .75);
  }

  useEffect(() => {
    const section = root.current, holder = sheet.current, path = ring.current, place = spot.current;
    if (!section || !holder || !path || !place) return;
    const last = projects.length - 1, gap = turn / Math.max(4, projects.length);
    // Rest on each project for a while, then swing to the next.
    const progress = () => {
      const raw = clamp(-section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - innerHeight), 0, 1) * last;
      const step = Math.min(last, Math.floor(raw)), t = clamp((raw - step - .22) / .56, 0, 1);
      return step + t * t * t * (t * (t * 6 - 15) + 10);
    };
    const follow = () => { setActive(Math.round(progress())); running.wake(); };

    let layout = { x: 0, y: 0, a: 1, b: 1, tilt: 0, start: 0, sx: 0, sy: 0, radius: 1, width: 0, height: 0 };
    const measure = (width: number, height: number) => {
      if (layout.width === width && layout.height === height) return;
      const middle = (item: HTMLElement) => ({ x: item.offsetLeft + item.offsetWidth / 2, y: item.offsetTop + item.offsetHeight / 2 });
      const centre = middle(path), home = middle(place), a = path.offsetWidth / 2, b = path.offsetHeight / 2;
      const tilt = parseFloat(getComputedStyle(path).rotate) * Math.PI / 180 || 0;
      layout = { ...centre, a, b, tilt, start: 0, sx: home.x, sy: home.y, radius: place.offsetWidth / 2, width, height };
      let best = Infinity;
      for (let angle = 0; angle < turn; angle += .02) {
        const at = along(angle), miss = (at.x - home.x) ** 2 + (at.y - home.y) ** 2;
        if (miss < best) { best = miss; layout.start = angle; }
      }
    };
    const along = (angle: number) => {
      const { x, y, a, b, tilt } = layout, u = Math.cos(angle) * a, v = Math.sin(angle) * b;
      return { x: x + u * Math.cos(tilt) - v * Math.sin(tilt), y: y + u * Math.sin(tilt) + v * Math.cos(tilt) };
    };

    const pointer = { x: 0, y: 0, lx: 0, ly: 0, over: -1 }, lift = projects.map(() => 0);
    // Until somebody gets here the discs lie spinning on one pile. Then they are dealt out along the ring.
    let poses: DiscPose[] = [], shown = progress(), dealt = 0, whirl = 0, from = 0, spins = turn;
    const running = stage(holder, (gl, heard) =>
      discScene(gl, projects.map(loadPrint), heard, ({ now, step, width, height, calm }) => {
        measure(width, height);
        if (calm) dealt = 1;
        else if (dealt > 0 || section.getBoundingClientRect().top < innerHeight * .45) dealt = Math.min(1, dealt + step / 1.9);
        const open = dealt * dealt * dealt * (dealt * (dealt * 6 - 15) + 10);
        // The spinning slows down with the dealing and stops after whole turns, so every print ends up straight.
        if (!dealt) { whirl += step * 9; from = whirl; spins = Math.round((from + 8.55) / turn) * turn - from; }
        else whirl = from + spins * 2 * (dealt - dealt ** 4 * (dealt * dealt - dealt * 3 + 2.5));
        const target = progress(), t = calm ? 0 : now / 1000, ease = calm ? 1 : 1 - Math.exp(-step * 9);
        shown += (target - shown) * ease;
        pointer.lx += (pointer.x - pointer.lx) * ease * .6; pointer.ly += (pointer.y - pointer.ly) * ease * .6;
        poses = projects.map((_, index) => {
          const ahead = (index - shown) * open, delta = ahead * gap, near = (1 + Math.cos(delta)) / 2, front = near ** 2.3;
          lift[index] += ((pointer.over === index ? 1 : 0) - lift[index]) * ease;
          const at = along(layout.start - delta), home = along(layout.start), hold = clamp(1 - Math.abs(ahead), 0, 1) ** 2;
          return {
            x: at.x + (layout.sx - home.x) * hold,
            y: at.y + (layout.sy - home.y) * hold + Math.sin(t * .9 + index * 1.7) * layout.radius * .018,
            radius: layout.radius * (.23 + .77 * front) * (1 + lift[index] * .045),
            yaw: -.44 * open + Math.sin(delta) * .95 + pointer.lx * .2 * (.4 + .6 * near),
            pitch: -.3 * open - (1 - near) * .55 + pointer.ly * .16 * (.4 + .6 * near),
            spin: -.2 + whirl + ahead * 1.9 + (1 - hold) * Math.sin(t * .35 + index) * .5,
            // On the pile, the one whose window is open lies on top.
            depth: near + lift[index] * .001 - Math.abs(index - shown) * .0001, fade: 1,
          };
        });
        return { poses, more: !calm || Math.abs(target - shown) > .001 };
      }));

    const under = (event: PointerEvent) => {
      const box = holder.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
      return poses.map((pose, index) => ({ index, ...pose })).filter(pose => ((x - pose.x) / Math.max(.35, Math.cos(pose.yaw))) ** 2 + ((y - pose.y) / Math.max(.35, Math.cos(pose.pitch))) ** 2 < pose.radius ** 2).sort((a, b) => b.depth - a.depth)[0]?.index ?? -1;
    };
    const move = (event: PointerEvent) => {
      const box = holder.getBoundingClientRect();
      pointer.x = clamp((event.clientX - box.left) / box.width * 2 - 1, -1, 1); pointer.y = clamp((event.clientY - box.top) / box.height * 2 - 1, -1, 1);
      pointer.over = event.target === holder ? under(event) : -1;
      holder.style.cursor = pointer.over < 0 ? "" : "pointer";
      running.wake();
    };
    const press = (event: MouseEvent) => {
      const hit = under(event as PointerEvent);
      if (hit < 0) return;
      if (hit === Math.round(progress())) router.push(`/projects/${projects[hit].slug}`);
      else glideTo(section.getBoundingClientRect().top + scrollY + (section.offsetHeight - innerHeight) * hit / Math.max(1, last), .75);
    };
    follow();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    addEventListener("pointermove", move, { passive: true });
    holder.addEventListener("click", press);
    return () => {
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
      removeEventListener("pointermove", move);
      holder.removeEventListener("click", press);
      running.stop();
    };
  }, [projects, router]);

  return (
    <section ref={root} className="work" id="work" data-tone="ink" aria-labelledby="work-title" style={{ "--count": count } as React.CSSProperties}>
      <div className="work-stage"
        onTouchStart={({ touches }) => { finger.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : undefined; }}
        onTouchEnd={({ changedTouches }) => {
          const from = finger.current, end = changedTouches[0];
          finger.current = undefined;
          if (!from) return;
          const x = end.clientX - from.x, y = end.clientY - from.y;
          if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.6) go(clamp(active - Math.sign(x), 0, count - 1));
        }}>
        <i ref={ring} className="work-ring" aria-hidden="true" />
        <div ref={sheet} className="work-discs" aria-hidden="true">
          <div ref={spot} className="work-spot">
            {madeDiscs.includes(project.slug) && (
              // Shown only where WebGL isn't available.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/disc/${project.slug}.webp`} alt="" width={1024} height={1024} loading="lazy" />
            )}
          </div>
        </div>
        <h2 id="work-title" className="work-title">Things<br />I’ve made</h2>
        <div className="work-windows">
          {projects.map((item, index) => (
            <figure key={item.slug} className="window" data-state={index < active ? "past" : index > active ? "next" : "now"} style={{ "--back": clamp(active - index, 0, 3) } as React.CSSProperties} aria-hidden={index !== active}>
              <figcaption>{item.name}</figcaption>
              <Link className="window-view" href={`/projects/${item.slug}`} tabIndex={-1} draggable={false}>{item.poster && <Image src={item.poster.src} alt={item.poster.alt} width={item.poster.width} height={item.poster.height} sizes="(max-width: 760px) 90vw, 50vw" unoptimized={item.poster.src.startsWith("http")} draggable={false} />}</Link>
            </figure>
          ))}
        </div>
        <h3 className="work-name" key={project.slug} style={{ "--letters": Math.min(18, project.name.length), whiteSpace: project.name.length > 18 ? undefined : "nowrap" } as React.CSSProperties}>{project.name}</h3>
        <div className="work-info" key={`${project.slug}-info`} aria-live="polite">
          <p>{project.pitch}</p>
          <p className="work-kind">{project.kind}, {project.year}</p>
        </div>
        <div className="work-actions">
          <Link className="button" href={`/projects/${project.slug}`} aria-label={`Open ${project.name}`}>Open project</Link>
          <button type="button" aria-label="Previous project" aria-disabled={active === 0} onClick={() => go(Math.max(0, active - 1))}>←</button>
          <span className="work-count" aria-label={`Project ${active + 1} of ${count}`}><b>{String(active + 1).padStart(2, "0")}</b> / {String(count).padStart(2, "0")}</span>
          <button type="button" aria-label="Next project" aria-disabled={active === count - 1} onClick={() => go(Math.min(count - 1, active + 1))}>→</button>
        </div>
      </div>
    </section>
  );
}
