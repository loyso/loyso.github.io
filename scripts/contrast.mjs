// Fails when a text color on a background from colors.css drops below 4.5:1 (WCAG AA). Run from the project's root.
import { colors, part, rgb } from '../src/lib/colors.mjs';

const linear = (hex) => rgb(hex).map((v) => v / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// color-mix(in oklab, …), the way the browser does it
const toLab = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromLab = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((c) => Math.min(1, Math.max(0, c)));
};
const mix = (a, b, p) => { const x = toLab(a), y = toLab(b); return fromLab(x.map((v, i) => v * p + y[i] * (1 - p))); };

let failed = 0;
for (const theme of ['light', 'dark']) {
  const c = Object.fromEntries(Object.entries(colors[theme]).map(([name, hex]) => [name, linear(hex)]));
  const pairs = [];
  for (const text of ['text', 'accent', 'muted', 'second']) for (const back of ['bg', 'surface']) pairs.push([`${text} on ${back}`, ratio(c[text], c[back])]);
  for (const topic of ['engineering', 'systems', 'research', 'ideas']) {
    pairs.push([`black on ${topic}`, ratio([0, 0, 0], c[topic])]);
    // --panel in colors.css: the topic's color mixed into the background
    const panel = mix(c[topic], c.bg, theme === 'dark' ? 0.1 : part('tint'));
    for (const text of ['text', 'accent', 'muted', 'second']) pairs.push([`${text} on the ${topic} panel`, ratio(c[text], panel)]);
  }
  pairs.sort((a, b) => a[1] - b[1]);
  for (const [name, r] of pairs) if (r < 4.5) { failed++; console.log(`  LOW ${name}: ${r.toFixed(2)}`); }
  console.log(`${theme.padEnd(6)} text ${ratio(c.text, c.bg).toFixed(1)}  link ${ratio(c.accent, c.bg).toFixed(1)}  lowest ${pairs[0][1].toFixed(2)} (${pairs[0][0]})`);
}
if (failed) { console.error(`${failed} pairs under 4.5`); process.exit(1); }
