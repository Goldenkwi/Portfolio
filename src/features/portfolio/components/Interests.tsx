"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Model = dynamic(() => import("./Helmet3D").then(module => module.Helmet3D));
const topics = [
  ["Coding", "I started with interfaces. Now I like tracing a click through the server, down to the database and back.", "coding", "The Alchemist · Joseph Wright of Derby"],
  ["Philosophy", "What makes a decision a good one? I like sitting with a question long enough to change my mind.", "philosophy", "Philosopher in Meditation · Rembrandt"],
  ["Soulslikes", "In Dark Souls, my favourite moment is walking back into a fight and finally reading the move that got me last time.", "knight", "The Accolade · Edmund Blair Leighton"],
];

function Margin({ flip = false }) {
  return <div aria-hidden="true" className={`margin-art${flip ? " mirrored" : ""}`}>
    {Array.from({length: 9}, (_, i) => <svg key={i} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="44" height="44" rx="6" />
      <path d={[
        "M21 31V13L24 7 27 13V31M12 29Q24 34 36 29M24 32V39M21 40H27M10 14H16M13 11V17M32 21H38M35 18V24",
        "M11 34L10 12 37 10 38 34ZM15 16L32 15 33 29 15 30ZM20 20V21M27 20V21M20 25Q23 28 27 25M9 35L7 39H40L38 35",
        "M24 41Q19 27 24 19M23 32Q9 30 9 22Q20 20 23 32M23 37Q26 25 38 24Q38 35 23 37M24 20Q13 16 18 8L24 13 30 7Q36 17 24 20Z",
      ][i%3]} />
    </svg>)}
  </div>;
}

export function Interests({ standalone = false }: { standalone?: boolean }) {
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const Heading = standalone ? "h1" : "h2";
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting && entry.intersectionRatio >= .5) setActive(Number(entry.target.getAttribute("data-index")));
    }, {threshold: .5});
    for (const panel of list.current?.children ?? []) observer.observe(panel);
    return () => observer.disconnect();
  }, []);
  return <>
    <section className="chapter portrait" id="profile" data-chapter>
      <Margin /><Margin flip />
      <Heading>About me</Heading>
      <div className="relic"><Model variant="portrait" /></div>
      <p>Muhammad Ammar Zayyad Rizki</p>
      <div className="portrait-links"><a href="#coding">My interests ↓</a><Link href="/journey">Journey ↗</Link></div>
    </section>
    <section className="interests" aria-label="My interests">
      <aside><nav aria-label="Interests">
        <h2>Things I like</h2>
        {topics.map(([name,,id], i) => <button key={id} aria-current={active === i ? "step" : undefined} onClick={() => document.getElementById(id)?.scrollIntoView()}>{name}</button>)}
        <small>Fullstack developer<br />Indonesia</small>
      </nav></aside>
      <div ref={list} className="stories">
        {topics.map(([name, text, id, credit], i) => <article key={id} id={id} data-index={i} className={active === i ? "current" : ""}>
          <div className="story">
            <div className="story-copy"><h3>0{i+1}. {name}</h3><p>{text}</p></div>
            <figure>
              <Image src={`/${id}.jpg`} alt={credit} fill sizes="(max-width: 760px) 90vw, 50vw" />
              {id === "knight" && <div className="knight"><Model variant="knight" /></div>}
              <figcaption>{credit}</figcaption>
            </figure>
          </div>
        </article>)}
      </div>
    </section>
  </>;
}
