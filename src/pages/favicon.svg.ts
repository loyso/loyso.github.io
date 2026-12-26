import css from '../styles/palettes.css?raw';
import { emblem } from '../art/machines';
import { site } from '../site.config';

/** The site icon: the gear from the header, in the accent of the chosen palette. */
export function GET() {
  const block = css.match(new RegExp(`\\[data-palette='${site.palette}'\\]\\s*\\{([^}]+)\\}`))![1];
  const [light, dark] = block.match(/--accent: light-dark\((#\w+), (#\w+)\)/)!.slice(1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-0.5 -0.5 12 12"><style>path{fill:${light}}@media(prefers-color-scheme:dark){path{fill:${dark}}}</style><path d="${emblem}"/></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
