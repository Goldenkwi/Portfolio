import { Address } from "@/src/features/portfolio/components/Address";
import { email } from "@/src/features/portfolio/components/ContactLinks";

export const metadata = { title: "Let’s talk" };

export default function ContactPage() {
  return (
    <div className="talk" data-tone="ink">
      <header><h1>Let’s talk</h1><p>Hiring, building a web app, or stuck on a boss fight? Tell me about it.</p></header>
      <Address email={email} />
    </div>
  );
}
