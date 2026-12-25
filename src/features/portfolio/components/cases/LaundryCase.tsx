"use client";

import { useState } from "react";

/** Which status may follow which, copied from the backend's constants.js. */
const next: Record<string, string[]> = {
  PENDING: ["WASHING", "CANCELLED"], WASHING: ["DRYING", "CANCELLED"], DRYING: ["IRONING", "CANCELLED"], IRONING: ["READY", "CANCELLED"],
  READY: ["DELIVERED", "CANCELLED"], DELIVERED: ["COMPLETED"], COMPLETED: [], CANCELLED: [],
};

/** One order, and the rules it can't break. */
export function LaundryCase() {
  const [log, setLog] = useState<{ ok: boolean; status: string; from: string }[]>([]);
  const now = log.findLast(line => line.ok)?.status ?? "PENDING";
  const refused = log.filter(line => !line.ok).length;
  return <>
    <section className="skip" data-tone="white" aria-labelledby="skip">
      <div>
        <h2 id="skip">Try to skip a step.</h2>
        <p>You work at the counter and it’s busy. This order is {now.toLowerCase()}. Send it anywhere you like.</p>
        <div className="skip-to">{Object.keys(next).map(status => <button type="button" key={status} aria-pressed={status === now} onClick={() => setLog([...log, { ok: next[now].includes(status), status, from: now }])}>{status}</button>)}</div>
        <p>{refused > 2 ? "It won’t budge. That’s the point: a shirt can’t be ready before it was washed, whoever is pressing the buttons." : "An order moves to the next stop or gets cancelled. Once it’s delivered, even cancelling is over."}</p>
      </div>
      <div className="skip-log" role="log" aria-label="Simulated answers">
        <p>PATCH /orders/:id/status</p>
        <ol>
          <li>201 PENDING</li>
          {log.map(({ ok, status, from }, i) => <li key={i} data-no={!ok || undefined}>{ok ? `200 ${status}` : `400 Cannot move status from ${from} to ${status}`}</li>)}
        </ol>
        {log.length > 0 && <button type="button" onClick={() => setLog([])}>New order</button>}
      </div>
      <p className="simulated">Interactive simulation, using the same rules as the backend.</p>
    </section>
    <section className="team" data-tone="sky" aria-labelledby="team">
      <h2 id="team">The frontend team shouldn’t have to wait for me.</h2>
      <div>
        <p>This was a team project, and other people built the screens on top of my API. So it explains itself: every endpoint is documented and can be tried in the browser, and one Docker command starts the server, the database and sample data.</p>
        <p>Customers don’t have to wait for anybody either. Each order has a random link they can follow without an account. If they do sign in, their token is a different kind from the staff’s, and it only opens orders that are theirs.</p>
      </div>
    </section>
  </>;
}
