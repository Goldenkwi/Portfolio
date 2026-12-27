import { publishedContent } from "@/src/features/content/store";

/** `look` is how far down (in percent) the part lies that a low, wide frame should keep. */
export type Shot = { src: string; width: number; height: number; alt: string; look?: number };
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

/** These wait on the Projects page. The front page has the rest, and 463 Applicants has its own place there. */
const inside = ["pixmotif", "internship-data"];
export const upFront = ({ slug }: { slug: string }) => !inside.includes(slug);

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
    shot: { src: "/work/laporku-scene.webp", width: 1600, height: 1000, look: 8, alt: "A street lamp shines on a typed report about a broken street light, next to the question Who fixes this light?" },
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
    slug: "hollow-vow",
    name: "The Hollow Vow",
    year: 2026, month: 12,
    kind: "Game, in development",
    role: "I’m making it in Godot.",
    pitch: "You’re a skeleton in a dark hall, and somebody guards a flag. Bring a light.",
    summary: "A 3D game I’m building in Godot, drawn with big, rough pixels. You’re a skeleton in a dark hall, and somebody is guarding a flag.",
    stack: ["Godot"],
    links: [],
    shot: { src: "/work/hollow-vow-scene.webp", width: 1600, height: 1000, look: 94, alt: "A dark hall in big pixels, lit around one skeleton, with the question Who put the lights out?" },
    poster: { src: "/work/hollow-vow-poster.webp", width: 1740, height: 1088, alt: "The Hollow Vow’s poster: a skeleton stands in front of the name in a dark hall" },
    decision: { title: "Small on purpose.", text: "It’s drawn at 640 × 360 pixels and blown up from there." },
    problem: "You wake up as a skeleton in a hall full of other skeletons. Move your light around and see who’s there. This is a room from the game I’m building.",
  },
  {
    slug: "kantin-fit",
    name: "Kantin FIT",
    year: 2026, month: 12,
    kind: "Web app and two services",
    role: "Solo coursework for a web programming class at Telkom University.",
    pitch: "A campus canteen that keeps taking orders while its kitchen is closed.",
    summary: "A canteen in three parts: the till, an API and a kitchen. Paid orders travel through a RabbitMQ queue, so the kitchen can be down without losing one.",
    stack: ["Laravel", "RabbitMQ", "GitHub Actions", "Midtrans", "PHP"],
    links: [],
    shot: { src: "/work/kantin-fit-scene.webp", width: 1600, height: 1000, look: 44, alt: "A plate of fried rice under a rail with order tickets, with the question Did the kitchen get my order?" },
    poster: { src: "/work/kantin-fit-poster.webp", width: 1740, height: 1088, alt: "Kantin FIT’s poster: a big enamel plate of fried rice under a rail with order tickets" },
    decision: { title: "Same number, same ticket.", text: "Every message carries its own number. If one arrives twice, the kitchen still cooks once." },
    problem: "At noon everyone pays at once, and the kitchen has to hear about every single order. If the till had to wait for the kitchen, one slow pan would stop the whole line.",
  },
  {
    slug: "notes-rag",
    name: "Notes RAG",
    year: 2026, month: 9,
    kind: "Memory for an AI assistant",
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
    slug: "gymflow",
    name: "GymFlow",
    year: 2026, month: 12,
    kind: "Web app, in progress",
    role: "The screens and the payment side. Final project with two classmates.",
    pitch: "A gym that only believes a payment after asking three questions.",
    summary: "Memberships, check-ins and QR payments for a gym. A payment only counts after the backend has checked who sent it, which bill it’s for and whether it’s settled.",
    stack: ["Next.js", "Laravel", "PostgreSQL", "Midtrans"],
    links: [],
    shot: { src: "/work/gymflow-scene.webp", width: 1600, height: 1000, look: 46, alt: "A loaded barbell, and between its plates the question I’ve paid. Let me in?" },
    poster: { src: "/work/gymflow-poster.webp", width: 1740, height: 1088, alt: "GymFlow’s poster: the name sits between coloured weight plates, as if it were the bar" },
    decision: { title: "Paid twice counts once.", text: "The bill is locked while a payment is written down. The second message gets the same answer and adds nothing." },
    problem: "Members pay with a QR code and want to be let in right away. The gym has to know that the money is real. A screenshot of a receipt doesn’t prove that.",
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
    shot: { src: "/work/cheva-laundry-line.webp", width: 1600, height: 1000, look: 62, alt: "Clothes hang on a line above the clouds next to a washing machine, with the question Is my shirt dry yet?" },
    poster: { src: "/work/cheva-laundry-poster.webp", width: 1740, height: 1088, alt: "The Cheva Laundry poster: the name hangs on a washing line next to a washing machine" },
    sources: [
      { label: "The rule about skipping steps", href: `${github}/tubes-cheva2-be/blob/main/src/services/order.service.js` },
    ],
    decision: { title: "An order can’t skip a step.", text: "From Pending, the API accepts Washing or Cancelled. Anything else comes back as an error that says why." },
    problem: "A laundry shop has to know where every bag of clothes is, who has paid, and what to tell the customer who’s asking. This is the backend that keeps track of all three.",
  },
  {
    slug: "pixmotif",
    name: "Pixmotif",
    year: 2026, month: 8,
    kind: "Picture service for a shop",
    role: "The picture pipeline. The shop itself was built by a team.",
    pitch: "Upload a pattern and see it on a shirt, folds included. No image model needed.",
    summary: "A shop where you can see your own pattern on a piece of clothing. I wrote the part that puts it there, with Python and OpenCV.",
    stack: ["Python", "OpenCV", "NumPy", "NestJS"],
    links: [],
    shot: { src: "/work/pixmotif-scene.webp", width: 1600, height: 1000, look: 30, alt: "A shirt almost disappears in front of fabric with the same pattern, next to the question Where’s the shirt?" },
    poster: { src: "/work/pixmotif-poster.webp", width: 1740, height: 1088, alt: "Pixmotif’s poster: a shirt in front of fabric with the same pattern" },
    decision: { title: "Same pattern in, same shirt out.", text: "Three steps of arithmetic instead of a model that paints it differently each time." },
    problem: "A pattern looks different on cloth than on a screen. Before you print it, you want to see it on a shirt, with the folds and all. That’s the part I made.",
  },
  {
    slug: "internship-data",
    name: "463 Applicants",
    year: 2025, month: 9,
    kind: "Data analysis",
    role: "Solo final project for a data analyst internship at Ousean Group.",
    pitch: "Who applies for an internship? I cleaned the sign-ups and counted.",
    summary: "Who applies for an internship? I cleaned the sign-up data from Ousean Group and looked at where applicants came from, what they studied and which team they wanted.",
    stack: ["R", "dplyr", "ggplot2"],
    links: [],
    shot: { src: "/work/internship-data-scene.webp", width: 1600, height: 1000, look: 52, alt: "The number 463, made of 463 cream and black pawns" },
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
    pitch: "The site you’re on. Discs that move, a photo that turns, and it still runs on my old laptop.",
    summary: "The site you’re on. I wanted it to feel like somebody’s desk instead of a CV, with things you can pick up, turn around and poke at.",
    stack: ["Next.js", "React", "WebGL", "Blender", "PostgreSQL"],
    links: [{ label: "Code", href: `${github}/Portfolio` }],
    shot: { src: "/work/marcoding-front-2.webp", width: 1600, height: 1000, alt: "The front page of this website: a smiling old computer in front of the name Ammar Zayyad" },
    poster: { src: "/work/marcoding-home-2.webp", width: 1600, height: 1000, alt: "The front page of this website" },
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
