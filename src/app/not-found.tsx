import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lost">
      <div>
        <h1>Off the map</h1>
        <p>Baud looked everywhere. There’s no page at this address.</p>
        <Link href="/" className="button">Back home</Link>
      </div>
      <Image src="/party/baud.webp" alt="Baud, a mage with an old computer for a head" width={891} height={1400} sizes="(max-width: 760px) 60vw, 40vw" preload />
    </main>
  );
}
