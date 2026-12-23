import { Suspense } from "react";
import { PageIntro } from "@/src/features/portfolio/components/Editorial";
import { JourneyCard } from "@/src/features/portfolio/components/Media";
import { publishedContent } from "@/src/features/content/store";

export const metadata = { title: "Journey" };

async function Timeline() {
  const timeline = await publishedContent("journey");
  if (!timeline.length) return <div className="empty-panel"><span className="period" aria-hidden="true">[ · ]</span><strong>No published milestones yet.</strong></div>;
  return <div className="content-grid">{timeline.map(entry => <JourneyCard key={entry.id} entry={entry} />)}</div>;
}

export default function JourneyPage() {
  return (
    <div className="inner-page frame">
      <PageIntro label="03 / FIELD NOTES" title="Journey" description="Experiences and certifications, together in one timeline." />
      <Suspense><Timeline /></Suspense>
    </div>
  );
}
