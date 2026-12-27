import type { Project } from "../../projects";
import { ProjectImage } from "../Media";
import { Lamp } from "./Lamp";
import { Poster } from "./Poster";

const shot = { src: "/work/hollow-vow-build.webp", width: 1280, height: 650, alt: "The game while it’s running: a skeleton stands in a wooden hall with torches, ten blocks of health and the goal Temui penjaga bendera" };
/** Pieces of the same screenshot, as wide as they are in the game's own pixels. */
const finds = [["door", 142, "The doors, and what leads up to them."], ["rider", 215, "A knight on a barrel. The horse is mostly a skull."], ["chart", 86, "Somebody here studied bones."], ["you", 60, "And this one is you."]] as const;

/** A dark hall. The name stands behind the player, in the same room. */
export function HollowVow(project: Project) {
  return <div className="hv" data-tone="ember">
    <Poster {...project} ask="Who put the lights out?">
      {/* eslint-disable @next/next/no-img-element -- These are real pixels of the game. Scaling them on a server would blur them. */}
      <img className="hv-room" src="/info/vow-room.webp" alt="" width={640} height={287} />
      <Lamp />
      <img className="hv-you" src="/info/vow-you.webp" alt="" width={640} height={287} />
      {/* eslint-enable @next/next/no-img-element */}
      <p className="hv-hud"><span aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</span><span lang="id">Temui penjaga bendera</span> <small>Goal: meet the flag keeper</small></p>
    </Poster>

    <section className="hv-finds" aria-labelledby="hv-finds">
      <h2 id="hv-finds">What’s in the room?</h2>
      <ul>{finds.map(([name, wide, says]) => <li key={name} data-find={name} data-reveal style={{ "--wide": wide } as React.CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element -- The same pixels, larger. */}
        <img src={`/info/vow-${name}-close.webp`} alt="" loading="lazy" /><p>{says}</p>
      </li>)}</ul>
    </section>

    <section className="hv-build" data-tone="red" aria-labelledby="hv-build">
      <div>
        <h2 id="hv-build">It isn’t finished.</h2>
        <p>I’m building it in Godot. The game draws everything at 640 × 360 pixels and blows it up from there, so the edges stay rough. This is a debug build from 26 December 2026.</p>
      </div>
      <figure className="window"><figcaption>The Hollow Vow (DEBUG)</figcaption><ProjectImage shot={shot} sizes="(max-width: 860px) 92vw, 60vw" /></figure>
    </section>
  </div>;
}
