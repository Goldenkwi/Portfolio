import { Fonts } from "@/src/features/portfolio/components/Fonts";
import { SmoothScroll } from "@/src/features/portfolio/components/SmoothScroll";
import { PublicFooter, PublicHeader } from "@/src/features/portfolio/components/PublicShell";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Fonts names={["title", "text", "bold"]} />
      <SmoothScroll />
      <a className="skip-link" href="#content">Skip to content</a>
      <PublicHeader />
      <main id="content">{children}</main>
      <PublicFooter />
    </>
  );
}
