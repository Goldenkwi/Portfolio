"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { opens, type Tone } from "../tones";
import { Hands } from "./Hands";

const pages: [href: string, label: string, tone: Tone][] = [["/", "Home", "white"], ["/about", "About", "sky"], ["/projects", "Projects", "yellow"], ["/journey", "Journey", "lime"], ["/contact", "Let’s talk", "red"]];

/** The tone of whatever touches the lower edge of the header right now. */
function useToneBelow(pathname: string, bar: React.RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState("");
  useEffect(() => {
    const parts = () => [...document.querySelectorAll<HTMLElement>("#content [data-tone], #content ~ [data-tone]")];
    const under = new Set<Element>();
    let watch: IntersectionObserver | undefined;
    // Parts can lie inside other parts. The innermost one comes last.
    const tell = () => { const part = parts().filter(item => under.has(item)).pop(); if (part) setSeen(`${pathname} ${part.dataset.tone}`); };
    const look = () => {
      watch?.disconnect(); under.clear();
      const edge = Math.max(0, bar.current!.offsetHeight - 1);
      watch = new IntersectionObserver(entries => {
        entries.forEach(({ isIntersecting, target }) => { if (isIntersecting) under.add(target); else under.delete(target); });
        tell();
      }, { rootMargin: `-${edge}px 0px ${edge + 1 - innerHeight}px 0px` });
      parts().forEach(part => watch!.observe(part));
    };
    look();
    // Some parts change their tone while you look at them.
    const change = new MutationObserver(tell);
    change.observe(document.getElementById("content")!, { subtree: true, attributes: true, attributeFilter: ["data-tone"] });
    addEventListener("resize", look);
    return () => { watch?.disconnect(); change.disconnect(); removeEventListener("resize", look); };
  }, [pathname, bar]);
  const [page, tone] = seen.split(" ");
  return page === pathname ? tone : opens(pathname);
}

export function PublicHeader() {
  const bar = useRef<HTMLElement>(null), menu = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname(), tone = useToneBelow(pathname, bar);
  const links = (big: boolean) => pages.map(([href, label, own]) => {
    const active = href === "/" ? pathname === href : pathname.startsWith(href);
    return <Link key={href} href={href} data-page={href.slice(1) || "home"} data-tone={big ? own : undefined} onClick={() => menu.current?.removeAttribute("open")} aria-current={active ? "page" : undefined}><span className="rolling"><span data-label={label}>{label}</span></span></Link>;
  });
  return (
    <header ref={bar} className="site-header" data-tone={tone}>
      <Link href="/" className="brand" aria-label="MarCoding Home"><span aria-hidden="true">&lt;/&gt;</span><strong>MarCoding</strong></Link>
      <nav className="site-nav" aria-label="Main navigation">{links(false)}</nav>
      <details className="mobile-nav" ref={menu} onKeyDown={event => {
        if (event.key !== "Escape" || !menu.current?.open) return;
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }}>
        <summary>Menu</summary>
        <nav aria-label="Mobile navigation">{links(true)}</nav>
      </details>
    </header>
  );
}

/** Not on Contact: that page is an ending by itself. */
export function PublicFooter() {
  if (usePathname() === "/contact") return null;
  return <footer className="sign-off" data-tone="ink">
    <div className="foot-links">
      {pages.slice(1).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      <a href="https://github.com/Goldenkwi">GitHub</a><a href="https://www.instagram.com/die4hop/">Instagram</a>
    </div>
    <Hands />
    <small>© 2026 Muhammad Ammar Zayyad Rizki, West Java</small>
    <Link href="/" className="signature">MarCoding</Link>
  </footer>;
}
