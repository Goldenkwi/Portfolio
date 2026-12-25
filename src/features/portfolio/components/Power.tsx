"use client";

import { useEffect, useRef } from "react";
import { hold, late, whenSeen } from "../opening";

/** From the first light until everything around the Mac is in its place, in milliseconds. */
const SHOW = 2100;

/** Switches on the Mac around it once its picture and the letters are here. Until then its screen stays dark. */
export function Power() {
  const here = useRef<HTMLElement>(null);
  useEffect(() => {
    const cover = here.current!.closest<HTMLElement>(".cover")!, mac = cover.querySelector("img")!, gone = new AbortController();
    if (late()) { cover.dataset.on = "already"; return; }
    cover.dataset.loading = "";
    const release = hold();
    let end: ReturnType<typeof setTimeout> | undefined;
    const press = () => whenSeen(() => { cover.dataset.on = "now"; end ??= setTimeout(release, SHOW); }, gone.signal);
    const patience = setTimeout(press, 2500);
    Promise.all([mac.decode(), document.fonts.ready]).then(press, press);
    return () => { gone.abort(); clearTimeout(patience); clearTimeout(end); release(); };
  }, []);
  return <i ref={here} hidden />;
}
