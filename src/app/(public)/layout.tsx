import Link from "next/link";
import { PublicFooter, PublicNavigation } from "@/src/features/portfolio/components/PublicShell";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <header className="site-header">
        <div className="site-bar frame">
          <Link href="/" className="brand" aria-label="MarCoding Home"><span aria-hidden="true">&lt;/&gt;</span> MarCoding</Link>
          <PublicNavigation />
        </div>
      </header>
      <main id="content">{children}</main>
      <PublicFooter />
    </>
  );
}
