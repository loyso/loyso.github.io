import { readFileSync } from 'node:fs';

/** Reads src/styles/colors.css, so the icon, the share pictures and the contrast check use the page's own colors. */
const css = readFileSync('src/styles/colors.css', 'utf8');

/** @type {Record<'light' | 'dark', Record<string, string>>} */
export const colors = { light: {}, dark: {} };
for (const [, name, light, dark] of css.matchAll(/^ *--([\w-]+): light-dark\((#\w{6}), (#\w{6})\);/gm)) {
  colors.light[name] = light;
  colors.dark[name] = dark;
}

/** A percentage from the same file, as a part of one. @param {string} name */
export const part = (name) => Number(css.match(new RegExp(`--${name}: (\\d+)%`))[1]) / 100;

/** '#ff8000' as [255, 128, 0]. @param {string} hex */
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
