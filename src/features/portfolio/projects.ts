import { publishedContent } from "@/src/features/content/store";

export type Shot = { src: string; width: number; height: number; alt: string };
export type Project = {
  slug: string;
  name: string;
  year: number;
  month: number;
  kind: string;
  role: string;
  /** One sentence, for lists. */
  pitch: string;
  summary: string;
  /** What was wrong before this existed. It opens the project's own page. */
  problem?: string;
  /** One technical choice, short enough to understand in half a minute. */
  decision?: { title: string; text: string };
  stack: string[];
  links: { label: string; href: string }[];
  shot?: Shot;
  /** What its window on the front page shows. */
  poster?: Shot;
  /** Where in the code the decisions on its page are made. */
  sources?: { label: string; href: string }[];
};

const github = "https://github.com/Goldenkwi";

/** Hand-picked from GitHub. Projects published in the admin are added in front of these. */
export const selectedProjects: Project[] = [
  {
    slug: "laporku",
    name: "LaporKu",
    year: 2026, month: 11,
    kind: "Web app and AI service",
    role: "Backend, AI service and part of the frontend. Built with a teammate for a competition.",
    pitch: "People report a problem in plain Indonesian. A model sorts it, an officer checks it.",
    summary: "A public complaint service. People write in plain Indonesian, a language model suggests the category and urgency, and an officer checks it before it moves on.",
    stack: ["Laravel", "Next.js", "FastAPI", "PyTorch", "MySQL"],
    links: [
      { label: "Backend code", href: `${github}/WebInAction-Backend-Laravel` },
      { label: "Frontend code", href: `${github}/WebInAction-FrontEnd` },
    ],
    shot: { src: "/work/laporku-scene.webp", width: 1600, height: 1000, alt: "A street lamp shines on a typed report about a broken street light, next to the question Who fixes this light?" },
    poster: { src: "/work/laporku-poster.webp", width: 1740, height: 1088, alt: "LaporKu’s poster: a street light at night shines on the name, with the question Who fixes this light?" },
    sources: [
      { label: "The three-second limit", href: `${github}/WebInAction-Backend-Laravel/blob/main/app/Services/AiBertService.php` },
      { label: "The limits, in one file", href: `${github}/WebInAction-Backend-Laravel/blob/main/config/services.php` },
      { label: "The tests", href: `${github}/WebInAction-Backend-Laravel/blob/main/tests/Feature/Api/ReportsTest.php` },
    ],
    decision: { title: "The model gets three seconds.", text: "If it’s late, the report is saved without a suggestion and waits for a person. A broken AI never blocks a citizen." },
    problem: "Public complaints arrive as free text. Before anyone can fix the light, someone has to read the report, work out who it’s for and decide how urgent it is. LaporKu suggests both, and an officer checks.",
  },
  {
    slug: "notes-rag",
    name: "Notes RAG",
    year: 2026, month: 9,
    kind: "MCP server",
    role: "Solo project.",
    pitch: "Gives an AI assistant a searchable memory of my own notes. The search runs on my machine.",
    summary: "An AI assistant forgets everything between chats. This gives it a searchable memory of my own notes, with the indexing and search running on my machine.",
    stack: ["Python", "MCP", "SQLite FTS5", "LanceDB", "FlashRank"],
    links: [{ label: "Code", href: `${github}/Notes-rag-personal-use` }],
    shot: { src: "/work/notes-rag-scene.webp", width: 1600, height: 1000, alt: "A big red magnet picks up an index card, next to the question Where did I write that?" },
    poster: { src: "/work/notes-rag-poster.webp", width: 1740, height: 1088, alt: "The Notes RAG poster: a big red magnet pulls the letters R, A and G towards it" },
    sources: [
      { label: "How two searches merge", href: `${github}/Notes-rag-personal-use/blob/main/src/opencode_notes_rag/retrieval/fusion.py` },
      { label: "How a new index goes live", href: `${github}/Notes-rag-personal-use/blob/main/src/opencode_notes_rag/indexing/reindex.py` },
      { label: "What gets blacked out", href: `${github}/Notes-rag-personal-use/blob/main/src/opencode_notes_rag/indexing/redactor.py` },
    ],
    decision: { title: "A broken index never goes live.", text: "Each new one is built next to the old one, checked, then swapped in one step. If the build fails, search keeps working." },
    problem: "An AI assistant starts every chat from zero. And searching my notes for exact words misses the one where I phrased it differently. This finds both, and it runs on my own machine.",
  },
  {
    slug: "cheva-laundry",
    name: "Cheva Laundry",
    year: 2026, month: 8,
    kind: "REST API",
    role: "Backend. Team project.",
    pitch: "The backend for a laundry shop: orders, staff, payments, and a status customers can follow.",
    summary: "The backend for a laundry business: orders, customers, staff, expenses and payments, with a status customers can follow while their clothes are being washed.",
    stack: ["Node.js", "Express", "Prisma", "PostgreSQL", "Docker"],
    links: [{ label: "Code", href: `${github}/tubes-cheva2-be` }],
    shot: { src: "/work/cheva-laundry-line.webp", width: 1600, height: 1000, alt: "Clothes hang on a line above the clouds next to a washing machine, with the question Is my shirt dry yet?" },
    poster: { src: "/work/cheva-laundry-poster.webp", width: 1740, height: 1088, alt: "The Cheva Laundry poster: the name hangs on a washing line next to a washing machine" },
    sources: [
      { label: "The rule about skipping steps", href: `${github}/tubes-cheva2-be/blob/main/src/services/order.service.js` },
    ],
    decision: { title: "An order can’t skip a step.", text: "From Pending, the API accepts Washing or Cancelled. Anything else comes back as an error that says why." },
    problem: "A laundry shop has to know where every bag of clothes is, who has paid, and what to tell the customer who’s asking. This is the backend that keeps track of all three.",
  },
  {
    slug: "internship-data",
    name: "463 Applicants",
    year: 2025, month: 9,
    kind: "Data analysis",
    role: "Solo final project for a data analyst internship.",
    pitch: "Who applies for an internship? I cleaned the sign-ups and counted.",
    summary: "Who applies for an internship? I cleaned the sign-up data from Ousean Group and looked at where applicants came from, what they studied and which team they wanted.",
    stack: ["R", "dplyr", "ggplot2"],
    links: [],
    shot: { src: "/work/internship-data-scene.webp", width: 1600, height: 1000, alt: "The number 463, made of 463 cream and black pawns" },
    poster: { src: "/work/internship-data-poster.webp", width: 1740, height: 1088, alt: "The number 463, made of 463 cream and black pawns" },
    decision: { title: "I left the “why” open.", text: "338 women and 125 men applied. A sign-up form can’t tell you the reason, so I didn’t make one up." },
    problem: "A sign-up form collects answers the way people type them, with duplicates, blanks and entries that don’t match. I cleaned one until it could be counted. Every pawn here is one person.",
  },
  {
    slug: "marcoding",
    name: "MarCoding",
    year: 2026, month: 12,
    kind: "This website",
    role: "Solo project.",
    pitch: "The site you’re on, with me in it. You can turn me around.",
    summary: "The site you’re on. I wanted it to feel like somebody’s desk instead of a CV, with things you can pick up, turn around and poke at.",
    stack: ["Next.js", "React", "WebGL", "Blender", "PostgreSQL"],
    links: [{ label: "Code", href: `${github}/Portfolio` }],
    shot: { src: "/work/marcoding-front.webp", width: 1600, height: 1000, alt: "The front page of this website: a smiling old computer in front of the name Ammar Zayyad" },
    poster: { src: "/work/marcoding-home.webp", width: 1600, height: 1000, alt: "The front page of this website" },
    decision: { title: "Fewer pixels, not fewer frames.", text: "On a slow graphics card the 3D parts get a little softer instead of stuttering." },
    problem: "Most portfolios are a list of skills. I wanted one where you get to know the person by scrolling, and it still had to run on an old laptop.",
  },
];

export async function allProjects(): Promise<Project[]> {
  const published = (await publishedContent("projects")).map((record): Project => {
    const date = new Date(record.eventDate ?? record.createdAt);
    return {
      slug: record.slug ?? record.id,
      name: record.name,
      year: date.getUTCFullYear(), month: date.getUTCMonth() + 1,
      kind: "Project", role: "",
      pitch: record.description, summary: record.description,
      stack: record.techStack,
      links: record.liveDemoUrl ? [{ label: "Live demo", href: record.liveDemoUrl }] : [],
      shot: record.image ? { src: record.image, width: 1160, height: 725, alt: "" } : undefined,
      poster: record.image ? { src: record.image, width: 1160, height: 725, alt: "" } : undefined,
    };
  });
  const taken = new Set(published.map(project => project.slug));
  return [...published, ...selectedProjects.filter(project => !taken.has(project.slug))];
}
