import Link from "next/link";
import { redirect } from "next/navigation";
import { oauthMessages, sessionActive } from "@/src/features/auth/oauth";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  if (await sessionActive("admin/github")) redirect("/admin");
  const { error } = await searchParams;
  const message = typeof error === "string" && Object.hasOwn(oauthMessages, error) ? oauthMessages[error] : null;
  return (
    <div className="info-panel max-w-lg">
      <p className="eyebrow"><i className="led" /> PRIVATE ACCESS</p>
      <h1>Admin sign-in</h1>
      <p>Sign in with the authorized GitHub account to manage portfolio content.</p>
      {message && <p className="alert" role="alert">{message}</p>}
      {/* The OAuth start endpoint must perform a full browser redirect. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/api/auth/admin/github/start" className="cta cta-primary">Login with GitHub ↗</a>
      <Link href="/" className="text-link ml-3">BACK HOME</Link>
    </div>
  );
}
