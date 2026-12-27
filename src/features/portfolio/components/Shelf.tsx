import Image from "next/image";
import { Tabs } from "@/src/components/uilib/tabs/tabs";

function Note({ file, children }: { file: string; children: React.ReactNode }) {
  return <div className="window">
    <p className="window-bar">{file}.txt</p>
    <div className="shelf-note">{children}</div>
  </div>;
}

export function Shelf({ songs }: { songs: string[][] }) {
  const sizes = "(max-width: 860px) 21vw, 12vw";
  return <Tabs className="shelf" label="Outside the code" variant="underline" defaultValue="art" tabs={[
    {
      id: "art",
      label: <><Image className="shelf-sketch" src="/about/pencil-hair.webp" alt="" width={900} height={917} sizes={sizes} />Art</>,
      content: <Note file="sketchbook">
        <h3>Pencil first</h3>
        <p>The flat colours were added for this site. Everything under them is the pencil sketch, the way I drew it.</p>
        <a href="#draw">See my drawings ↓</a>
      </Note>,
    },
    {
      id: "books",
      label: <><Image className="shelf-books" src="/about/pile.webp" alt="" width={906} height={721} sizes={sizes} />Books</>,
      content: <Note file="reading">
        <Image className="shelf-cover" src="/about/novel-23.webp" alt="Mushoku Tensei, volume 23" width={1000} height={1429} sizes="(max-width: 860px) 23vw, 9vw" />
        <h3>Second chances</h3>
        <p>In <cite>Mushoku Tensei</cite>, Rudeus gets another life. What stays with me is how much of it he spends learning to show up for his family.</p>
        <a href="#kafka">Why I read Kafka ↑</a>
        <small>By Rifujin na Magonote. Cover art by Shirotaka, via <a href="https://sevenseasentertainment.com/series/mushoku-tensei-jobless-reincarnation-light-novel/">Seven Seas</a>.</small>
      </Note>,
    },
    {
      id: "games",
      label: <><Image className="shelf-photo" src="/about/praise-the-sun.webp" alt="" width={960} height={960} sizes={sizes} />Games</>,
      content: <Note file="savefile">
        <h3>One more try</h3>
        <p>Dark Souls, Elden Ring and Hollow Knight, the three I keep going back to.</p>
        <a href="#games">Why Solaire stuck with me ↑</a>
      </Note>,
    },
    {
      id: "music",
      label: <><span className="shelf-record" aria-hidden="true" />Music</>,
      content: <Note file="playlist">
        <h3>On repeat</h3>
        <ol>{songs.map(([artist, title]) => <li key={title}><b>{title}</b> · {artist}</li>)}</ol>
      </Note>,
    },
  ]} />;
}
