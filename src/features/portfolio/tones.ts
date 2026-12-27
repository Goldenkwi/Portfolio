/** The colours a part of a page can have. What they look like is in site.css, under [data-tone]. */
export type Tone = "ink" | "white" | "red" | "yellow" | "lime" | "sky" | "mat" | "ember" | "night" | "board";

/** Every project has its own colour: the one its disc stands out on best. */
const own: Record<string, Tone> = { "laporku": "yellow", "notes-rag": "lime", "cheva-laundry": "red", "internship-data": "sky", "marcoding": "ink", "hollow-vow": "ember", "kantin-fit": "red", "gymflow": "white", "pixmotif": "yellow" };
const others: Tone[] = ["sky", "yellow", "red", "lime"];

/** Projects from the admin get one of the others, in turn. */
export const toneOf = (slug: string, index: number): Tone => own[slug] ?? others[index % others.length];

/** What the header stands on when a page opens. While scrolling it follows the page by itself. */
export const opens = (path: string): Tone => ({ "/about": "white", "/projects": "white", "/journey": "white", "/projects/laporku": "night", "/projects/notes-rag": "board", "/projects/cheva-laundry": "sky", "/projects/internship-data": "red", "/projects/marcoding": "ink", "/projects/hollow-vow": "ember", "/projects/kantin-fit": "yellow", "/projects/gymflow": "white", "/projects/pixmotif": "white" } as Record<string, Tone>)[path] ?? "ink";
