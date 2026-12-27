import Image from "next/image";
import Link from "next/link";
import { CvLink, email } from "@/src/features/portfolio/components/ContactLinks";
import { Depth } from "@/src/features/portfolio/components/Depth";
import { Shelf } from "@/src/features/portfolio/components/Shelf";
import { PhotoFigure } from "@/src/features/portfolio/components/PhotoFigure";
import { Print } from "@/src/features/portfolio/components/Print";

export const metadata = { title: "About" };

const facts = [
  ["Studying", "Application Software Engineering at Telkom University, since 2025"],
  ["Chevalier Lab", "Learned backend there, then became a backend mentor"],
  ["Roles I take", "Full-stack, AI engineering, mobile, project management"],
  ["I work with", "TypeScript, React, Next.js, PHP, Laravel, Python, FastAPI, Express, R, Java, NestJS"],
  ["Learning now", "Rust, system design, MLOps"],
  ["My setup", "Arch and Fedora on Wayland, kitty, zsh, VS Code and Neovim"],
  ["Off the keyboard", "Night rides, games, the gym, drawing"],
];

/** Ammar's own characters: Baud, Dot, Skip and Beep. They don't belong to any show or game. */
const toys = [["Baud", 891, "Finds lost pages. You meet on the 404."], ["Dot", 904, "Answers every message. Once."], ["Skip", 915, "Knows one song, plays it well."], ["Beep", 1001, "Guards the backups."]] as const;

/** Songs from Ammar's own stories, for the little display under the webcam. */
const songs = [["Nirvana", "Drain You"], ["Green Day", "Basket Case"], ["Deftones", "Change"], ["Good Kid", "Dance Class"], ["Nirvana", "Something in the Way"], ["sombr", "back to friends"]];

/** What one press of a button in LaporKu does. */
const click = [["button", "Send report"], ["api", "POST /api/reports"], ["model", "guesses the category, 3 s at most"], ["mysql", "+1 report, +1 line of history"], ["screen", "saved as “pending”"]];

/** Each name leans a different way when the pointer moves. */
const games = [["Dark Souls", 10], ["Elden Ring", -8], ["Hollow Knight", -16]] as const;

/** How far an object drifts while the page scrolls past it, in hundredths of the screen. */
const depth = (amount: number) => ({ "--drift": amount }) as React.CSSProperties;

export default function AboutPage() {
  return <div className="about">
    <Depth />
    <section className="me" data-tone="white">
      <h1><small>Hi, I’m</small> Ammar</h1>
      <PhotoFigure first name="stare" label="Ammar seen from above: a big head with round glasses, a cream jacket over a batik shirt, and very small feet" />
      <p className="me-copy">I’m a full-stack developer from West Java, and I study software engineering at Telkom University. Online I go by MarCoding, and you can call me Mar. I like knowing how the whole thing works, so I rarely stay on one side of the stack.</p>
      <Image className="floppies" data-drift style={depth(-7)} src="/about/disks.webp" alt="Three floppy disks labelled portfolio final, final 2 and real final" width={780} height={650} sizes="(max-width: 860px) 46vw, 24vw" loading="eager" />
    </section>

    <section className="facts" data-tone="white" aria-labelledby="facts-title">
      <h2 id="facts-title">The short version</h2>
      <dl>{facts.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}</dl>
      <div className="facts-links"><CvLink className="button" /><Link className="button plain-button" href="/projects">See my projects</Link><Link className="button plain-button" href="/journey">How I got here</Link><a className="button plain-button" href="#outside">Outside the code ↓</a></div>
    </section>

    <section className="coding" data-tone="mat" aria-label="Coding">
      <p className="coding-word" data-lean="-14" aria-hidden="true">coding_</p>
      <figure className="window webcam" data-reveal><figcaption>webcam</figcaption><Image src="/about/webcam.webp" alt="Ammar pulling a face at the webcam, headphones around the neck" width={880} height={660} sizes="(max-width: 860px) 70vw, 30vw" loading="eager" />
        <p className="sr-only">Playing: {songs.map(([band, song]) => `${song} by ${band}`).join(", ")}.</p>
        <p className="ticker" aria-hidden="true"><span>{[0, 1].map(round => songs.map(([band, song]) => <i key={round + song}>♪ {band}, {song}</i>))}</span></p>
      </figure>
      <div className="window terminal" data-reveal>
        <p className="window-bar" aria-hidden="true">zsh</p>
        <h2>I follow the click</h2>
        <p>I started with interfaces. Now I like tracing a click through the server, down to the database and back. This one is from LaporKu:</p>
        <ol className="trace">{click.map(([where, what]) => <li key={where}><b>{where}</b> <span>{what}</span></li>)}</ol>
      </div>
      <Image className="coffee" data-drift style={depth(3)} src="/about/coffee.webp" alt="" width={640} height={640} sizes="(max-width: 860px) 30vw, 14vw" />
      <Image className="mouse" data-drift style={depth(-4)} src="/about/mouse.webp" alt="" width={694} height={900} sizes="(max-width: 860px) 30vw, 14vw" />
      <Image className="keyboard" data-drift style={depth(9)} src="/about/board60.webp" alt="" width={922} height={706} sizes="(max-width: 860px) 124vw, 68vw" />
    </section>

    <section className="thinking" data-tone="red" aria-labelledby="thinking">
      <h2 id="thinking"><span data-lean="8">What makes a decision</span> <em data-lean="-12">a good one?</em></h2>
      <Image className="kafka" src="/about/portrait-print.webp" alt="Portrait of Ammar in a suit, blurred by movement and printed in black ink" width={825} height={1100} sizes="(max-width: 860px) 116vw, 58vw" />
      <div className="letter" id="kafka" data-reveal>
        <h3>I overthink, on purpose.</h3>
        <p>I like sitting with a question long enough to change my mind. Franz Kafka is good company for that. His people get lost in systems nobody can explain, which is a useful warning if you build systems. So in LaporKu, whoever reports a problem can read every step it went through.</p>
        <p>On YouTube it’s Ardhianzy, who talks philosophy in Indonesian.</p>
      </div>
      <i className="burn" aria-hidden="true" />
      <Image className="books" data-drift style={depth(10)} src="/about/pile.webp" alt="A pile of Kafka’s novels with a beetle on top and a note that says: but why?" width={906} height={721} sizes="(max-width: 860px) 84vw, 38vw" />
    </section>

    <section className="games" data-tone="ember" aria-labelledby="games">
      <div className="halo" aria-hidden="true"><Image src="/about/sun.webp" alt="" width={1200} height={1200} sizes="(max-width: 860px) 130vw, 66vw" /></div>
      <ul>{games.map(([name, lean]) => <li key={name} data-word={name} data-lean={lean}>{name}</li>)}</ul>
      <Image className="solaire" data-drift style={depth(6)} src="/about/solaire.webp" alt="Solaire of Astora, cut out of a game magazine and standing in front of a golden disc" width={640} height={1689} sizes="(max-width: 860px) 66vw, 32vw" />
      <figure className="praise" data-reveal><Image src="/about/praise-the-sun.webp" alt="Ammar in a suit with two peace signs, Solaire right behind with both arms up, and the words Praise the sun" width={960} height={960} sizes="(max-width: 860px) 62vw, 22vw" /></figure>
      <div className="games-copy" data-reveal>
        <h2 id="games">Solaire changed my life.</h2>
        <p>Everything around him is falling apart, and he keeps holding on.</p>
        <p>My favourite moment in these games is walking back into a fight and finally reading the move that got me last time. In Hollow Knight I kept going until the true ending.</p>
      </div>
    </section>

    <section className="outside" id="outside" data-tone="sky" aria-labelledby="outside-title">
      <Image className="clouds" data-drift style={depth(5)} src="/about/clouds.webp" alt="" width={2048} height={683} sizes="(max-width: 860px) 210vw, 112vw" />
      <h2 id="outside-title">Outside the code</h2>
      <Shelf songs={songs} />
    </section>

    <section className="draw" data-tone="yellow" aria-labelledby="draw">
      <h2 id="draw" data-lean="-10">I draw, too.</h2>
      <div className="held">
        <Image src="/about/print-held.webp" alt="Drawing by Ammar: a tired face, held by hands from both sides" width={1100} height={1195} sizes="(max-width: 860px) 116vw, 60vw" />
        {/* Three versions of the same lines next to each other. Showing them in turn makes the drawing look alive. */}
        <span aria-hidden="true"><Image src="/about/boil-held.webp" alt="" width={2880} height={1043} unoptimized /></span>
      </div>
      <figure className="print-laugh" data-drift style={depth(4)}><Print name="laugh" alt="Drawing by Ammar: someone laughing with both hands up" width={900} height={1332} sizes="(max-width: 860px) 46vw, 20vw" /></figure>
      <figure className="print-hair" data-drift style={depth(-3)}><Print name="hair" alt="Drawing by Ammar: a face looking up from under a straight fringe" width={900} height={917} sizes="(max-width: 860px) 52vw, 26vw" /></figure>
      <p className="draw-copy">Mostly faces, mostly in pencil. Dynamic poses are still a pain. Point at a print or tap it, the pencil is still under it.</p>
    </section>

    <section className="keepsakes" data-tone="white" aria-labelledby="keepsakes-title">
      <figure className="jackets">
        {[1, 2, 3, 4].map(n => <Image key={n} src={`/about/jacket-${n}.webp`} alt="" width={600} height={800} sizes="(max-width: 860px) 40vw, 18vw" />)}
        <figcaption>Same face, four jackets</figcaption>
      </figure>
      <h2 id="keepsakes-title">Meet the crew</h2>
      <figure className="toys">
        {toys.map(([name, width, story]) => <div key={name}><Image src={`/party/${name.toLowerCase()}.webp`} alt="" width={width} height={1400} sizes="(max-width: 860px) 40vw, 12vw" /><p><b>{name}</b> {story}</p></div>)}
      </figure>
    </section>

    <section className="home-contact" data-tone="ink" aria-label="Contact">
      <h2><Link href="/contact">Your turn <span aria-hidden="true">↗</span></Link></h2>
      <div><a href={`mailto:${email}`}>{email}</a><CvLink /></div>
    </section>
  </div>;
}
