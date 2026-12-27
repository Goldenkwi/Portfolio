import type { Project } from "../../projects";
import { ProjectImage } from "../Media";
import { Judges } from "./Judges";
import { Poster } from "./Poster";

const screen = "GymFlow’s payment page in Indonesian: a QR code, the amount and the time left to pay";
const pay = { src: "/work/gymflow-pay.webp", width: 1600, height: 1000, alt: screen }, payPhone = { src: "/work/gymflow-pay-phone.webp", width: 780, height: 1688, alt: `${screen}, on a phone` };

/** The name is the bar, and the bar is loaded. */
export function GymFlow(project: Project) {
  return <div className="gf" data-tone="white">
    <Poster {...project} ask="I’ve paid. Let me in?">
      <i className="gf-bar" aria-hidden="true" />
      {["left", "right"].map(side => <div className="gf-plates" data-side={side} key={side} aria-hidden="true"><i /><i /><i /><i /><b /></div>)}
    </Poster>

    <section className="gf-lights" data-tone="ink" aria-labelledby="gf-lights">
      <h2 id="gf-lights">Try to cheat.</h2>
      <p>In powerlifting, two white lights out of three are enough. A payment needs all three.</p>
      <Judges />
      <p className="simulated">Interactive simulation, using the same checks as the backend.</p>
    </section>

    <section className="gf-screens" data-tone="lime" aria-labelledby="gf-screens">
      <div>
        <h2 id="gf-screens">Ten minutes on the clock.</h2>
        <p>Every bill gets its own QR code and ten minutes. The page keeps asking the server, and it only says “paid” after those three checks.</p>
        <p>We’re three students, and this is still in progress. I made the screens and the payment side. What a payment does to your membership is a teammate’s work: pay early, and the new month starts where the old one ends.</p>
      </div>
      <figure className="window gf-wide"><figcaption>gymflow, sample data</figcaption><ProjectImage shot={pay} sizes="(max-width: 860px) 92vw, 60vw" /></figure>
      <figure className="window gf-phone"><figcaption>phone</figcaption><ProjectImage shot={payPhone} sizes="(max-width: 860px) 60vw, 18vw" /></figure>
    </section>
  </div>;
}
