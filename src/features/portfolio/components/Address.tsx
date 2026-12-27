"use client";

import { useEffect, useState } from "react";
import { Hands } from "./Hands";
import { CvLink } from "./ContactLinks";

/** Two hands above the ways to reach Ammar. When the email address is copied, the fingers meet. */
export function Address({ email }: { email: string }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  useEffect(() => {
    if (!state) return;
    const end = setTimeout(() => setState(""), 3600);
    return () => clearTimeout(end);
  }, [state]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); setState("copied"); } catch { setState("failed"); }
  };
  return <>
    <Hands met={state === "copied"} />
    <div className="talk-ways">
      <div className="talk-mail">
        <a href={`mailto:${email}`}>{email.split("@")[0]}<wbr />@{email.split("@")[1]}</a>
        <button type="button" onClick={copy}>{state === "copied" ? "Copied" : "Copy address"}</button>
        <p className="sr-only" role="status">{state === "copied" ? "Email address copied" : ""}</p>
        {state === "failed" && <p role="alert">Your browser won’t let me copy it. Select the address above instead.</p>}
      </div>
      <div className="talk-profiles">
        <CvLink />
        <a href="https://github.com/Goldenkwi">GitHub</a>
        <a href="https://www.instagram.com/die4hop/">Instagram</a>
      </div>
    </div>
  </>;
}
