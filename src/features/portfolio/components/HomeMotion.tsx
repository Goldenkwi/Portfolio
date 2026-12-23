"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const home = root.current;
    if (!home) return;
    const chapters = [...home.querySelectorAll<HTMLElement>("[data-chapter]")];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("chapter-arrived");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.22 });
    chapters.forEach(chapter => observer.observe(chapter));
    return () => observer.disconnect();
  }, []);

  return <div ref={root} className="chapters">{children}</div>;
}
