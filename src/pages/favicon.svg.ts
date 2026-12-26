import { emblem } from '../art/machines';
import { colors } from '../lib/colors.mjs';

/** The site icon: the gear from the header, in the accent color. */
export const GET = () => new Response(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-0.5 -0.5 12 12"><style>path{fill:${colors.light.accent}}@media(prefers-color-scheme:dark){path{fill:${colors.dark.accent}}}</style><path d="${emblem}"/></svg>`,
  { headers: { 'Content-Type': 'image/svg+xml' } },
);
