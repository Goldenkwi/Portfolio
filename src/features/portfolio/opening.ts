/*
 * Every scene has an opening that lasts as long as it is loading. Three rules go for all of them:
 * nobody waits for long, nothing plays in a tab that nobody looks at, and if this script never comes
 * the stylesheet shows everything by itself after a few seconds.
 */

const now = () => performance.now(), arrived = now();

/** For how long somebody has already looked at the page before its script came. From the second page on that's no time at all. */
export const waited = () => now() - arrived < 1500 ? now() : 0;

/** The stylesheet didn't wait any longer and has shown everything already, so an opening would only hide it again. */
export const late = () => waited() > 6000;

/** Calls `what` once somebody sees the page: now, or when they get to a tab that was opened in the background. */
export function whenSeen(what: () => void, signal: AbortSignal) {
  if (signal.aborted) return;
  if (!document.hidden) return what();
  document.addEventListener("visibilitychange", () => whenSeen(what, signal), { once: true, signal });
}

let playing = Promise.resolve();
/** Scenes further down the page wait with their heavy work until the returned function is called, so the opening stays smooth. */
export function hold() {
  let release!: () => void;
  playing = new Promise(done => { release = done; });
  return release;
}
export const quiet = () => playing;
