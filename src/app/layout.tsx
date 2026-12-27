import type { Metadata } from "next";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@/src/components/uilib/foundation.css";
import "@fontsource/gasoek-one/latin-400.css";
import "@fontsource/zen-kaku-gothic-new/latin-500.css";
import "@fontsource/zen-kaku-gothic-new/latin-700.css";
import "@fontsource-variable/pixelify-sans";
import "@fontsource/jacquard-24/latin-400.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./site.css";

export const metadata : Metadata = {
    title: { default: "MarCoding — Ammar Zayyad", template: "%s — MarCoding" },
    description: 'Ammar Zayyad is a full-stack developer in West Java, Indonesia, building web apps, APIs and the AI services behind them.',
    openGraph: {
        title: 'MarCoding — Ammar Zayyad',
        description: 'Full-stack developer in West Java, Indonesia. Web apps, APIs and AI services.',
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
