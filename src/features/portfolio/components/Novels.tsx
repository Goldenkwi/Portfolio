import Image from "next/image";
import { ProjectImage } from "./Media";

/**
 * Covers of the English novels, from the publisher's own download button. They belong to other people, so they are shown whole
 * and with a credit next to them. The nearest comes first: every step back in the story is a step away on the water.
 */
const novels = [
  { volume: 23, name: "All four", height: 1429, spine: "#1d5a68", alt: "Volume 23: Rudeus shades his eyes in a green field. Behind him are Sylphie with a baby, Roxy and Eris" },
  { volume: 13, name: "Roxy", height: 1427, spine: "#3a3f55", alt: "Volume 13: Roxy, Sylphie with a newborn, Rudeus and the rest of the family" },
  { volume: 10, name: "Sylphie", height: 1425, spine: "#3d4448", alt: "Volume 10: Rudeus and Sylphie at a market, his arms full of groceries" },
  { volume: 6, name: "Eris", height: 1425, spine: "#4f4a45", alt: "Volume 6: Rudeus and Eris laughing on their way through a town" },
  { volume: 1, name: "Rudeus", height: 1422, spine: "#2c3350", alt: "Volume 1: Rudeus as a boy with Roxy, Sylphie, his parents and Lilia" },
];

/** Each one looks this much smaller than the one before. With equal steps their tops and their feet stay on two straight lines, which reads as depth. */
const step = .755, last = step ** (novels.length - 1);

export function Novels() {
  return <ol className="novels" data-reveal>
    {novels.map(({ volume, name, height, spine, alt }, i) => {
      const scale = step ** i, src = `/about/novel-${volume}.webp`, sizes = `(max-width: 860px) 64vw, ${Math.ceil(27 * scale)}vw`;
      return <li key={volume} className="novel" style={{ "--i": i, "--s": scale.toFixed(4), "--at": ((scale - last) / (1 - last)).toFixed(4), "--spine": spine, zIndex: novels.length - i } as React.CSSProperties}>
        <div className="novel-book"><ProjectImage shot={{ src, alt, width: 1000, height }} sizes={sizes} /></div>
        <Image className="novel-water" src={`/about/novel-${volume}-water.webp`} alt="" width={605} height={311} sizes={sizes} />
        <p className="novel-name">{name}</p>
      </li>;
    })}
  </ol>;
}
