import Image from "next/image";
import type { Project } from "../../projects";
import { Poster } from "./Poster";

/** The model's own label names, in the order it numbers them. */
const categories = ["Infrastruktur", "Kebersihan", "Keamanan", "Kesehatan", "Transportasi", "Pendidikan", "IT & Jaringan", "Keuangan", "Pelayanan Publik", "Lingkungan", "Sosial", "Lain-lain"];
const urgency = [["Darurat", "emergency"], ["Tinggi", "high"], ["Sedang", "medium, 81% sure"], ["Rendah", "low"]];
const history = [["Menunggu", "waiting"], ["Terverifikasi", "checked"], ["Ditindaklanjuti", "being handled"]];

/** What somebody would scribble next to their report. */
function Doodle({ fixed = false }: { fixed?: boolean }) {
  return <svg viewBox="0 0 120 110" aria-hidden="true">
    <path d="M80 105C79 82 82 52 80 22M80 25C72 11 57 9 45 14M48 11C39 9 28 14 26 21C35 23 45 20 49 15ZM56 105C68 102 90 107 106 104" />
    {fixed
      ? <path className="lit" d="M20 30L10 43M29 30L24 50M39 28L41 46M18 23L5 32" />
      : <path className="broken" d="M72 14C70 38 54 44 52 66C51 78 45 82 41 77M35 70L29 65M33 78L25 79M37 85L32 91M12 34L22 46M22 34L12 46" />}
  </svg>;
}

/** One street light, from the first report until it works again. Everything hangs on its pole. */
export function LaporKu(project: Project) {
  return <div className="lk" data-tone="night">
    <div className="lk-lamp" aria-hidden="true">
      <Image src="/info/lamp.webp" alt="" width={823} height={2000} sizes="(max-width: 860px) 84vw, 62vh" loading="eager" />
      <i className="lk-light" /><i className="moth" /><i className="moth" />
    </div>
    <i className="lk-pole" aria-hidden="true" />
    <Poster {...project} ask={<>Who fixes<br />this light?</>} />

    <section className="lk-flow" aria-labelledby="lk-flow">
      <h2 id="lk-flow" data-reveal>One broken light, start to finish.</h2>
      <p className="lk-source" data-reveal>an example from the backend’s own docs</p>
      <ol>
        <li className="lk-report">
          <blockquote className="page" lang="id">Lampu jalan mati dan kabel menjuntai di dekat sekolah.<Doodle /></blockquote>
          <div className="step" data-reveal><h3>Report</h3><p>Anyone can write what happened, in plain Indonesian. This one says the street light is out and cables hang near the school.</p></div>
        </li>
        <li className="lk-suggest" data-reveal>
          <div className="tape"><p lang="id">Infrastruktur</p></div>
          <Image className="maker" src="/info/maker.webp" alt="" width={1300} height={853} sizes="(max-width: 860px) 110vw, 54vw" />
          <p className="sure">infrastructure, 93% sure</p>
          <div className="step" data-reveal><h3>Suggest</h3><p>Two IndoBERT models label the report in about 0.4 seconds. If they need longer than three, it moves on without them.</p></div>
          <ul className="labels" lang="id" aria-label="The 12 categories">{categories.map(label => <li key={label}>{label}</li>)}</ul>
          <ul className="signal" aria-label="The 4 levels of urgency">{urgency.map(([level, meaning]) => <li key={level}><span lang="id">{level}</span> <small>{meaning}</small></li>)}</ul>
        </li>
        <li className="lk-check" data-reveal>
          <div className="page" aria-hidden="true" lang="id">Lampu jalan mati dan kabel menjuntai di dekat sekolah.<b>Infrastruktur</b><b>Sedang</b></div>
          <div className="lk-stamp">
            <p lang="id">Terverifikasi</p>
            <Image src="/info/stamp.webp" alt="" width={737} height={900} sizes="(max-width: 860px) 46vw, 24vw" />
          </div>
          <div className="step" data-reveal><h3>Check</h3><p>An officer reads the report next to both labels, then agrees or changes them. The model never has the last word.</p></div>
        </li>
        <li className="lk-follow">
          <blockquote className="page" lang="id">Lampu PJU sudah diganti dan kabel telah diamankan.<Doodle fixed /></blockquote>
          <div className="step" data-reveal><h3>Follow</h3><p>The agency writes back: light replaced, cable secured. Every change lands in a history the reporter can read.</p></div>
          <ol className="lk-history" aria-label="Status history">{history.map(([status, meaning]) => <li key={status}><span lang="id">{status}</span> <small>{meaning}</small></li>)}</ol>
        </li>
      </ol>
      <dl className="lk-plates"><div><dt>automated tests</dt><dd>130</dd></div><div><dt>roles, each with its own permissions</dt><dd>4</dd></div></dl>
    </section>
  </div>;
}
