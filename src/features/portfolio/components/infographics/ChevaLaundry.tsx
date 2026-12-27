import Image from "next/image";
import type { Project } from "../../projects";
import { ClothesLine } from "./ClothesLine";
import { Poster } from "./Poster";

/** Every letter hangs on the line by its own peg. `sag` is how low the line is where each letter hangs. */
const hang = (word: string, sag: number[]) => [...word].map((letter, at) => <b key={at} data-low={"evaunry".includes(letter) || undefined} style={{ "--at": at, "--sag": sag[at] } as React.CSSProperties}>{letter}</b>);

const lines = [["Documented endpoints", "58"], ["Logins: staff, customers", "2"], ["Questions/hour, at most", "10"], ["Account needed to track", "0"], ["Command to run it all", "1"]];

/** A washing day: the name hangs outside, the order moves along the line, and the receipt has the numbers. */
export function ChevaLaundry(project: Project) {
  return <div className="cl" data-tone="sky">
    <Poster {...project} title={<><span className="cl-word">{hang("Cheva", [6.5, 7.4, 7.9, 8, 8])}</span> <span className="cl-word">{hang("Laundry", [26.2, 27, 27.5, 27.7, 27.5, 27.1, 26.5])}</span></>} ask="Is my shirt dry yet?">
      <div className="cl-sky" aria-hidden="true">
        <Image className="cl-clouds" src="/about/clouds.webp" alt="" width={2048} height={683} sizes="130vw" loading="eager" />
        <svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M-2 5.4Q50 11.6 102 3.4M-2 25Q36 30.6 74 24.6" /></svg>
      </div>
      <div className="washer" data-lean="9">
        <Image className="drum" src="/info/drum.webp" alt="" width={760} height={760} sizes="(max-width: 860px) 40vw, 22vw" loading="eager" />
        <Image src="/info/washer.webp" alt="" width={1000} height={1367} sizes="(max-width: 860px) 70vw, 38vw" loading="eager" />
      </div>
    </Poster>

    <section className="cl-flow" aria-labelledby="cl-flow">
      <ClothesLine />
      <ul className="cl-notes">
        <li className="step" data-reveal><h3>Ask</h3><p>Every order has its own random link, so a customer can check on it without an account.</p></li>
        <li className="step" data-reveal><h3>Move</h3><p>Staff move an order to the next stop, never past it. The customer gets a message each time.</p></li>
        <li className="step" data-reveal><h3>Pay</h3><p>Payments are recorded against the order, and the shop’s expenses right beside them.</p></li>
      </ul>
    </section>

    <section className="cl-paid" data-tone="white" aria-labelledby="cl-paid">
      <div data-reveal>
        <h2 id="cl-paid">It all ends up on the receipt.</h2>
        <p>The dashboard adds up orders and expenses into daily and monthly income. 58 endpoints are documented, and you can try them right in the browser.</p>
      </div>
      <div className="receipt" data-reveal>
        <div>
          <p>Cheva Laundry API</p>
          <dl>{lines.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <p>$ docker compose up --build</p>
          <i aria-hidden="true" />
        </div>
      </div>
    </section>
  </div>;
}
