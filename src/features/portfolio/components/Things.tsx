import Image from "next/image";
import Link from "next/link";
import type { Shot } from "../projects";
import { teams } from "./infographics/crowd";
import { ProjectImage } from "./Media";

export type Stop = {
  id: string;
  /** The month and the year. The month stays empty when nobody remembers it. */
  when: [string, string];
  date?: string;
  /** What it belongs to: a project, a competition. */
  from?: string;
  title: string;
  text: string;
  href?: string;
  /** Text of the link, when there is a page to open. */
  more?: string;
  image?: Shot;
};

export const when = ({ when: [month, year] }: Stop) => month ? `${month} ${year}` : year;

const When = ({ stop }: { stop: Stop }) => <p className="thing-when"><time dateTime={stop.date ?? stop.when[1]}>{when(stop)}</time>{stop.from && <span>{stop.from}</span>}</p>;
const More = ({ stop }: { stop: Stop }) => stop.href ? <p className="thing-more"><Link href={stop.href}>{stop.more}</Link></p> : null;

/** The teams people picked. Those with fewer than twenty people share a queue. */
const picked = (() => {
  const all = teams.map(([name, women, men]) => ({ name, men, people: women + men })), few = all.filter(({ people }) => people < 20);
  const together = few.reduce((sum, team) => ({ ...sum, men: sum.men + team.men, people: sum.people + team.people }), { name: "WordPress, design and video", men: 0, people: 0 });
  return [together, ...all.filter(team => !few.includes(team))].sort((a, b) => a.people - b.people);
})();

/** Everybody lines up for the team they picked. One pawn stands for ten people, so 463 of them fit in seven tidy rows. */
function Queues({ stop }: { stop: Stop }) {
  return <>
    <div className="thing-words"><When stop={stop} /><h2 id={`${stop.id}-title`}>{stop.title}</h2><p>{stop.text}</p><More stop={stop} /></div>
    <div className="queues" data-reveal>
      <ul>{picked.map(({ name, men, people }) => {
        const pawns = Math.round(people / 10), dark = Math.round(men / 10);
        return <li key={name}>
          <span className="queue" aria-hidden="true">{Array.from({ length: pawns }, (_, i) => <i key={i} data-dark={i >= pawns - dark || undefined} style={{ "--i": pawns - i } as React.CSSProperties} />)}</span>
          <span className="queue-for"><b>{people}</b> {name}</span>
        </li>;
      })}</ul>
      <p className="queue-key">One pawn is about ten people. <span><i /> women</span> <span><i data-dark="" /> men</span></p>
    </div>
  </>;
}

/** From one side of the page to the other. How far down each piece hangs follows the bend of the rope. */
const wash = [["hoodie", 464, 634], ["socks", 275, 408], ["batik", 510, 602], ["shorts", 433, 495], ["towel", 286, 543], ["stripes", 443, 595]] as const;
function Line({ stop }: { stop: Stop }) {
  return <>
    <div className="wash" aria-hidden="true">
      <svg viewBox="0 0 1000 60" preserveAspectRatio="none"><path d="M-5 6C250 50 720 58 1005 14" vectorEffect="non-scaling-stroke" /></svg>
      {wash.map(([name, width, height]) => <Image key={name} data-wash={name} src={`/info/wear-${name}.webp`} alt="" width={width} height={height} sizes="(max-width: 860px) 60vw, 24vw" />)}
    </div>
    <h2 id={`${stop.id}-title`}>{stop.title}</h2>
    <div className="thing-words"><When stop={stop} /><p>{stop.text}</p><More stop={stop} /></div>
  </>;
}

/** A note, larger than the screen, with the one word that was needed. */
function Note({ stop }: { stop: Stop }) {
  const words = stop.title.split(" "), last = words.pop();
  return <>
    <div className="paper-card">
      <When stop={stop} />
      <h2 id={`${stop.id}-title`}>{words.join(" ")} <mark>{last}</mark></h2>
      <p>{stop.text}</p>
      <More stop={stop} />
    </div>
    <Image className="big-marker" src="/info/marker.webp" alt="" width={900} height={440} sizes="(max-width: 860px) 80vw, 50vw" />
  </>;
}

/** The label maker is too big for the glass. What it prints runs off the page. */
function Label({ stop }: { stop: Stop }) {
  const words = stop.title.split(" "), half = Math.ceil(words.length / 2);
  return <>
    <Image className="big-maker" src="/info/maker.webp" alt="" width={1300} height={853} sizes="(max-width: 860px) 150vw, 92vw" />
    <h2 id={`${stop.id}-title`}><span>{words.slice(0, half).join(" ")}</span> <span>{words.slice(half).join(" ")}</span></h2>
    <div className="thing-words"><When stop={stop} /><p>{stop.text}</p><More stop={stop} /></div>
  </>;
}

function First({ stop }: { stop: Stop }) {
  return <>
    <b className="huge-year" aria-hidden="true">{stop.when[1]}</b>
    {stop.image && <Image className="winner" src={stop.image.src} alt={stop.image.alt} width={stop.image.width} height={stop.image.height} sizes="(max-width: 860px) 90vw, 46vw" />}
    <h2 id={`${stop.id}-title`}>{stop.title}</h2>
    <div className="thing-words"><When stop={stop} /><p>{stop.text}</p><More stop={stop} /></div>
  </>;
}

const frames = [["photo", 516, 1200, "A phone photo"], ["depth", 516, 1200, "A guess at the depth"], ["grid", 689, 1600, "15,760 points"]] as const;
const tries: { say: string; shot: Shot }[] = [
  { say: "1. Carousel", shot: { src: "/kept/disc-1.webp", width: 1200, height: 699, alt: "The first try: a purple page with two large discs next to each other" } },
  { say: "2. Orbit", shot: { src: "/kept/disc-2.webp", width: 1200, height: 699, alt: "The second try: a disc on a red orbit, next to a window with a preview" } },
  { say: "3. Poster", shot: { src: "/kept/disc-3.webp", width: 1400, height: 642, alt: "The third try: a poster on the left, the disc on the right, and more discs around them" } },
  { say: "4. Case", shot: { src: "/kept/disc-4.webp", width: 1400, height: 642, alt: "The fourth try: a jewel case that covers half of the disc" } },
];
function Site({ stop }: { stop: Stop }) {
  return <>
    <div className="booth" role="img" aria-label="Three steps from a phone photo of Ammar to a figure made of points">
      {frames.map(([name, width, height, says]) => <figure key={name} aria-hidden="true"><Image src={`/info/making-${name}.webp`} alt="" width={width} height={height} sizes="(max-width: 860px) 40vw, 24vw" /><figcaption>{says}</figcaption></figure>)}
    </div>
    <div className="thing-words"><When stop={stop} /><h2 id={`${stop.id}-title`}>{stop.title}</h2><p>{stop.text}</p><More stop={stop} /></div>
    <div className="tries">
      <h3>Same CD, four tries.</h3>
      <p>I kept the screenshots. By the fourth try, I’d built a case that hid the part I liked most. So I went back to <Link href="/#work">the second one</Link>. It’s on the front page.</p>
      <ul>{tries.map(({ say, shot }) => <li key={say}><ProjectImage shot={shot} /><span aria-hidden="true">{say}</span></li>)}</ul>
    </div>
  </>;
}

/** Anything without a layout of its own, such as a milestone from the Admin: a print, or just the words. */
function Plain({ stop }: { stop: Stop }) {
  return <>
    {stop.image && <div className="photo-print"><Image src={stop.image.src} alt={stop.image.alt} width={stop.image.width} height={stop.image.height} sizes="(max-width: 860px) 90vw, 56vw" unoptimized={stop.image.src.startsWith("http")} /></div>}
    <div className="thing-words"><When stop={stop} /><h2 id={`${stop.id}-title`}>{stop.title}</h2><p>{stop.text}</p><More stop={stop} /></div>
  </>;
}

const looks: Record<string, [string, ({ stop }: { stop: Stop }) => React.ReactNode]> = {
  "internship-data": ["queues", Queues], "cheva-laundry": ["line", Line], "notes-rag": ["note", Note], "laporku": ["label", Label], "difera-2026": ["first", First], "marcoding": ["site", Site],
};

export function Things({ stops }: { stops: Stop[] }) {
  return stops.map((stop, i) => {
    const [look, Look] = looks[stop.id] ?? ["plain", Plain];
    return <section key={stop.id} id={stop.id} className={`thing thing-${look}`} data-tone={look === "queues" ? "sky" : look === "first" ? "red" : undefined} data-bare={look === "plain" && !stop.image || undefined} data-side={i % 2 ? "right" : "left"} aria-labelledby={`${stop.id}-title`}><Look stop={stop} /></section>;
  });
}
