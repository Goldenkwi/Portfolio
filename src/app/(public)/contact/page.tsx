import { Address } from "@/src/features/portfolio/components/Address";

export const metadata = { title: "Let’s talk" };

const email = "gantengammar667@gmail.com";

export default function ContactPage() {
  return (
    <div className="talk" data-tone="ink">
      <header><h1>Let’s talk</h1><p>A project, a bug, or a boss you can’t beat. Write me about any of them.</p></header>
      <Address email={email} />
    </div>
  );
}
