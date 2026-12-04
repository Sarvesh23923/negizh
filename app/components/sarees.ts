/* Illustrative drapes for the hero slider. Each pairs a body colour with a
   contrasting temple border, the way Kanjivaram silks are woven. These are
   colour studies, not products: swap in real pieces when photos exist. */

export type Saree = {
  name: string;
  note: string;
  tones: [string, string, string, string]; // pleat body shades, light to deep
  border: string; // temple border / hem colour
  motif: string; // tone-on-tone paisley woven into the body
  glow: string; // light the drape casts on the ground
};

export const SAREES: Saree[] = [
  {
    name: "Rani pink",
    note: "with a wine temple border",
    tones: ["#cc2464", "#c21d5c", "#b81950", "#b3164d"],
    border: "#5c0a2b",
    motif: "#ff9cc2",
    glow: "#e0367a",
  },
  {
    name: "Peacock blue",
    note: "with a magenta temple border",
    tones: ["#178a9e", "#137a8f", "#0f6b80", "#0b5a6e"],
    border: "#8e0e40",
    motif: "#8fe0ec",
    glow: "#1f9bb0",
  },
  {
    name: "Parrot green",
    note: "with a rani temple border",
    tones: ["#5aa63c", "#4f9834", "#468a2f", "#3d7c29"],
    border: "#a3124b",
    motif: "#c4ec98",
    glow: "#6cbf45",
  },
  {
    name: "Turmeric",
    note: "with a maroon temple border",
    tones: ["#f0b52c", "#e6a823", "#dc9b1d", "#cf8d17"],
    border: "#6e0a2e",
    motif: "#fff2b0",
    glow: "#f4b730",
  },
];

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/* buta (paisley): teardrop body, tip curling up and over */
export const motifUrl = (c: string) =>
  svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'><defs><g id='b' fill='none' stroke='${c}' stroke-opacity='.5' stroke-width='1' stroke-linecap='round'><path d='M26 70C8 70 2 52 10 40 18 28 36 26 42 12c2-5 1-9-3-11 11 3 16 15 14 28-3 20-10 41-27 41Z'/><path d='M26 62c-11 0-15-11-10-19 5-8 17-10 22-19 3 11 0 38-12 38Z'/><circle cx='24' cy='50' r='2.2'/></g></defs><use href='#b' x='14' y='10'/><use href='#b' transform='translate(146 150) rotate(180)'/></svg>`,
  );

/* temple border: gold-edged triangles in the border colour, rising into the body */
export const templeUrl = (border: string) =>
  svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='30' viewBox='0 0 28 30'><path d='M0 30L14 6L28 30Z' fill='#ebc35a'/><path d='M5 30L14 14.5L23 30Z' fill='${border}'/><circle cx='14' cy='2.6' r='1.6' fill='#ebc35a'/></svg>`,
  );
