"use client";

import { preload } from "react-dom";

/** The same files the stylesheets ask for. Named here, they arrive with the page instead of after it. */
const files = {
  title: new URL("@fontsource/gasoek-one/files/gasoek-one-latin-400-normal.woff2", import.meta.url).href,
  text: new URL("@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-500-normal.woff2", import.meta.url).href,
  bold: new URL("@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-700-normal.woff2", import.meta.url).href,
};

/** For the letters a page opens with, so they don't change shape in front of people. */
export function Fonts({ names }: { names: (keyof typeof files)[] }) {
  for (const name of names) preload(files[name], { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return null;
}
