import digits from "./crowd.json";

/** Counted from the cleaned sign-ups. Women first, then men. */
export const teams: [name: string, women: number, men: number, short?: string][] = [
  ["Administration and Finance", 101, 22, "Admin and Finance"], ["Human Resources", 87, 32], ["Public Relations", 41, 17], ["Social Media Officer", 38, 9, "Social Media"], ["Project Officer", 30, 13],
  ["Marketing", 21, 20], ["WordPress Developer", 7, 10, "WordPress"], ["Graphic Designer", 12, 2, "Graphic Design"], ["Video Editor", 1, 0],
];
/** Roughly where they lie on the map. First for a wide screen (hundredths of the drawing), then for a phone (hundredths of its width). */
export const provinces: [name: string, people: number, x: number, y: number, phoneX: number, phoneY: number][] = [
  ["Aceh", 3, 6.8, 21.6, 8, 84], ["North Sumatra", 23, 16, 30, 18, 97], ["Riau", 4, 26, 26, 36, 86], ["Riau Islands", 1, 33, 23.4, 49, 80], ["West Sumatra", 9, 17.4, 37.4, 16, 114], ["Jambi", 1, 27, 32, 43, 97],
  ["Bengkulu", 2, 23, 42.4, 24, 127], ["South Sumatra", 5, 29, 37.6, 42, 111], ["Bangka Belitung", 2, 37.6, 33.4, 58, 101], ["Lampung", 4, 33, 42, 44, 126],
  ["Banten", 55, 15, 54.6, 15, 151], ["Jakarta", 56, 28, 56.6, 43, 157], ["West Java", 101, 43, 54.6, 75, 152], ["Central Java", 68, 58.6, 56, 17, 183], ["Yogyakarta", 12, 68.4, 58.4, 40, 192], ["East Java", 91, 79, 55.4, 64, 183],
  ["Bali", 4, 90.4, 44, 88, 177], ["West Nusa Tenggara", 1, 90.6, 50, 91, 188], ["East Nusa Tenggara", 3, 90.6, 57, 88, 198],
  ["West Kalimantan", 3, 48, 27, 66, 86], ["Central Kalimantan", 1, 56, 31.4, 77, 95], ["South Kalimantan", 2, 61.6, 37, 85, 106], ["East Kalimantan", 2, 64.4, 26.4, 89, 86],
  ["North Sulawesi", 2, 85, 24, 92, 74], ["South Sulawesi", 7, 75.4, 33.4, 72, 115], ["Southeast Sulawesi", 1, 85.4, 36, 90, 121],
];
export const leaders = 303;
export const everyone = digits.length;
const women = teams.reduce((sum, team) => sum + team[1], 0);

export type Label = { name: string; value: number; x: number; y: number; look: "big" | "column" | "row" | "spot" | "small" };
export type Plan = { spots: [x: number, y: number][]; tall: number; plain: boolean; labels: Label[] };

/** Always the same "random" order, so people keep their place between visits. */
const shuffled = (() => {
  const order = Array.from({ length: everyone }, (_, index) => index);
  let seed = 463;
  for (let at = order.length - 1; at > 0; at--) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const other = seed % (at + 1);
    [order[at], order[other]] = [order[other], order[at]];
  }
  return order;
})();

/** People standing around a point, seen a little from above. `room` is half the space one person gets. */
const gather = (count: number, x: number, y: number, room: number) => Array.from({ length: count }, (_, at): [number, number] => {
  const away = room * Math.sqrt(at + .5), turn = at * 2.39996;
  return [x + away * Math.cos(turn), y + away * Math.sin(turn) * .6];
});

/** Where everybody stands for each question. The first `women` pawns are cream, the rest black. */
export function plan(scene: number, width: number, height: number, top: number): Plan {
  const phone = width <= 860, unit = phone ? width / 100 : Math.min(width / 100, height * .016);
  const left = phone ? 0 : (width - unit * 100) / 2, floor = height / unit;
  const px = (x: number) => left + x * unit, py = (y: number) => y * unit;
  const spots: [number, number][] = new Array(everyone);

  if (scene === 1) {
    const [one, two] = phone ? [{ x: 50, y: 108, room: 2.4 }, { x: 62, y: 168, room: 2.5 }] : [{ x: 36, y: floor - 18, room: 1.24 }, { x: 80, y: floor - 14, room: 1.24 }];
    gather(women, px(one.x), py(one.y), one.room * unit).forEach((spot, at) => { spots[at] = spot; });
    gather(everyone - women, px(two.x), py(two.y), two.room * unit).forEach((spot, at) => { spots[women + at] = spot; });
    return { spots, tall: (phone ? 5.4 : 3.5) * unit, plain: false, labels: phone
      ? [{ name: "women", value: women, x: px(6), y: py(54), look: "big" }, { name: "men", value: everyone - women, x: px(6), y: py(160), look: "big" }]
      : [{ name: "women", value: women, x: px(5), y: py(floor - 43), look: "big" }, { name: "men", value: everyone - women, x: px(69), y: py(floor - 41), look: "big" }] };
  }

  if (scene === 2) {
    let woman = 0, man = women;
    const labels: Label[] = teams.map(([name, w, m, short], team) => {
      const across = phone ? 0 : 6;
      for (let at = 0; at < w + m; at++) {
        const spot: [number, number] = phone
          ? [px(6.4 + (at >> 1) * 1.42 + (at % 2) * .3), py(80.6 + team * 13.4 + (at % 2) * 1.7)]
          : [px(5.6 + team * 10.3 + (at % across) * 1.36), py(floor - 10.6 - Math.floor(at / across) * 1.5)];
        if (at < w) spots[woman++] = spot; else spots[man++] = spot;
      }
      return { name: short ?? name, value: w + m, look: phone ? "row" : "column", x: phone ? px(5.2) : px(4.9 + team * 10.3), y: phone ? py(71.4 + team * 13.4) : py(floor - 9.6) };
    });
    return { spots, tall: (phone ? 4.2 : 3) * unit, plain: false, labels };
  }

  if (scene === 3) {
    let at = 0;
    const room = (phone ? 1.62 : .76) * unit, labels: Label[] = [];
    for (const [name, people, x, y, phoneX, phoneY] of provinces) {
      const cx = px(phone ? phoneX : x), cy = py(phone ? 80 + (phoneY - 74) * Math.min(1.1, (floor - 88) / 128) : y * floor / 62.5 - 1);
      for (const spot of gather(people, cx, cy, room)) spots[shuffled[at++]] = spot;
      const reach = room * Math.sqrt(people) * .6, tall = (phone ? 3.8 : 2.4) * unit;
      if (people > 20) labels.push({ name, value: people, x: cx, y: cy - reach - tall, look: "spot" });
      else if (!phone || people > 4) labels.push({ name, value: people, x: cx, y: cy + reach + .3 * unit, look: "small" });
    }
    return { spots, tall: (phone ? 3.8 : 2.4) * unit, plain: true, labels };
  }

  if (scene === 4) {
    const step = (phone ? 3.1 : 1.62) * unit, [x, y] = phone ? [px(44), py(84)] : [px(41), py(floor - 42)];
    let row = 0, column = 0;
    for (let at = 0; at < everyone; at++) {
      if (at === leaders) break;
      spots[shuffled[at]] = [x + (column - row / 2) * step, y + row * step * (phone ? .82 : .92)];
      if (++column > row) { row++; column = 0; }
    }
    gather(everyone - leaders, phone ? px(64) : px(80.6), phone ? py(176) : py(floor - 13), (phone ? 2.1 : 1.24) * unit).forEach((spot, at) => { spots[shuffled[leaders + at]] = spot; });
    return { spots, tall: (phone ? 5 : 3.3) * unit, plain: true, labels: phone
      ? [{ name: "say they can lead", value: leaders, x: px(60), y: py(76), look: "big" }, { name: "are left to follow", value: everyone - leaders, x: px(6), y: py(160), look: "big" }]
      : [{ name: "say they can lead", value: leaders, x: px(5), y: py(floor - 40), look: "big" }, { name: "are left to follow", value: everyone - leaders, x: px(68), y: py(floor - 41), look: "big" }] };
  }

  // The number itself, as wide as it fits. `.ap-still` in the styles stands in the same place until the crowd is awake.
  const x0 = phone ? width * .05 : Math.max(width * .0445, 86), wide = phone ? width * .9 : Math.min(width * .905, (height - top) * 1.52, width - x0 - 62), tall = wide * .0388;
  const y0 = top + tall * (phone ? 5.4 : 1.5);
  digits.forEach(([x, y], at) => { spots[shuffled[at]] = [x0 + x / 100 * wide, y0 + y / 100 * wide]; });
  return { spots, tall, plain: false, labels: [] };
}
