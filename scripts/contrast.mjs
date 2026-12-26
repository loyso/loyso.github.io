// Fails when any text and background pair in palettes.css drops below 4.5:1 (WCAG AA).
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/styles/palettes.css', import.meta.url), 'utf8');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (l) => 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const toLab = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromLab = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((c) => Math.min(1, Math.max(0, c)));
};
const mix = (a, b, p) => { const x = toLab(a), y = toLab(b); return fromLab(x.map((v, i) => v * p + y[i] * (1 - p))); };
const topics = ['engineering', 'systems', 'research', 'ideas'];
let bad = 0;
for (const [, name, body] of css.matchAll(/\[data-palette='([\w-]+)'\]\s*\{([^}]+)\}/g)) {
  const raw = Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].match(/#[0-9a-f]{6}/gi)]).filter(([, hex]) => hex));
  const tint = Number(body.match(/--tint: (\d+)%/)[1]) / 100;
  for (const mode of [0, 1]) {
    const v = Object.fromEntries(Object.entries(raw).map(([k, h]) => [k, rgb(h[mode] ?? h[0]).map(lin)]));
    const low = { r: Infinity };
    const test = (what, fg, bg, min = 4.5) => { const r = ratio(fg, bg); if (r < low.r) Object.assign(low, { r, what }); if (r < min) { bad++; console.log(`  LOW ${what} ${r.toFixed(2)}`); } };
    for (const fg of ['text', 'accent', 'muted', 'second']) for (const bg of ['bg', 'surface']) test(`${fg} on ${bg}`, v[fg], v[bg]);
    for (const t of topics) {
      test(`tag text on ${t}`, v[`on-${t}`], v[t]);
      // --panel in global.css: the topic's color mixed into the background
      for (const fg of ['text', 'accent', 'muted', 'second']) test(`${fg} on ${t} panel`, v[fg], mix(v[t], v.bg, mode ? 0.1 : tint));
    }
    console.log(`${name.padEnd(12)}${mode ? 'dark ' : 'light'}  text ${ratio(v.text, v.bg).toFixed(1)}  link ${ratio(v.accent, v.bg).toFixed(1)}  lowest ${low.r.toFixed(2)} (${low.what})`);
  }
}
if (bad) { console.error(`${bad} pairs under the limit`); process.exit(1); }
