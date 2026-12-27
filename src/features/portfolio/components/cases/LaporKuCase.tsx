"use client";

import { useId, useState } from "react";
import { ProjectImage } from "../Media";

/** How long the backend waits, and how sure the model has to be before it may fill in a category. Both come from config/services.php. */
const patience = 3, sureEnough = 85;

const reports = [
  { name: "Street light", text: "Lampu jalan mati dan kabel menjuntai di dekat sekolah.", means: "Street light out, cables hanging near the school.", sure: 93, category: "Infrastruktur", urgency: "Sedang (medium), 81% sure" },
  { name: "Burst gas pipe", text: "Pecahnya pipa gas utama, bau menyengat, warga keracunan.", means: "Main gas pipe burst, sharp smell, people poisoned.", sure: 68, urgency: "Darurat (emergency), 99.8% sure" },
];

const tests = [
  ["test_report_is_still_saved_when_ai_service_is_down", "The service answers with an error. The report is saved anyway."],
  ["test_report_is_still_saved_when_ai_connection_fails", "Nobody answers at all. The report is saved anyway."],
  ["test_low_confidence_leaves_category_empty", "The model isn’t sure. Its guess is kept, the category stays empty."],
  ["test_admin_correction_is_stored_separately_from_ai_prediction", "An officer disagrees. Both answers are kept, so I can count how often that happens."],
];

/** The app itself, with the reports from the backend's own ReportsSeeder. The officer's page is too wide for a phone, so a phone gets the narrow one. */
const officer = "The officer’s page in LaporKu: a report about a broken street light, the model’s guess (Infrastruktur, 91% sure), the history, and a form to confirm or turn it down";
const screens = {
  officer: { src: "/work/laporku-officer.webp", width: 1600, height: 1000, alt: officer },
  officerPhone: { src: "/work/laporku-officer-phone.webp", width: 780, height: 1688, alt: officer },
  report: { src: "/work/laporku-report-phone.webp", width: 780, height: 1688, alt: "The form in LaporKu on a phone. The category field says: let the AI help decide" },
};

/** What the backend writes down for one report, depending on how fast and how sure the model is. */
export function LaporKuCase() {
  const [at, setAt] = useState(0);
  const [seconds, setSeconds] = useState(.4);
  const slider = useId(), report = reports[at], late = seconds > patience, sure = report.sure >= sureEnough;
  const rows = [
    ["Saved", "Yes, as “pending”"],
    ["The model’s guess", late ? "None" : report.category ? `${report.category}, ${report.sure}% sure` : `Only ${report.sure}% sure`],
    ["Category", late || !sure ? "Empty, an officer picks one" : "Filled in, an officer confirms"],
    ...(report.urgency && !late ? [["Urgency", report.urgency]] : []),
  ];
  return <>
    <section className="wait" data-tone="white" aria-labelledby="wait">
      <div className="wait-words">
        <h2 id="wait">What happens when the model takes too long?</h2>
        <p className="wait-answer">I gave it three seconds.</p>
        <p>It usually needs about 0.4. But a citizen reporting a loose cable shouldn’t have to care whether my AI service is awake. Try to make it late.</p>
      </div>
      <div className="wait-try">
        <fieldset><legend>Send a report</legend>{reports.map(({ name }, i) => <label key={name}><input type="radio" name="report" checked={i === at} onChange={() => setAt(i)} />{name}</label>)}</fieldset>
        <blockquote><p lang="id">{report.text}</p><footer>{report.means}</footer></blockquote>
        <label className="wait-time" htmlFor={slider}>The model answers after <output htmlFor={slider}>{seconds.toFixed(1)} s</output></label>
        <div className="wait-bar" data-late={late || undefined}>
          <input id={slider} type="range" min=".2" max="5" step=".1" value={seconds} onChange={event => setSeconds(Number(event.target.value))} style={{ "--at": (seconds - .2) / 4.8 } as React.CSSProperties} />
          <i aria-hidden="true">3 s, no more waiting</i>
        </div>
        <dl aria-live="polite">{rows.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
        <p className="wait-log"><span>First line of its history</span><q lang="id">{late ? "Laporan diterima. Modul AI sedang tidak tersedia, menunggu verifikasi manual." : sure ? "Rekomendasi AI sangat yakin, kategori sudah terisi otomatis dan menunggu konfirmasi admin." : "Menunggu verifikasi manual."}</q></p>
        <p className="simulated">Interactive simulation. The limits and the sentences are the backend’s own, the two predictions are fixed examples.</p>
      </div>
      <div className="wait-proof">
        <h3>Four tests that watch over this</h3>
        <ul>{tests.map(([name, text]) => <li key={name}><code>{name.split("_").map((word, i) => <span key={i}>{i > 0 && "_"}<wbr />{word}</span>)}</code>{text}</li>)}</ul>
        <p><a href="https://github.com/Goldenkwi/WebInAction-Backend-Laravel/tree/main/tests/Feature/Api">Read them on GitHub</a></p>
      </div>
    </section>
    <section className="screens" data-tone="night" aria-labelledby="screens">
      <div className="screens-words">
        <h2 id="screens">An officer has the last word.</h2>
        <p>The model’s guess sits next to the report, with how sure it is. The officer keeps it, changes it or turns the report down, and has to write why.</p>
      </div>
      <div className="screens-app">
        <figure className="window screens-wide"><figcaption>officer</figcaption><ProjectImage shot={screens.officer} sizes="66vw" /></figure>
        <figure className="window screens-narrow"><figcaption>officer</figcaption><ProjectImage shot={screens.officerPhone} sizes="56vw" /></figure>
        <figure className="window screens-phone"><figcaption>citizen</figcaption><ProjectImage shot={screens.report} sizes="(max-width: 860px) 56vw, 19vw" /></figure>
      </div>
      <p className="simulated">The real app, whose header still says Aduan Publik. It runs on sample reports from its repository, so the numbers differ from the example above. A teammate and I built these screens. Press one to read it.</p>
    </section>
    <section className="older" data-tone="sky" aria-labelledby="older">
      <h2 id="older">The model is older than the app.</h2>
      <div>
        <p>Before LaporKu I was on a team of three that sorted complaints for government agencies. I wrote the AI service there: two IndoBERT models, one for the category and one for the urgency.</p>
        <p>Then I stored the model’s numbers in 8 bits instead of 32. It got faster, and it gave the same answers on all 100 reports I compared.</p>
        <p>LaporKu has two models of its own. Together they need about 0.4 seconds.</p>
      </div>
      <dl>{[["Before", 760], ["After", 600]].map(([label, ms]) => <div key={label}><dt>{label}</dt><dd style={{ "--ms": ms } as React.CSSProperties} data-reveal>{ms} ms</dd></div>)}</dl>
    </section>
    <section className="doubt" data-tone="yellow" aria-labelledby="doubt">
      <h2 id="doubt">It scored 99.9%, and I don’t quite believe it.</h2>
      <div>
        <p><strong>2,397 of 2,400</strong> test reports got the right category. But those tests came from the same templates as the training data, and 65% of that data was agency job descriptions, not complaints.</p>
        <p><strong>68% sure</strong> is all it was about the burst gas pipe, a report in the messy way people really write. That’s below the 85% it needs, so it went to a person. What I need next is 50 to 100 real reports, labelled by hand.</p>
      </div>
      <ul>
        <li><b>Labels match by number.</b> The model and the database share a fixed number for each category, never a name. One command checks that they still agree.</li>
        <li><b>Tokens stay out of JavaScript.</b> The login token sits in an HttpOnly cookie and travels through Next.js route handlers.</li>
      </ul>
    </section>
  </>;
}
