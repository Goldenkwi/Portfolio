import Image from "next/image";
import type { Project } from "../../projects";
import { ProjectImage } from "../Media";
import { Kitchen } from "./Kitchen";
import { Poster } from "./Poster";

const slips = [["Nasi Goreng", "telur mata sapi"], ["Es Teh Manis", "2x"], ["Ayam Geprek", "pedas"]];
const menu = { src: "/work/kantin-fit-menu.webp", width: 960, height: 1200, alt: "The canteen’s menu page: five dishes with their price, stock and an order button. One is sold out and has no button." };
const tools = [["cek_stok", "How many portions are left"], ["status_bayar", "Whether an order is paid"], ["cek_cuaca", "Today’s weather"]];

/** Lunch time: a plate, a rail full of tickets, and a kitchen that may close whenever it likes. */
export function KantinFit(project: Project) {
  return <div className="kf" data-tone="yellow">
    <Poster {...project} ask="Did the kitchen get my order?">
      <Image className="kf-plate" data-lean="12" src="/info/plate.webp" alt="" width={1200} height={1200} sizes="(max-width: 860px) 112vw, 62vw" loading="eager" />
      <div className="kf-rail" aria-hidden="true">{slips.map(([dish, note], i) => <span className="slip" key={dish}><b>{i + 1}</b>{dish}<small>{note}</small></span>)}</div>
    </Poster>

    <section className="kf-try" data-tone="white" aria-labelledby="kf-try">
      <h2 id="kf-try">Close the kitchen. I dare you.</h2>
      <p>When an order is paid, the till leaves a message with RabbitMQ and moves on. The kitchen is its own service and reads those messages when it’s ready. So one of them can be down without the other losing anything.</p>
      <Kitchen />
      <p className="simulated">Interactive simulation, using the same rules as the code.</p>
    </section>

    <section className="kf-ship" data-tone="sky" aria-labelledby="kf-ship">
      <h2 id="kf-ship">Served by itself.</h2>
      <ol>
        <li className="plate" data-reveal><h3>Push</h3><p>I push to main and take my hands off the keyboard.</p></li>
        <li className="plate" data-reveal><h3>Test</h3><p>GitHub Actions runs the tests of the till and of the API. One red test and nothing ships.</p></li>
        <li className="plate" data-reveal><h3>Deploy</h3><p>If they pass, it asks the server to fetch the new version.</p></li>
      </ol>
      <div className="knocks" data-reveal>
        <ul aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <li className="plate" key={i} style={{ "--i": i } as React.CSSProperties}>{i + 1}</li>)}</ul>
        <p>Then it visits the live site, up to nine times, 20 seconds apart. If my page isn’t there after three minutes, the deploy counts as failed.</p>
      </div>
    </section>

    <section className="kf-board" data-tone="board" aria-labelledby="kf-board">
      <h2 id="kf-board">The assistant may look. It may not touch.</h2>
      <dl>{tools.map(([name, reads]) => <div key={name}><dt>{name}</dt><dd>{reads}</dd></div>)}</dl>
      <figure className="window kf-real"><figcaption>kantin fit, sample data</figcaption><ProjectImage shot={menu} sizes="(max-width: 860px) 78vw, 26vw" /></figure>
      <p>There’s an AI assistant at the counter too. These three tools are all it has, and none of them can change an order. After three rounds of looking things up it has to answer.</p>
      <p>The picture is the real menu page. A dish that’s sold out loses its order button.</p>
    </section>
  </div>;
}
