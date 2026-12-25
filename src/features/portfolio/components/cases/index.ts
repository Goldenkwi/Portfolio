import { ApplicantsCase } from "./ApplicantsCase";
import { LaporKuCase } from "./LaporKuCase";
import { LaundryCase } from "./LaundryCase";
import { MarCodingCase } from "./MarCodingCase";
import { NotesCase } from "./NotesCase";

/** Every project is told in its own way, after its poster. */
export const cases: Record<string, (() => React.ReactNode) | undefined> = {
  laporku: LaporKuCase,
  "notes-rag": NotesCase,
  "cheva-laundry": LaundryCase,
  "internship-data": ApplicantsCase,
  marcoding: MarCodingCase,
};
