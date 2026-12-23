import Link from "next/link";
import { notFound } from "next/navigation";
import { publishedProject } from "@/src/features/content/store";
import { PageIntro } from "@/src/features/portfolio/components/Editorial";
import { ProjectImage } from "@/src/features/portfolio/components/Media";

export const metadata = { title: "Project" };

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const project = await publishedProject((await params).slug);
  if (!project || !project.liveDemoUrl) notFound();
  return (
    <div className="inner-page frame">
      <Link href="/projects" className="text-link mb-5">← ALL PROJECTS</Link>
      <PageIntro label="02 / PROJECT" title={project.name} />
      <div className="content-grid detail-grid">
        <ProjectImage src={project.image} name={project.name} />
        <div className="info-panel">
          <h2>About this project</h2>
          <p className="plain">{project.description}</p>
          <ul className="stack-list" aria-label="Tech stack">{project.techStack.map(technology => <li key={technology}>{technology}</li>)}</ul>
          <a className="cta cta-primary" href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer">LIVE DEMO <span>↗</span></a>
        </div>
      </div>
    </div>
  );
}
