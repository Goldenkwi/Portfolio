import Link from "next/link";
import Image from "next/image";
import { Accordion } from "@/src/components/uilib/accordion/accordion";
import { Interests } from "@/src/features/portfolio/components/Interests";
import { Work } from "@/src/features/portfolio/components/Work";
import { Chapter } from "@/src/features/portfolio/components/Editorial";
import { HomeMotion } from "@/src/features/portfolio/components/HomeMotion";
import { SignOff } from "@/src/features/portfolio/components/PublicShell";
import { publishedContent } from "@/src/features/content/store";

const questions = [
  { id: "work", title: "What do you build?", content: "Fullstack web apps, from the first click to the database query." },
  { id: "playground", title: "What’s in the Playground?", content: "Try Google or GitHub sign-in, a sandbox checkout, or a 3D viewer." },
  { id: "payment", title: "Does checkout use real money?", content: "No. It runs in Midtrans Sandbox. History stays in your browser session." },
  { id: "reach", title: "Where can I find you?", content: <>I’m <a className="underline" href="https://github.com/Goldenkwi">@Goldenkwi on GitHub</a>.</> },
];

export default async function HomePage() {
  const projects = await publishedContent("projects", 3);
  const items = projects.length ? projects.map(p => ({ name:p.name, image:p.image, field:p.techStack.join(" / "), href:`/projects/${p.slug}`, project:true })) : [
    { name:"Playground", field:"Interactive demos", image:"/arcade.jpg", href:"/playground" },
    { name:"Journey", field:"Experience", image:"/workbench.jpg", href:"/journey" },
    { name:"GitHub", field:"Source code", image:"/board.jpg", href:"https://github.com/Goldenkwi" },
  ];
  return (
    <HomeMotion>
      <Chapter id="intro" label="Introduction">
        <div className="cover">
          <h1>Ammar Zayyad</h1>
          <div className="machine">
            <div className="orbit" />
            <Image src="/mac.png" alt="" width={533} height={625} unoptimized priority />
            <div className="screen" aria-hidden="true"><i /><i /><b /></div>
            <span className="spark" aria-hidden="true">✦</span>
            <span className="spark small" aria-hidden="true">✦</span>
            <div className="scribble">Fullstack<br />developer
              <svg viewBox="0 0 135 60" aria-hidden="true"><path d="M2 4Q41 67 129 25M102 21L131 24 111 46" /></svg>
            </div>
            <Link className="stamp" href="/playground">Try the<br />Playground ↗</Link>
          </div>
        </div>
        <div className="cover-base"><span>Indonesia</span><a href="#work">Scroll down ↓</a><a href="https://github.com/Goldenkwi">GitHub ↗</a></div>
      </Chapter>
      <Chapter id="work" label="Selected work">
        <Work items={items} />
      </Chapter>
      <Interests />
      <Chapter id="questions" label="Q&A">
        <div className="answers reveal">
          <h2>Questions<span>?</span></h2>
          <Accordion className="question-list" items={questions} collapsible />
        </div>
      </Chapter>
      <SignOff />
    </HomeMotion>
  );
}
