import { ProjectIndex } from "@/src/features/portfolio/components/ProjectIndex";
import { wide } from "@/src/features/portfolio/letters";
import { allProjects } from "@/src/features/portfolio/projects";
import { toneOf } from "@/src/features/portfolio/tones";

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const projects = (await allProjects()).map(({ slug, name, kind, year, role, pitch, shot }, i) => ({ slug, name, kind, year, role, pitch, shot, tone: toneOf(slug, i), width: wide(name) }));
  return (
    <section className="projects" data-tone="white">
      <header><h1>Projects</h1><p>Smaller experiments live on <a href="https://github.com/Goldenkwi">GitHub</a></p></header>
      <ProjectIndex projects={projects} />
    </section>
  );
}
