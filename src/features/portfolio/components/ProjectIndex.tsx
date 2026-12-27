"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Project } from "../projects";
import type { Tone } from "../tones";

type Item = Pick<Project, "slug" | "name" | "kind" | "year" | "role" | "pitch" | "shot"> & { tone: Tone; width: number };

/** Every project is a strip in its own colour. The one you point at opens up and shows its poster, the others make room. On a phone all of them are open. A name grows with its strip, a long one only as far as there is room. */
export function ProjectIndex({ projects }: { projects: Item[] }) {
  const [at, setAt] = useState(0);
  // The picture in a shut strip can't be seen, so the browser would only start loading it once the strip opens.
  const [early, setEarly] = useState(false);
  useEffect(() => {
    if (!matchMedia("(min-width: 861px)").matches) return;
    const timer = setTimeout(() => setEarly(true), 500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <ul className="strips" style={{ "--count": projects.length } as React.CSSProperties}>
      {projects.map(({ slug, name, kind, year, role, pitch, shot, tone, width }, i) => <li key={slug} data-tone={tone} data-on={i === at || undefined} style={{ "--k": Math.min(1.42, 9.4 / width) } as React.CSSProperties} onPointerEnter={event => { if (event.pointerType === "mouse") setAt(i); }}>
        <Link href={`/projects/${slug}`} onFocus={() => setAt(i)}>
          <strong>{name}</strong>
          <span className="strip-kind">{kind}, {year}</span>
          <span className="strip-more">
            <span>{pitch}</span>
            {role && <span><b>My part:</b> {role}</span>}
            <span className="strip-read" aria-hidden="true">Read the case study</span>
          </span>
          {shot && <span className="strip-shot"><Image src={shot.src} alt="" width={shot.width} height={shot.height} sizes="(max-width: 860px) 100vw, 46vw" loading={early || i < 2 ? "eager" : "lazy"} unoptimized={shot.src.startsWith("http")} style={{ "--look": `${shot.look ?? 0}%` } as React.CSSProperties} /></span>}
        </Link>
      </li>)}
    </ul>
  );
}
