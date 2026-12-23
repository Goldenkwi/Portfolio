import Link from "next/link";
import { PageIntro } from "@/src/features/portfolio/components/Editorial";

export default function NotFound() {
  return (
    <div className="inner-page frame">
      <PageIntro label="ERROR / 404" title="Off the map" description="This page could not be found." />
      <Link href="/" className="cta cta-primary">BACK HOME <span>↗</span></Link>
    </div>
  );
}
