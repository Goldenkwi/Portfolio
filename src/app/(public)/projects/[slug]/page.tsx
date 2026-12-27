import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cases } from "@/src/features/portfolio/components/cases";
import { ProjectImage } from "@/src/features/portfolio/components/Media";
import { infographics } from "@/src/features/portfolio/components/infographics";
import { allProjects } from "@/src/features/portfolio/projects";
import { toneOf } from "@/src/features/portfolio/tones";
import "@/src/app/infographics.css";
import "@/src/app/infographics-more.css";
import "@/src/app/cases.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await allProjects()).find(item => item.slug === slug);
  return { title: project?.name ?? "Project", description: project?.summary };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projects = await allProjects();
  const at = projects.findIndex(item => item.slug === slug);
  if (at < 0) notFound();
  const project = projects[at], next = projects[(at + 1) % projects.length];
  const Infographic = infographics[slug], Case = cases[slug];
  return (
    <article className="case" data-look={slug}>
      {Infographic ? <Infographic {...project} /> : <header className="case-top" data-tone={toneOf(slug, at)}>
        <h1>{project.name}</h1>
        <div>
          <p>{project.problem ?? project.summary}</p>
          <div className="poster-end">
            {project.links.length > 0 && <p className="case-links">{project.links.map(link => <a className="button" key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}</p>}
            {project.role && <p className="my-part"><b>My part:</b> {project.role}</p>}
          </div>
        </div>
        {project.shot && <ProjectImage shot={project.shot} eager />}
      </header>}
      {Case && <Case />}
      <dl className="case-facts" data-tone="white">
        <div><dt>Built with</dt><dd>{project.stack.join(", ")}</dd></div>
        <div><dt>What it is</dt><dd>{project.kind}, {project.year}</dd></div>
        {project.sources && <div><dt>Look inside</dt><dd>{project.sources.map(({ label, href }) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}</dd></div>}
      </dl>
      <Link className="case-next" data-tone={toneOf(next.slug, (at + 1) % projects.length)} href={`/projects/${next.slug}`}><span>Next project</span><strong>{next.name}</strong></Link>
    </article>
  );
}
