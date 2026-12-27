"use client";

import { useState } from "react";
import type { Project } from "../../projects";
import { mirrored, motifs, plain } from "./motifs";
import { Poster } from "./Poster";

/** One piece of clothing in the chosen pattern: the pattern cut to its outline, with its own light and shade on top. */
const Wear = ({ what }: { what: string }) => <span className="wear" data-wear={what}><i style={{ maskImage: `url(/info/blank-${what}.webp)` }} />
  {/* eslint-disable-next-line @next/next/no-img-element -- It has to be blended with what lies under it, at exactly the same size. */}
  <img src={`/info/blank-${what}.webp`} alt="" draggable={false} /></span>;

const steps = [
  { id: "mirror", name: "Mirror", says: "Lay the square side by side and flip every other one, so each edge meets itself.", without: "Now you can see where every square ends." },
  { id: "cut", name: "Cut", says: "A mask knows which pixels are shirt. Everything else is thrown away.", without: "Now it’s a poster with a shirt somewhere behind it." },
  { id: "shade", name: "Shade", says: "Multiply it with the shirt’s own folds, so the pattern lies on the cloth.", without: "Now it’s a sticker." },
] as const;

/** The whole screen is one roll of fabric, and the shirt is made of the same one. */
export function Pixmotif(project: Project) {
  const [at, setAt] = useState(0), [off, setOff] = useState<string[]>([]);
  const motif = motifs[at], last = steps.find(({ id }) => id === off.at(-1));
  const swatches = (label: string) => <div className="swatches" role="group" aria-label={label}>{motifs.map((item, i) => <button type="button" key={item.id} aria-pressed={i === at} onClick={() => setAt(i)}><i style={{ backgroundImage: mirrored(item) }} /><span>{item.name}</span></button>)}</div>;
  return <div className="px" data-tone="white" style={{ "--cloth": mirrored(motif), "--square": plain(motif) } as React.CSSProperties}>
    <Poster {...project} ask="Where’s the shirt?">
      <div className="px-roll" aria-hidden="true"><div data-lean="10"><Wear what="shirt" /></div></div>
      {swatches("Pick a pattern")}
    </Poster>

    <section className="px-how" aria-labelledby="px-how">
      <div className="px-words">
        <h2 id="px-how">Take a step away.</h2>
        <p>Putting a pattern on a shirt takes three steps between two pictures. Switch one off and you’ll see what it was for.</p>
        <ul>{steps.map(({ id, name, says }, i) => <li key={id}>
          <button type="button" role="switch" aria-checked={!off.includes(id)} aria-describedby={`px-${id}`} onClick={() => setOff(off.includes(id) ? off.filter(item => item !== id) : [...off, id])}><b>{i + 1}</b>{name}<i aria-hidden="true" /></button>
          <p id={`px-${id}`}>{says}</p>
        </li>)}</ul>
      </div>
      <div className="px-table" data-off={off.join(" ") || undefined} role="img" aria-label={`A shirt in the pattern ${motif.name}${off.length ? `, without ${off.join(" and ")}` : ""}`}>
        <Wear what="shirt" />
        <p aria-live="polite">{last?.without ?? "Pattern in, shirt out."}</p>
      </div>
      {swatches("Try another pattern")}
    </section>

    <section className="px-pile" data-tone="ink" aria-labelledby="px-pile">
      <h2 id="px-pile">No guessing.</h2>
      <div className="px-rail" aria-hidden="true">{["hoodie", "socks", "shirt", "towel", "shorts"].map(what => <Wear key={what} what={what} />)}</div>
      <div className="px-copy">
        <p>Before this, the shop asked an image model to paint the shirt, and a model paints it a little differently every time. My version is arithmetic with Python and OpenCV. The same pattern always gives the same shirt.</p>
        <p>The shop itself was built by a team, and its code is private. The patterns and clothes here were made for this page, but the steps are the same.</p>
      </div>
    </section>
  </div>;
}
