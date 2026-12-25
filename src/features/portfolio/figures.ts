/** Photos of Ammar split into a back and a front layer. The matching .bin holds the distance of every grid point. */
export const figures = {
  peace: {
    w: 1277, h: 1600, f: 1328.6274, cx: 653.494, cy: 616.8675, pivot: 0.72, cell: 12,
    layers: [
      { src: "peace-0.webp", x: 24, y: 12, w: 1224, h: 1596, nx: 103, ny: 134, near: 0.531, far: 0.8822 },
      { src: "peace-1.webp", x: 96, y: 516, w: 1056, h: 576, nx: 89, ny: 49, near: 0.5467, far: 0.6153 },
    ],
  },
  stare: {
    w: 689, h: 1600, f: 1180.5828, cx: 300.9739, cy: 773.347, pivot: 0.85, cell: 8,
    layers: [
      { src: "stare-0.webp", x: 24, y: 456, w: 648, h: 1144, nx: 82, ny: 144, near: 0.5694, far: 2.3526 },
      { src: "stare-1.webp", x: 72, y: 24, w: 408, h: 600, nx: 52, ny: 76, near: 0.5273, far: 0.8619 },
    ],
  },
};
export type FigureName = keyof typeof figures;
