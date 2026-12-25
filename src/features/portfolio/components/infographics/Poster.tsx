import type { Project } from "../../projects";
import { Depth } from "../Depth";

type Props = Project & {
  /** The name with its letters taken apart, for posters that play with them. */
  title?: React.ReactNode;
  ask: React.ReactNode;
  /** The things on the poster. */
  children?: React.ReactNode;
};

/** The first screen of a project: its name as large as it goes, and the question it answers. */
export function Poster({ name, title, problem, summary, role, links, ask, children }: Props) {
  return (
    <header className="poster">
      <h1>{title ? <><span className="sr-only">{name}</span><span aria-hidden="true">{title}</span></> : name}</h1>
      {children}
      <p className="poster-ask">{ask}</p>
      <div className="poster-copy">
        <p>{problem ?? summary}</p>
        <div className="poster-end">
          {links.length > 0 && <p className="poster-links">{links.map(link => <a className="button" key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}</p>}
          {role && <p className="my-part"><b>My part:</b> {role}</p>}
        </div>
      </div>
      <Depth />
    </header>
  );
}
