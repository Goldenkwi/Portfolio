import Image from "next/image";
import type { Project } from "../../projects";
import { Poster } from "./Poster";

const tools = ["notes_search", "notes_status", "notes_reindex", "memory_add", "memory_search", "memory_get", "memory_events", "memory_confirm", "memory_reject", "memory_archive", "memory_supersede", "memory_status", "handoff_capture"];

function Magnet() {
  return <Image className="magnet" src="/info/magnet.webp" alt="" width={1300} height={1225} sizes="(max-width: 860px) 70vw, 40vw" loading="eager" />;
}

/** The cutting mat is my own machine. Every search happens on it, and only one card ever leaves. */
export function NotesRag(project: Project) {
  return <div className="nr">
    <div className="nr-mat" data-tone="board">
      <Poster {...project} title={<>Notes <span className="nr-pulled"><b data-lean="-7">R</b><b data-lean="-13">A</b><b data-lean="-20">G</b></span></>} ask="Where did I write that?">
        <div className="nr-things" aria-hidden="true">
          <p className="card" data-lean="-10">git stash pop<br />(before you panic)</p>
          <p className="sticky" data-lean="-17">port 3000 is taken. again.</p>
          <p className="page" data-lean="-12">why does this work??</p>
          <div data-lean="16"><Magnet /></div>
        </div>
      </Poster>

      <section className="nr-flow" aria-labelledby="nr-flow">
        <h2 id="nr-flow" data-reveal>One question, two searches.</h2>
        <p className="nr-intro" data-reveal>My Markdown notes are split by heading. Then a question goes looking in two ways.</p>
        <p className="nr-ask" data-reveal>“What did I decide about the login?”
          <svg viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true"><path d="M46 28C120 4 330 2 376 38C410 72 330 122 196 123C70 124 2 98 12 62C18 38 70 16 168 12" /></svg>
        </p>
        <svg className="nr-arrows" viewBox="0 0 100 24" aria-hidden="true"><path d="M61 4C55 4.6 48 7 44.6 13.4M44.4 10.6L44.2 14L47.2 12.6M86 5C88.6 5.4 90 6.4 90.4 8.6M88.4 7.6L90.6 9.6L92 7" /></svg>
        <ol>
          <li className="nr-word">
            <p className="card" data-reveal>Keep the <mark>login</mark><br />token in an HttpOnly<br />cookie, away from scripts.</p>
            <Image className="marker" src="/info/marker.webp" alt="" width={900} height={440} sizes="(max-width: 860px) 60vw, 27vw" />
            <div className="step" data-reveal><h3>By word</h3><p>SQLite finds the notes that use exactly these words.</p></div>
          </li>
          <li className="nr-mean">
            <p className="sticky" data-reveal>people stay signed in for a week</p>
            <p className="page" data-reveal>the browser keeps the key, JavaScript never sees it</p>
            <Magnet />
            <div className="step" data-reveal><h3>By meaning</h3><p>LanceDB finds the ones that say the same thing in other words.</p></div>
          </li>
          <li className="nr-merge">
            <div aria-hidden="true" data-reveal><p className="sticky"><b>3</b></p><p className="page"><b>2</b></p><p className="card"><b>1</b>Keep the <mark>login</mark><br />token in an HttpOnly<br />cookie, away from scripts.</p></div>
            <div className="step" data-reveal><h3>Merge</h3><p>Both lists become one, and a small model puts the best passages on top.</p></div>
          </li>
          <li className="nr-hand">
            <p className="nr-edge">my machine ends here <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 5C24 3 31 14 29 34M21 27L29 35L36 25" /></svg></p>
            <p className="card" aria-hidden="true" data-reveal>Keep the login token in<br />an HttpOnly cookie.<br />key = <s>sk-0000-0000</s></p>
            <p className="nr-says" aria-hidden="true">In an HttpOnly cookie. You wrote it down!</p>
            <Image className="mac" src="/mac-cover.webp" alt="" width={545} height={639} sizes="(max-width: 860px) 60vw, 26vw" />
            <div className="step" data-reveal><h3>Hand over</h3><p>Only the best passages go to the assistant. Keys and tokens are blacked out twice: going in, and again coming out.</p></div>
          </li>
        </ol>
      </section>
    </div>
    <div className="nr-tools" data-tone="white">
      <h3>The 13 tools it can call</h3>
      <ul>{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
    </div>
  </div>;
}
