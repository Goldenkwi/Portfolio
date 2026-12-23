export const kinds = ["projects", "experiences", "certifications"] as const;
export const statuses = ["draft", "published", "archived"] as const;
export type Kind = (typeof kinds)[number];
export type Status = (typeof statuses)[number];

export const contentLabels = {
  projects: ["Project", "Projects"],
  experiences: ["Experience", "Experiences"],
  certifications: ["Certification", "Certifications"],
} as const;

export type ContentRecord = {
  id: string;
  kind: Kind;
  status: Status;
  name: string;
  slug: string | null;
  description: string;
  techStack: string[];
  liveDemoUrl: string | null;
  eventDate: string | null;
  issuedDate: string | null;
  image: string;
  imageUrl: string | null;
  imageFile: string | null;
  createdAt: string;
};

export const isKind = (value: string): value is Kind => kinds.some(kind => kind === value);
export const isStatus = (value: unknown): value is Status => statuses.some(status => status === value);
export const isId = (value: string) => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value);
