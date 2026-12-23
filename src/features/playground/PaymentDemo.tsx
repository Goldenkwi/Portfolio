"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { maxAmount, minAmount, validAmount } from "./amount";

type Entry = { id: string; amount: number; status: "Success" | "Pending" | "Failed" | "Closed" };
type Snap = { pay: (token: string, callbacks: Record<"onSuccess" | "onPending" | "onError" | "onClose", () => void>) => void };
const sandboxScript = "https://app.sandbox.midtrans.com/snap/snap.js";
const historyKey = "marcoding-sandbox-history";
const historyChange = "marcoding-sandbox-change";
const listeners = (notify: () => void) => {
  window.addEventListener(historyChange, notify);
  return () => window.removeEventListener(historyChange, notify);
};
let memoryHistory = "[]";

function readHistory() {
  try {
    return sessionStorage.getItem(historyKey) ?? "[]";
  } catch {
    return memoryHistory;
  }
}

function historyEntries(raw: string): Entry[] {
  try {
    const entries = JSON.parse(raw);
    return Array.isArray(entries) ? entries : [];
  } catch {
    return [];
  }
}

function record(entry: Entry) {
  const previous = historyEntries(readHistory()).filter(item => item.id !== entry.id);
  memoryHistory = JSON.stringify([entry, ...previous]);
  try { sessionStorage.setItem(historyKey, memoryHistory); } catch { /* Keep history in memory when storage is disabled. */ }
  window.dispatchEvent(new Event(historyChange));
}

let loadingSnap: Promise<Snap> | undefined;

function loadSnap(clientKey: string) {
  const readSnap = () => (window as Window & { snap?: Snap }).snap;
  const existing = readSnap();
  if (existing) return Promise.resolve(existing);
  return loadingSnap ??= new Promise<Snap>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      clearTimeout(timeout);
      script.remove();
      reject(new Error("Could not load the Sandbox checkout."));
    };
    const timeout = window.setTimeout(fail, 8000);
    script.src = sandboxScript;
    script.dataset.clientKey = clientKey;
    script.onload = () => {
      clearTimeout(timeout);
      const snap = readSnap();
      if (snap) resolve(snap);
      else fail();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  }).catch(error => {
    loadingSnap = undefined;
    throw error;
  });
}

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export function PaymentDemo() {
  const history = historyEntries(useSyncExternalStore(listeners, readHistory, () => "[]"));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const raw = String(new FormData(event.currentTarget).get("amount"));
    const amount = Number(raw);
    if (!/^\d+$/.test(raw) || !validAmount(amount)) {
      setMessage("Enter a whole amount from Rp 10.000 to Rp 10.000.000.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    const settle = () => { inFlight.current = false; setBusy(false); };
    try {
      const response = await fetch("/api/playground/payment", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Checkout could not be started.");
      const snap = await loadSnap(result.clientKey);
      const finish = (status: Entry["status"]) => {
        record({ id: result.id, amount, status });
        settle();
      };
      snap.pay(result.token, {
        onSuccess: () => finish("Success"),
        onPending: () => finish("Pending"),
        onError: () => { finish("Failed"); setMessage("Snap reported an error during checkout."); },
        onClose: () => finish("Closed"),
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Checkout could not be started.");
      settle();
    }
  }

  return (
    <section className="demo-panel">
      <p className="eyebrow">03 / PAYMENTS</p>
      <h2>Midtrans Sandbox</h2>
      <p>Try Snap checkout with test money only.</p>
      <form className="demo-form" onSubmit={submit}>
        <label className="field">
          Amount (IDR)
          <input name="amount" type="number" min={minAmount} max={maxAmount} step="1" inputMode="numeric" defaultValue={minAmount} required aria-describedby="payment-range" />
          <small id="payment-range">Rp 10.000 – Rp 10.000.000</small>
        </label>
        <button className="cta cta-primary" type="submit" disabled={busy}>{busy ? "CHECKOUT IN PROGRESS…" : "OPEN CHECKOUT ↗"}</button>
      </form>
      {message && <p className="alert" role="alert">{message}</p>}
      <div className="transaction-list" aria-live="polite">
        <h3 className="eyebrow">TRANSACTION HISTORY</h3>
        {history.length ? <ul>{history.map(entry => <li key={entry.id}><span>{rupiah.format(entry.amount)}</span><strong>{entry.status}</strong></li>)}</ul> : <p className="muted">No transactions in this tab yet.</p>}
      </div>
    </section>
  );
}
