import type { Metadata } from "next";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@/src/components/uilib/foundation.css";
import "@fontsource-variable/fraunces";
import "@fontsource/caveat/latin-700.css";
import "./globals.css";
import "./sketchbook.css";

export const metadata : Metadata = {
    title: { default: "MarCoding® — Ammar Zayyad", template: "%s — MarCoding" },
    description: 'Muhammad Ammar Zayyad Rizki · Fullstack developer. Selected work, learning milestones, and interactive experiments.',
    openGraph: {
        title: 'MarCoding — Ammar Zayyad',
        description: 'Selected work, learning milestones, and interactive experiments.',
        type: 'website'
    }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark">
      <body>{children}</body>
    </html>
  );
}
