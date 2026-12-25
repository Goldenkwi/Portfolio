import { Identity } from "@/src/features/portfolio/components/Identity";
import { Mac } from "@/src/features/portfolio/components/Mac";
import { Manual } from "@/src/features/portfolio/components/Manual";
import { Power } from "@/src/features/portfolio/components/Power";
import { ProjectOrbit } from "@/src/features/portfolio/components/ProjectOrbit";
import { allProjects } from "@/src/features/portfolio/projects";
// The disc section keeps the letters it was drawn with.
import "@fontsource-variable/fraunces";
import "@fontsource-variable/space-grotesk";
import "@fontsource/caveat/latin-700.css";

export default async function HomePage() {
  // Only what the discs need goes to the browser.
  const projects = (await allProjects()).map(({ slug, name, year, kind, pitch, poster }) => ({ slug, name, year, kind, pitch, poster }));
  return (
    <>
      <section className="chapter" id="intro" data-tone="ink" aria-label="Introduction">
        <div className="cover" data-fade>
          <h1>Ammar Zayyad</h1>
          <Power />
          <Mac />
          <p className="role">Fullstack developer <small>Web apps, APIs, and the AI behind them</small> <small className="role-place">West Java, Indonesia</small></p>
        </div>
        <div className="cover-base"><span>West Java, Indonesia</span><a href="#work">See the projects</a><a href="https://github.com/Goldenkwi">GitHub</a></div>
      </section>
      <ProjectOrbit projects={projects} />
      <section className="chapter" id="questions" data-tone="sky" aria-label="What can I build for you?">
        <Manual />
      </section>
      <Identity />
    </>
  );
}
