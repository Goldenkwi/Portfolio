import type { Project } from "../../projects";
import { Applicants } from "./Applicants";
import { ChevaLaundry } from "./ChevaLaundry";
import { LaporKu } from "./LaporKu";
import { NotesRag } from "./NotesRag";

/** The projects that have a picture of their own. The others get a window with their cover. */
export const infographics: Record<string, ((project: Project) => React.ReactNode) | undefined> = {
  laporku: LaporKu,
  "notes-rag": NotesRag,
  "cheva-laundry": ChevaLaundry,
  "internship-data": Applicants,
};
