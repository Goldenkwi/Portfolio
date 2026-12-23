import { PageIntro } from "@/src/features/portfolio/components/Editorial";

export const metadata = { title: "Contact" };

const channels = [
  { name: "GitHub", handle: "@Goldenkwi", href: "https://github.com/Goldenkwi" },
];

export default function ContactPage() {
  return (
    <div className="inner-page frame">
      <PageIntro label="05 / CONTACT" title="Let’s talk" description="Have an idea or a question about something I built? Find me here." />
      <div className="content-grid">
        {channels.map(channel => (
          <article className="catalog-card" key={channel.href}>
            <a href={channel.href} target="_blank" rel="noopener noreferrer">
              <div><p className="eyebrow">{channel.handle}</p><h2>{channel.name}</h2></div>
              <span className="period" aria-hidden="true">↗</span>
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
