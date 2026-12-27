// Fails when DESIGN.md and src/styles/colors.css disagree, or when src/ breaks DESIGN.md's scroll rules. Run from the project's root.
import { readdirSync, readFileSync } from 'node:fs';
import { colors } from '../src/lib/colors.mjs';

const told = { light: {}, dark: {} };
let theme;
for (const line of readFileSync('DESIGN.md', 'utf8').split('\n---\n')[0].split('\n')) {
  if (/^ {0,2}\S/.test(line)) theme = line.match(/^ {2}(light|dark):$/)?.[1];
  const color = theme && line.match(/^ {4}([\w-]+): "(#\w{6})"$/);
  if (color) told[theme][color[1]] = color[2];
}

let failed = 0;
const fault = (where, what) => { failed++; console.error(`  ${where}: ${what}`); };
for (const theme of ['light', 'dark']) for (const name of new Set([...Object.keys(colors[theme]), ...Object.keys(told[theme])])) {
  const [design, css] = [told[theme][name], colors[theme][name]];
  if (design !== css) fault(`${theme} ${name}`, `DESIGN.md says ${design ?? 'nothing'}, colors.css says ${css ?? 'nothing'}`);
}

// DESIGN.md: scrolling belongs to the browser — no scroll/wheel/touch listeners and no CSS scroll timelines.
for (const rel of readdirSync('src', { recursive: true }).map((f) => f.replaceAll('\\', '/'))) {
  if (!/\.(css|ts|mjs|js|astro)$/.test(rel)) continue;
  const code = readFileSync(`src/${rel}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  if (/\b(?:animation|scroll|view)-timeline\s*:/.test(code)) fault(`src/${rel}`, 'uses a CSS scroll/view timeline (stalls scrolling in Chromium)');
  if (/\bbackground-attachment\s*:\s*fixed\b/.test(code)) fault(`src/${rel}`, 'uses background-attachment: fixed (repaints on scroll)');
  if (/\baddEventListener\s*\(\s*['"](?:scroll|wheel|touchstart|touchmove)['"]|\bon(?:scroll|wheel)\s*=/.test(code)) fault(`src/${rel}`, 'listens to scroll/wheel/touch');
}

if (failed) process.exit(1);
console.log('DESIGN.md colors and scroll rules hold');
