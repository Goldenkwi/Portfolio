import Link from "next/link";
import { Work } from "@/src/features/portfolio/components/Work";
import { publishedContent } from "@/src/features/content/store";

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const projects = await publishedContent("projects");
  return <div className="inner-page frame archive">
    <Work archive items={projects.map(p => ({ name:p.name, image:p.image, field:p.techStack.join(" / "), href:`/projects/${p.slug}`, project:true }))} />
    {!projects.length && <div className="empty-panel"><strong>No published projects yet.</strong><Link className="text-link" href="/playground">Explore the Playground ↗</Link></div>}
  </div>;
}
