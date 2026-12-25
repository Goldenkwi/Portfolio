import Link from "next/link";
import { publishedContent } from "@/src/features/content/store";
import { Scanner } from "@/src/features/portfolio/components/Scanner";
import { type Stop, Things, when } from "@/src/features/portfolio/components/Things";
import { allProjects } from "@/src/features/portfolio/projects";
import "@/src/app/journey.css";

export const metadata = { title: "Journey" };

/** What each project meant on the way. Projects without a line here use their own summary. */
const stories: Record<string, { from: string; title: string; text: string }> = {
  "internship-data": { from: "Data internship", title: "463 people, one spreadsheet.", text: "For my final internship project, I cleaned up 463 applications in R. I could tell you which teams people picked. I couldn’t tell you why. I left that question open." },
  "cheva-laundry": { from: "Cheva Laundry", title: "A team waiting for my API.", text: "I was building the backend for a laundry shop. I wanted the frontend team to be able to use each endpoint without waiting for me to explain it. So I put the answers in the docs." },
  "notes-rag": { from: "Notes RAG", title: "I’d written it down somewhere.", text: "My assistant forgot things between chats. I had the answers in my notes, but I couldn’t always remember the exact words. I built a search tool that looks for both words and meaning on my own machine." },
  "laporku": { from: "LaporKu", title: "What if the model takes too long?", text: "A teammate and I built a way to report local problems in Indonesian. I gave the model three seconds to suggest a category. After that, the report goes to a person without a label." },
  "marcoding": { from: "MarCoding", title: "And then, this site.", text: "The first two versions of me looked like toys. For the third, I started with a phone photo and turned it into a figure you can rotate." },
};

const award: Stop & { sort: string } = {
  id: "difera-2026", sort: "2026-11-30", when: ["", "2026"], from: "Difera",
  title: "First place at Difera.", text: "I won the company profile category. And yes, that’s me pointing at my own name.",
  image: { src: "/journey/winner.webp", width: 710, height: 1250, alt: "Ammar in a cream jacket, grinning and pointing at a first-place certificate" },
};

const month = (date: string): [string, string] => {
  const day = new Date(date);
  return [new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(day), String(day.getUTCFullYear())];
};

export default async function JourneyPage() {
  const [milestones, projects] = await Promise.all([publishedContent("journey"), allProjects()]);
  const stops: (Stop & { sort: string })[] = [
    award,
    ...milestones.map(entry => {
      const date = (entry.eventDate ?? entry.issuedDate ?? entry.createdAt).slice(0, 10);
      return { id: entry.id, sort: date, date, when: month(date), title: entry.name, text: entry.description, image: entry.image ? { src: entry.image, width: 800, height: 600, alt: "" } : undefined };
    }),
    ...projects.map(({ slug, name, summary, shot, year, month: at }) => {
      const story = stories[slug], date = `${year}-${String(at).padStart(2, "0")}`;
      return { id: slug, sort: `${date}-01`, date, when: month(`${date}-01`), from: story?.from ?? name, title: story?.title ?? name, text: story?.text ?? summary, href: `/projects/${slug}`, more: `See ${name}`, image: shot };
    }),
  ].sort((a, b) => a.sort.localeCompare(b.sort));

  return (
    <>
      <Scanner entries={stops.map(stop => ({ id: stop.id, when: when(stop), title: stop.title }))}>
        <Things stops={stops} />
      </Scanner>
      <section className="unscanned" data-tone="ink" aria-labelledby="unscanned">
        <h2 id="unscanned">Not scanned yet</h2>
        <ul><li>Rust</li><li>System design</li><li>MLOps</li></ul>
        <p><Link className="button" href="/contact">Get in touch</Link> <a href="#kept">Back to the top</a></p>
      </section>
    </>
  );
}
