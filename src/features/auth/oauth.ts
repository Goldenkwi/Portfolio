import { createHash, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

const lifetime = 24 * 60 * 60;
const flows = {
  "admin/github": { cookie: "admin_session", variable: "ADMIN_GITHUB", destination: "/admin/login", provider: "github" },
  "demo/github": { cookie: "demo_github_session", variable: "DEMO_GITHUB", destination: "/playground", provider: "github" },
  "demo/google": { cookie: "demo_google_session", variable: "DEMO_GOOGLE", destination: "/playground", provider: "google" },
} as const;

export type Flow = keyof typeof flows;
export function isFlow(value: string): value is Flow {
  return Object.hasOwn(flows, value);
}

export function appOrigin(request: NextRequest) {
  const configured = process.env.APP_URL;
  if (configured) return new URL(configured).origin;
  if (process.env.NODE_ENV === "production") return null;
  const host = request.headers.get("host");
  return host && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
    ? `${request.nextUrl.protocol}//${host}`
    : null;
}

function signingKey() {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? new TextEncoder().encode(secret) : null;
}

function adminId() {
  const id = process.env.ADMIN_GITHUB_ID ?? "";
  return /^[1-9]\d*$/.test(id) ? id : null;
}

function configuration(flow: Flow) {
  const entry = flows[flow];
  const clientId = process.env[`${entry.variable}_CLIENT_ID`];
  const clientSecret = process.env[`${entry.variable}_CLIENT_SECRET`];
  const key = signingKey();
  if (!clientId || !clientSecret || !key || (flow === "admin/github" && !adminId())) return null;
  return { clientId, clientSecret, key };
}

export async function sessionActive(flow: Flow) {
  const token = (await cookies()).get(flows[flow].cookie)?.value;
  const key = signingKey();
  if (!token || !key) return false;
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"], issuer: "marcoding", audience: flow, requiredClaims: ["exp", "iat"], maxTokenAge: lifetime,
    });
    return flow !== "admin/github" || payload.sub === adminId();
  } catch {
    return false;
  }
}

function flowUrl(origin: string, flow: Flow, error?: string) {
  const url = new URL(flows[flow].destination, origin);
  if (error) url.searchParams.set(flow === "admin/github" ? "error" : flows[flow].provider, error);
  if (flow.startsWith("demo/")) url.searchParams.set("demo", flows[flow].provider);
  return url;
}

const providers = {
  github: { authorize: "https://github.com/login/oauth/authorize", token: "https://github.com/login/oauth/access_token" },
  google: { authorize: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token" },
};

export async function oauthGet(request: NextRequest, flow: Flow, action: string) {
  const origin = appOrigin(request);
  if (!origin) return Response.json({ error: "OAuth is not configured." }, { status: 503 });
  const entry = flows[flow];
  const options = { httpOnly: true, secure: origin.startsWith("https://"), sameSite: "lax" as const };
  const flowPath = `/api/auth/${flow}`;
  const pendingName = `${entry.cookie}_oauth`;
  const callbackPath = `${flowPath}/callback`;
  const redirectUri = new URL(callbackPath, origin).href;
  const redirect = (error: string) => {
    const response = NextResponse.redirect(flowUrl(origin, flow, error), 303);
    response.cookies.set(pendingName, "", { ...options, path: callbackPath, maxAge: 0 });
    return response;
  };
  const config = configuration(flow);
  if (!config) return redirect("unavailable");
  const provider = providers[entry.provider];

  if (action === "start") {
    const state = randomBytes(32).toString("base64url");
    const verifier = randomBytes(32).toString("base64url");
    const url = new URL(provider.authorize);
    url.search = new URLSearchParams({
      client_id: config.clientId, redirect_uri: redirectUri, response_type: "code", state,
      code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256",
      scope: entry.provider === "google" ? "openid" : "",
    }).toString();
    const response = NextResponse.redirect(url, 303);
    response.cookies.set(pendingName, `${state}.${verifier}`, { ...options, path: callbackPath, maxAge: 600 });
    return response;
  }

  const params = request.nextUrl.searchParams;
  const [state, verifier] = request.cookies.get(pendingName)?.value.split(".") ?? [];
  const code = params.get("code");
  if (!state || state !== params.get("state") || !verifier || !code || params.has("error")) return redirect("cancelled");

  try {
    const response = await fetch(provider.token, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: config.clientId, client_secret: config.clientSecret, code,
        redirect_uri: redirectUri, code_verifier: verifier, grant_type: "authorization_code",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const token = await response.json();
    if (!response.ok || typeof token.access_token !== "string") return redirect("failed");
    let subject = "demo";
    if (flow === "admin/github") {
      const profileResponse = await fetch("https://api.github.com/user", {
        headers: { Authorization: `Bearer ${token.access_token}`, Accept: "application/vnd.github+json" },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      const profile = await profileResponse.json();
      if (!profileResponse.ok) return redirect("failed");
      if (!Number.isSafeInteger(profile.id) || String(profile.id) !== adminId()) return redirect("denied");
      subject = String(profile.id);
    }

    const session = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer("marcoding").setAudience(flow).setSubject(subject)
      .setIssuedAt().setExpirationTime(`${lifetime}s`).sign(config.key);
    const destination = flow === "admin/github" ? new URL("/admin", origin) : flowUrl(origin, flow);
    const result = NextResponse.redirect(destination, 303);
    result.cookies.set(entry.cookie, session, { ...options, path: "/", maxAge: lifetime });
    result.cookies.set(pendingName, "", { ...options, path: callbackPath, maxAge: 0 });
    return result;
  } catch {
    return redirect("failed");
  }
}

export function oauthLogout(request: NextRequest, flow: Flow) {
  const origin = appOrigin(request);
  if (!origin || request.headers.get("origin") !== origin) return new Response(null, { status: 403 });
  const entry = flows[flow];
  const options = { httpOnly: true, secure: origin.startsWith("https://"), sameSite: "lax" as const, maxAge: 0 };
  const response = NextResponse.redirect(flowUrl(origin, flow), 303);
  response.cookies.set(entry.cookie, "", { ...options, path: "/" });
  response.cookies.set(`${entry.cookie}_oauth`, "", { ...options, path: `/api/auth/${flow}/callback` });
  return response;
}

export const oauthMessages: Record<string, string> = {
  unavailable: "This sign-in provider is not configured.",
  cancelled: "Sign-in was cancelled or expired. Try again.",
  failed: "The sign-in provider did not respond as expected. Try again.",
  denied: "This GitHub account is not authorized to access the dashboard.",
};
