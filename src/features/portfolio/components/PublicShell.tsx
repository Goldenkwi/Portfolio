"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import hands from "./hands.json";

const pages = [
  ["/", "Home"], ["/about", "About"], ["/projects", "Projects"],
  ["/journey", "Journey"], ["/playground", "Playground"], ["/contact", "Contact"],
];

export function PublicNavigation() {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  function links(mobile = false) {
    return pages.filter(([href]) => mobile || href !== "/contact").map(([href, label]) => {
      const active = href === "/" ? pathname === href : pathname.startsWith(href);
      return <Link key={href} href={href} onClick={() => menu.current?.removeAttribute("open")} aria-current={active ? "page" : undefined}><span className="rolling"><span data-label={label}>{label}</span></span></Link>;
    });
  }

  return (
    <>
      <nav className="site-nav" aria-label="Main navigation">{links()}</nav>
      <Link href="/contact" className="header-contact"><span className="rolling"><span data-label="Contact">Contact</span></span> <span aria-hidden="true">↗</span></Link>
      <details className="mobile-nav" ref={menu}>
        <summary>MENU <span aria-hidden="true">+</span></summary>
        <nav aria-label="Mobile navigation">{links(true)}</nav>
      </details>
    </>
  );
}

function Hands() {
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    holder.current?.querySelectorAll("canvas").forEach((canvas, i) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = "16px monospace";
      ctx.fillStyle = "#ff593f";
      hands[i].split("\n").forEach((row, y) => {
        Array.from(row).forEach((letter, x) => {
          ctx.globalAlpha = .2 + " .:;i/+xvczJLOQ0#@".indexOf(letter) / 22;
          ctx.fillText(letter, x * 10, y * 16 + 15);
        });
      });
    });
  }, []);
  return <div ref={holder} className="hands" aria-hidden="true">
    <canvas width="1570" height="1056" /><canvas width="1770" height="1056" />
  </div>;
}

export function SignOff() {
  return <footer data-chapter className="chapter sign-off">
    <div className="foot-links">
      <Link href="/about">About ↗</Link><Link href="/projects">Projects ↗</Link>
      <a href="https://github.com/Goldenkwi">GitHub ↗</a><a href="#content">Back to top ↑</a>
    </div>
    <Hands />
    <small>© 2026 Muhammad Ammar Zayyad Rizki</small>
    <Link href="/" className="signature">MarCoding</Link>
  </footer>;
}

export function PublicFooter() {
  return usePathname() === "/" ? null : <SignOff />;
}
