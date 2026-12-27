/** Four patterns, drawn for this page. Each is one square that doesn't fit its neighbour, like most pictures people upload. */
type Motif = { id: string; name: string; ground: string; art: string };

const leaf = (x: number, y: number, turn: number, long: number, wide: number, fill: string) => `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0C${wide} ${-long * .25} ${wide} ${-long * .75} 0 ${-long}C${-wide} ${-long * .75} ${-wide} ${-long * .25} 0 0Z" fill="${fill}"/>`;
const kawung = (x: number, y: number, size: number) => [45, 135, 225, 315].map(turn => leaf(x, y, turn, size, size * .46, "#fff1da") + `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 ${-size * .2}V${-size * .78}" stroke="#2b1fd1" stroke-width="${size * .07}" stroke-linecap="round"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${size * .13}" fill="#ffcf33"/>`;
const petals = (x: number, y: number, size: number, fill: string, heart: string) => `<path transform="translate(${x} ${y}) scale(${size / 50})" d="M-6-46C16-58 40-44 42-22C58-10 54 20 36 30C28 50-2 54-16 42C-40 46-56 22-48 4C-58-18-36-46-6-46Z" fill="${fill}"/><path transform="translate(${x + size * .04} ${y - size * .04}) scale(${size / 50})" d="M-10-17C2-22 18-16 18-2C22 12 6 20-6 16C-20 14-24-10-10-17Z" fill="${heart}"/>`;
const smile = ["..xxxxxx..", ".x......x.", "x..x..x..x", "x..x..x..x", "x........x", "x.x....x.x", "x..xxxx..x", ".x......x.", "..xxxxxx.."];
const pixels = (x: number, y: number, unit: number, fill: string) => smile.flatMap((row, down) => [...row].map((dot, along) => dot === "x" ? `<path d="M${x + along * unit} ${y + down * unit}h${unit + .2}v${unit + .2}h${-unit - .2}z" fill="${fill}"/>` : "")).join("");

export const motifs: Motif[] = [
  { id: "petals", name: "Petals", ground: "#fff1da", art: `<path d="M30 60C36 84 20 92 26 112M84 -6C78 20 92 34 82 60" stroke="#111214" stroke-width="4" fill="none"/>${petals(36, 38, 34, "#ff4a2e", "#111214")}${petals(88, 84, 25, "#2b1fd1", "#ffcf33")}<circle cx="82" cy="18" r="6" fill="#ffcf33"/><circle cx="8" cy="88" r="7" fill="#ff4a2e"/>` },
  { id: "kawung", name: "Kawung", ground: "#2b1fd1", art: `${kawung(34, 40, 38)}${kawung(96, 92, 38)}<circle cx="88" cy="22" r="5" fill="#ff4a2e"/><circle cx="24" cy="94" r="5" fill="#ff4a2e"/>` },
  { id: "waves", name: "Waves", ground: "#9ccbff", art: `${[-34, 6, 46, 86].map((y, i) => `<path d="M-6 ${y}C22 ${y - 26} 38 ${y + 44} 66 ${y + 20}S96 ${y + 4} 108 ${y + 30}" fill="none" stroke="${["#111214", "#fff1da", "#ff4a2e", "#111214"][i]}" stroke-width="${[13, 9, 15, 13][i]}"/>`).join("")}<circle cx="80" cy="12" r="8" fill="#ffcf33"/>` },
  { id: "pixels", name: "Pixels", ground: "#111214", art: `${pixels(6, 10, 5.4, "#d6ff3d")}${pixels(62, 62, 3.6, "#fff1da")}<path d="M78 16h10v10h-10zM14 78h8v8h-8zM34 86h8v8h-8zM92 40h8v8h-8z" fill="#ff4a2e"/>` },
];

const picture = (ground: string, body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="800" height="800"><path d="M0 0H200V200H0z" fill="${ground}"/>${body}</svg>`)}")`;
/** The square as it came in, laid side by side. */
export const plain = ({ ground, art }: Motif) => picture(ground, [0, 100].flatMap(y => [0, 100].map(x => `<svg x="${x}" y="${y}" width="100" height="100" viewBox="0 0 100 100">${art}</svg>`)).join(""));
/** Every other one mirrored, so each edge meets itself and the seams are gone. They overlap by a hair, or the browser leaves a thin line between them. */
export const mirrored = ({ ground, art }: Motif) => picture(ground, ["", "translate(200 0) scale(-1 1)", "translate(0 200) scale(1 -1)", "translate(200 200) scale(-1 -1)"].map(turn => `<g transform="${turn}"><svg x="-.3" y="-.3" width="100.6" height="100.6" viewBox="0 0 100 100">${art}</svg></g>`).join(""));
