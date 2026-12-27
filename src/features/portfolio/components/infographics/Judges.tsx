"use client";

import { useState } from "react";

/** What the webhook asks, in the order it asks it, and what it answers. Copied from the backend. */
const checks = ["Is it signed?", "Do we know this bill?", "Is it settled?"];
const lifts = [
  { id: "fake", name: "Make up a notification", lights: "x", code: 401, says: "Signature tidak valid.", means: "Anyone can type “paid”. Without Midtrans’ key the signature doesn’t match, and nobody reads the rest." },
  { id: "lost", name: "Pay a bill that isn’t there", lights: "ox", code: 404, says: "Invoice tidak ditemukan.", means: "A real signature for a bill this gym never made. Good form, wrong bar." },
  { id: "early", name: "Scan it, but don’t pay yet", lights: "oox", code: 200, says: "Notifikasi diterima, pembayaran belum lunas.", means: "“Thanks for telling me, that’s not paid yet.” The door stays closed." },
  { id: "paid", name: "Pay for real", lights: "ooo", code: 200, says: "Pembayaran terverifikasi.", means: "Three white lights. One more month, and the money is in the books." },
];
const again = { ...lifts[3], means: "Midtrans sometimes says it twice. The bill is already paid, so you get the same answer and nothing is added." };

export function Judges() {
  const [lift, setLift] = useState<typeof again>(), [paid, setPaid] = useState(0);
  return <div className="judges">
    <ul className="lights" aria-label="The three checks">{checks.map((check, i) => { const light = lift?.lights[i]; return <li key={check} data-light={light === "o" ? "white" : light === "x" ? "red" : undefined}><i key={`${lift?.id}-${paid}`} style={{ "--i": i } as React.CSSProperties} /><span>{check}<span className="sr-only">: {light === "o" ? "yes" : light === "x" ? "no" : "not asked"}</span></span></li>; })}</ul>
    <div className="lifts">{lifts.map(item => <button type="button" key={item.id} aria-pressed={lift?.id === item.id} onClick={() => { if (item.id === "paid") { setLift(paid ? again : item); setPaid(paid + 1); } else setLift(item); }}>{item.id === "paid" && paid ? "Say it again" : item.name}</button>)}</div>
    <div className="verdict" role="status">{lift ? <><p><b>{lift.code}</b> {lift.says}</p><p>{lift.means}</p></> : <p>Your membership ends on 8 January. Pick a way to renew it.</p>}</div>
    <dl><div><dt>Member until</dt><dd>{paid ? "8 Feb 2027" : "8 Jan 2027"}</dd></div><div><dt>Income today</dt><dd>{paid ? "Rp 550.000" : "Rp 0"}</dd></div></dl>
  </div>;
}
