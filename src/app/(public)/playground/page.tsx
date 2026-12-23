import { Suspense } from "react";
import { Tabs } from "@/src/components/uilib/tabs/tabs";
import { oauthMessages, sessionActive } from "@/src/features/auth/oauth";
import { PageIntro } from "@/src/features/portfolio/components/Editorial";
import { Helmet3D } from "@/src/features/portfolio/components/Helmet3D";
import { PaymentDemo } from "@/src/features/playground/PaymentDemo";

export const metadata = { title: "Tech Playground" };

function OAuthDemo({ provider, active, error }: { provider: "google" | "github"; active: boolean; error?: string }) {
  const name = provider === "google" ? "Google" : "GitHub";
  return (
    <section className="demo-panel">
      <p className="eyebrow">{provider === "google" ? "01" : "02"} / AUTHENTICATION</p>
      <h2>{name} OAuth</h2>
      <p role="status">{active ? "Demo session active." : "Try OAuth in a separate demo session. Your profile is not shown here."}</p>
      {error && <p className="alert" role="alert">{error}</p>}
      {active ? (
        <form action={`/api/auth/demo/${provider}/logout`} method="post"><button type="submit" className="cta">LOGOUT</button></form>
      ) : <a href={`/api/auth/demo/${provider}/start`} className="cta cta-primary">Login with {name} <span>↗</span></a>}
    </section>
  );
}

async function Demos({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [params, google, github] = await Promise.all([
    searchParams, sessionActive("demo/google"), sessionActive("demo/github"),
  ]);
  const selected = params.demo === "google" || params.demo === "github" || params.demo === "payment" ? params.demo : "viewer";
  const message = (provider: "google" | "github") => {
    const error = params[provider];
    return typeof error === "string" && Object.hasOwn(oauthMessages, error) ? oauthMessages[error] : undefined;
  };
  return (
    <Tabs key={selected} label="Playground demos" className="demo-tabs" variant="underline" defaultValue={selected} tabs={[
      { id: "viewer", label: "3D Viewer", content: <section className="demo-panel">
        <p className="eyebrow">04 / WEBGL</p>
        <h2>Medieval Helmet</h2>
        <p>Drag to rotate. Scroll or pinch to zoom.</p>
        <div className="visual-field viewer-field"><Helmet3D /></div>
        <div className="demo-credit">Model: <a href="https://sketchfab.com/3d-models/free-medieval-helmet-5c52e9c3fac34406a1d4e4493f3b0160" target="_blank" rel="noopener noreferrer">Butanero</a> · CC BY 4.0 · Geometry compressed with Draco.</div>
      </section> },
      { id: "google", label: "Google OAuth", content: <OAuthDemo provider="google" active={google} error={message("google")} /> },
      { id: "github", label: "GitHub OAuth", content: <OAuthDemo provider="github" active={github} error={message("github")} /> },
      { id: "payment", label: "Midtrans Sandbox", content: <PaymentDemo /> },
    ]} />
  );
}

export default function PlaygroundPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <div className="inner-page frame">
      <PageIntro label="04 / INTERACTIVE LAB" title="Tech Playground" description="Four experiments you can try in your browser." />
      <Suspense><Demos searchParams={searchParams} /></Suspense>
    </div>
  );
}
