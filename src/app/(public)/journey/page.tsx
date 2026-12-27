import Link from "next/link";
import { publishedContent } from "@/src/features/content/store";
import { Scanner } from "@/src/features/portfolio/components/Scanner";
import { type Stop, Things, when } from "@/src/features/portfolio/components/Things";
import { allProjects } from "@/src/features/portfolio/projects";
import "@/src/app/infographics-more.css";
import "@/src/app/journey.css";

export const metadata = { title: "Journey" };

/** What each project meant on the way. Projects without a line here use their own summary. Those from the same month follow the order they have here. */
const stories: Record<string, { from: string; title: string; text: string }> = {
  "internship-data": { from: "Data internship", title: "463 people, one spreadsheet.", text: "For my final internship project, I cleaned up 463 applications in R. I could tell you which teams people picked. I couldn’t tell you why. I left that question open." },
  "cheva-laundry": { from: "Cheva Laundry", title: "A team waiting for my API.", text: "I was building the backend for a laundry shop. I wanted the frontend team to be able to use each endpoint without waiting for me to explain it. So I put the answers in the docs." },
  "pixmotif": { from: "Pixmotif", title: "A shirt that isn’t there yet.", text: "A shop wanted to show your pattern on a shirt before anybody prints it. I joined for that one step. An image model used to paint it. Now it’s arithmetic, and it comes out the same every time." },
  "notes-rag": { from: "Notes RAG", title: "I’d written it down somewhere.", text: "My assistant forgot things between chats. I had the answers in my notes, but I couldn’t always remember the exact words. I built a search tool that looks for both words and meaning on my own machine." },
  "laporku": { from: "LaporKu", title: "What if the model takes too long?", text: "I’d trained models for complaints before, on a team of three. With a teammate I built a way to report local problems in Indonesian. I gave the model three seconds to suggest a category. After that, the report goes to a person without a label." },
  "kantin-fit": { from: "Kantin FIT", title: "Order up, all by itself.", text: "For a web class I built a canteen, one piece after another: a till, an API, payments, and a kitchen of its own behind a queue. By the end, a push to main tested and shipped itself." },
  "gymflow": { from: "GymFlow", title: "“Paid” is just a word.", text: "Two classmates and I are building a gym system. I make the screens and the payment side. Anyone can send a message that says “paid”, so ours has to prove who sent it." },
  "hollow-vow": { from: "The Hollow Vow", title: "A dungeon of my own.", text: "I play Dark Souls and Hollow Knight. Now I’m building a dark hall myself. You’re a skeleton, and somebody guards a flag." },
  "marcoding": { from: "MarCoding", title: "And then, this site.", text: "The first two 3D versions of me looked like toys. For the third, I started with a phone photo and turned it into a figure you can rotate." },
};

const campus: Stop & { sort: string } = {
  id: "telkom-2025", sort: "2025-08-01", when: ["", "2025"], from: "Telkom University and Chevalier Lab",
  title: "First I took notes. Then I took questions.",
  text: "In 2025 I started Application Software Engineering at Telkom University. At Chevalier Lab I learned how to build a backend. After that I went back as a backend mentor.",
};

const award: Stop & { sort: string } = {
  id: "difera-2026", sort: "2026-11-30", when: ["", "2026"], from: "Difera",
  title: "First place at Difera.", text: "I won the Compro category. And yes, that’s me pointing at my own name.",
  image: { src: "/journey/winner.webp", width: 710, height: 1250, alt: "Ammar in a cream jacket, grinning and pointing at a first-place certificate" },
};

const told = Object.keys(stories);

const month = (date: string): [string, string] => {
  const day = new Date(date);
  return [new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(day), String(day.getUTCFullYear())];
};

export default async function JourneyPage() {
  const [milestones, projects] = await Promise.all([publishedContent("journey"), allProjects()]);
  const stops: (Stop & { sort: string })[] = [
    campus,
    award,
    ...milestones.map(entry => {
      const date = (entry.eventDate ?? entry.issuedDate ?? entry.createdAt).slice(0, 10);
      return { id: entry.id, sort: date, date, when: month(date), title: entry.name, text: entry.description, image: entry.image ? { src: entry.image, width: 800, height: 600, alt: "" } : undefined };
    }),
    ...projects.map(({ slug, name, summary, shot, year, month: at }) => {
      const story = stories[slug], date = `${year}-${String(at).padStart(2, "0")}`;
      return { id: slug, sort: `${date}-01`, date, when: month(`${date}-01`), from: story?.from ?? name, title: story?.title ?? name, text: story?.text ?? summary, href: `/projects/${slug}`, more: `See ${name}`, image: shot };
    }),
  ].sort((a, b) => a.sort.localeCompare(b.sort) || told.indexOf(a.id) - told.indexOf(b.id));

  return (
    <>
      <Scanner entries={stops.map(stop => ({ id: stop.id, when: when(stop), from: stop.from ?? "", title: stop.title }))}>
        <Things stops={stops} />
      </Scanner>
      <section className="unscanned" data-tone="ink" aria-labelledby="unscanned">
        <h2 id="unscanned">Not scanned yet. Still learning these.</h2>
        <ul><li>Rust</li><li>System design</li><li>MLOps</li></ul>
        <p><Link className="button" href="/contact">Get in touch</Link> <a href="#kept">Back to the top</a></p>
      </section>
    </>
  );
}
