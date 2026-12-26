// Fails when a color in DESIGN.md differs from src/styles/colors.css, the source of both. Run from the project's root.
import { readFileSync } from 'node:fs';
import { colors } from '../src/lib/colors.mjs';

const told = { light: {}, dark: {} };
let theme;
for (const line of readFileSync('DESIGN.md', 'utf8').split('\n---\n')[0].split('\n')) {
  if (/^ {0,2}\S/.test(line)) theme = line.match(/^ {2}(light|dark):$/)?.[1];
  const color = theme && line.match(/^ {4}([\w-]+): "(#\w{6})"$/);
  if (color) told[theme][color[1]] = color[2];
}

let failed = 0;
for (const theme of ['light', 'dark']) for (const name of new Set([...Object.keys(colors[theme]), ...Object.keys(told[theme])])) {
  const [design, css] = [told[theme][name], colors[theme][name]];
  if (design !== css) { failed++; console.error(`  ${theme} ${name}: DESIGN.md says ${design ?? 'nothing'}, colors.css says ${css ?? 'nothing'}`); }
}
if (failed) process.exit(1);
console.log('DESIGN.md has the same colors as colors.css');
