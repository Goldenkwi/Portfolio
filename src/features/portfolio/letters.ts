/** How wide every letter of the title font is, from the space up to the tilde, in hundredths of its size. */
const widths = [
  26, 35, 52, 68, 72, 86, 81, 27, 36, 36, 50, 63, 29, 40, 30, 40, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 29, 29, 63, 63, 63, 67,
  113, 81, 75, 77, 76, 66, 65, 77, 78, 36, 53, 78, 66, 94, 76, 77, 74, 81, 75, 73, 75, 74, 77, 103, 80, 76, 71, 36, 40, 36, 63, 54,
  45, 64, 71, 66, 70, 66, 47, 69, 70, 33, 42, 69, 39, 99, 68, 67, 70, 70, 54, 61, 45, 68, 70, 95, 69, 71, 60, 40, 31, 40, 64,
];
/** The width of a text in the title font, as a multiple of the font size. With it, a name fits the screen before any script has run. */
export const wide = (text: string) => [...text].reduce((sum, letter) => sum + (widths[letter.charCodeAt(0) - 32] ?? 80), 0) / 100;
