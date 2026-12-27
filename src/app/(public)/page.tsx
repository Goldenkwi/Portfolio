import Image from "next/image";
import Link from "next/link";
import { Identity } from "@/src/features/portfolio/components/Identity";
import { Mac } from "@/src/features/portfolio/components/Mac";
import { Manual } from "@/src/features/portfolio/components/Manual";
import { Power } from "@/src/features/portfolio/components/Power";
import { ProjectOrbit } from "@/src/features/portfolio/components/ProjectOrbit";
import { CvLink, email } from "@/src/features/portfolio/components/ContactLinks";
import { allProjects, upFront } from "@/src/features/portfolio/projects";
// The disc section keeps the letters it was drawn with.
import "@fontsource-variable/fraunces";
import "@fontsource-variable/space-grotesk";
import "@fontsource/caveat/latin-700.css";

export default async function HomePage() {
  // Only what the discs need goes to the browser.
  const all = await allProjects(), projects = all.filter(upFront).map(({ slug, name, year, kind, pitch, poster }) => ({ slug, name, year, kind, pitch, poster }));
  return (
    <>
      <section className="chapter" id="intro" data-tone="ink" aria-label="Introduction">
        <div className="cover" data-fade>
          <h1>Ammar Zayyad</h1>
          <Power />
          <Mac />
          <p className="role"><span>Full-stack</span> developer <small>I build web apps, APIs and the AI services behind them.</small> <small className="role-place">Student at Telkom University, Indonesia</small></p>
        </div>
        <div className="cover-base">
          <span>Student at Telkom University, Indonesia</span>
          <a href="#work">See the projects <span aria-hidden="true">↓</span></a>
          <div><a href="https://github.com/Goldenkwi">GitHub</a><CvLink /></div>
        </div>
      </section>
      <ProjectOrbit projects={projects} />
      <Link className="work-more" data-tone="red" href="/projects">See all {all.length} projects <span aria-hidden="true">→</span></Link>
      <section className="chapter" id="questions" data-tone="sky" aria-labelledby="manual-title">
        <Manual />
      </section>
      <section className="highlights" id="highlights" data-tone="yellow" aria-labelledby="highlights-title">
        <h2 id="highlights-title" className="sr-only">Highlights</h2>
        <Link className="highlight-first" href="/journey#difera-2026">
          <h3><b>1st</b> place at Difera</h3>
          <p>A 2026 event of the software engineering diploma. I won its Compro category, and yes, that’s me pointing at my own name.</p>
          <span>See the moment</span>
        </Link>
        <Image src="/journey/winner.webp" alt="Ammar pointing to his name on the first-place certificate" width={710} height={1250} sizes="(max-width: 860px) 62vw, 40vw" />
        <Link className="highlight-count" href="/projects/internship-data">
          <h3><b>463</b> applications, counted in R</h3>
          <p>My data analyst internship in 2025. I cleaned the list and charted which teams people wanted to join.</p>
          <span>Explore the data</span>
        </Link>
      </section>
      <Identity />
      <section className="home-contact" data-tone="ink" aria-label="Contact">
        <h2><Link href="/contact">Let’s talk <span aria-hidden="true">↗</span></Link></h2>
        <div><a href={`mailto:${email}`}>{email}</a><CvLink /></div>
      </section>
    </>
  );
}
