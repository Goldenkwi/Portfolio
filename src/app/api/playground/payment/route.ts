import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import type { NextRequest } from "next/server";
import { appOrigin } from "@/src/features/auth/oauth";
import { validAmount } from "@/src/features/playground/amount";

const windowMs = 60_000;
const requests = new Map<string, { until: number; count: number }>();
const limit = 5;

function retryAfter(ip: string) {
  const now = Date.now();
  for (const [key, entry] of requests) {
    if (entry.until <= now) requests.delete(key);
  }
  const current = requests.get(ip);
  if (current) {
    if (current.count >= limit) return Math.ceil((current.until - now) / 1000);
    current.count++;
  } else {
    if (requests.size >= 5000) return 60;
    requests.set(ip, { until: now + windowMs, count: 1 });
  }
  return 0;
}

export async function POST(request: NextRequest) {
  const origin = appOrigin(request);
  if (!origin || origin !== request.headers.get("origin")) return Response.json({ error: "Request origin is not allowed." }, { status: 403 });
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 256) return Response.json({ error: "Invalid payment request." }, { status: 400 });
  const body = await request.json().catch(() => null);
  if (!validAmount(body?.amount)) return Response.json({ error: "Enter a whole amount from Rp 10.000 to Rp 10.000.000." }, { status: 400 });

  const header = process.env.TRUSTED_IP_HEADER;
  const ip = header ? request.headers.get(header)?.trim() : process.env.NODE_ENV === "production" ? null : "127.0.0.1";
  if (!ip || !isIP(ip)) return Response.json({ error: "The sandbox proxy could not determine the client IP." }, { status: 503 });
  const delay = retryAfter(ip);
  if (delay) return Response.json({ error: `Too many attempts. Try again in ${delay} seconds.` }, { status: 429, headers: { "Retry-After": String(delay) } });

  const serverKey = process.env.MIDTRANS_SANDBOX_SERVER_KEY;
  const clientKey = process.env.MIDTRANS_SANDBOX_CLIENT_KEY;
  if (!serverKey || !clientKey) return Response.json({ error: "Midtrans Sandbox is not configured." }, { status: 503 });
  const id = randomUUID();
  try {
    const response = await fetch("https://app.sandbox.midtrans.com/snap/v1/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json", Accept: "application/json",
        Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`,
      },
      body: JSON.stringify({ transaction_details: { order_id: id, gross_amount: body.amount } }),
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json();
    if (!response.ok || typeof result.token !== "string") throw new Error("Snap rejected the sandbox request.");
    return Response.json({ id, token: result.token, clientKey });
  } catch {
    return Response.json({ error: "Could not start a Midtrans Sandbox checkout. Try again." }, { status: 502 });
  }
}
