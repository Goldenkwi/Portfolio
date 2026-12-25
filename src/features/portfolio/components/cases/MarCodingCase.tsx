import Image from "next/image";
import { PhotoFigure } from "../PhotoFigure";

const drafts = [
  ["first", 562, "An early me, made of simple shapes. It had my jacket, not my face."],
  ["second", 506, "A pile of discs on cream paper. Nice, but you had to guess what they were."],
  ["third", 600, "Every disc in a case, in a long row. Pretty, but the words got lost."],
] as const;

const steps = [
  ["photo", "1. A phone photo", "The background is cut away."],
  ["depth", "2. A guess", "A depth model works out how far away every pixel is. Dark is close."],
  ["grid", "3. A grid", "15,760 points in two layers, so the hands don’t tear when the body turns."],
] as const;

/** Behind the scenes: what was thrown away, and how one photo learned to move. */
export function MarCodingCase() {
  return <>
    <section className="drafts" data-tone="white" aria-labelledby="drafts">
      <h2 id="drafts">The first versions looked like a toy.</h2>
      <p>These were real, working pages. I threw all of them away.</p>
      <ul>{drafts.map(([name, height, text]) => <li key={name}><Image src={`/info/draft-${name}.webp`} alt="" width={900} height={height} sizes="(max-width: 860px) 92vw, 46vw" /><p>{text}</p></li>)}</ul>
    </section>
    <section className="making" data-tone="ink" aria-labelledby="making">
      <h2 id="making">So I started from a photo.</h2>
      <ol>
        {steps.map(([name, title, text]) => <li key={name}><Image src={`/info/making-${name}.webp`} alt="" width={516} height={1200} sizes="(max-width: 860px) 46vw, 23vw" /><h3>{title}</h3><p>{text}</p></li>)}
        <li><PhotoFigure name="stare" label="The finished figure of Ammar, which can be turned" /><h3>4. Me</h3><p>A small WebGL program puts the photo back on the points. Drag it.</p></li>
      </ol>
    </section>
    <section className="old" data-tone="white" aria-labelledby="old">
      <h2 id="old">It had to run on an old laptop. Mine.</h2>
      <ul>
        <li><b>Fewer pixels, not fewer frames.</b> When the graphics card can’t keep up, the 3D parts get a little softer instead of stuttering.</li>
        <li><b>Nothing runs off screen.</b> Each scene stops drawing as soon as you scroll past it.</li>
        <li><b>There’s always a still picture.</b> Without WebGL, or with reduced motion switched on, everything is still there. It just doesn’t move.</li>
        <li><b>No 3D library.</b> The keyboard and the books were modelled in Blender and saved as pictures. The rainbows on the discs are maths: the angle between the light, the grooves and your eye.</li>
      </ul>
    </section>
  </>;
}
