import type { ReactNode } from "react";

export function Chapter({ id, label, children }: {
  id: string; label: string; children: ReactNode;
}) {
  return <section id={id} aria-label={label} data-chapter className="chapter">{children}</section>;
}

export function PageIntro({ label, title, description }: { label: string; title: string; description?: string }) {
  return (
    <div className="page-intro">
      <p className="eyebrow"><i className="led" /> {label}</p>
      <h1 className="display">{title}<span className="period">.</span></h1>
      {description && <p className="section-deck">{description}</p>}
    </div>
  );
}

export function FlowDiagram() {
  const layers = [["01", "⌘", "Interface"], ["02", "⌁", "Server"], ["03", "▤", "Data"]];
  return (
    <figure className="flow-diagram">
      <figcaption className="spec-label"><span>FIG. 02 / A WEB REQUEST</span><span>INPUT → OUTPUT</span></figcaption>
      <ol>
        {layers.map(([number, symbol, label]) => <li key={number}><span className="flow-icon" aria-hidden="true">{symbol}</span><small>{number}</small><strong>{label}</strong></li>)}
      </ol>
      <div className="spec-label"><span>CLIENT</span><span>END TO END</span></div>
    </figure>
  );
}
