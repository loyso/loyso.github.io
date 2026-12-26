/** Draws the 1200 x 630 picture that chat apps and social sites show beside a shared link. */
import { readFileSync } from 'node:fs';
import { create, type Font } from 'fontkit';
import sharp from 'sharp';
import { coverOf, emblem, type MachineName } from '../art/machines';
import { site, type Topic } from '../site.config';
import { colors, part, rgb } from './colors.mjs';

const W = 1200, H = 630, ART = 560, PAD = 56;
type Rgb = number[];
/** The picture uses the dark theme. */
const color = (name: string): Rgb => rgb(colors.dark[name]);
const mix = (a: Rgb, b: Rgb, p: number): Rgb => a.map((v, i) => v * p + b[i] * (1 - p));
const css3 = (c: Rgb) => `rgb(${c.map(Math.round)})`;

/** Turns text into outlines, so the picture looks the same on every machine that builds it. */
const load = (font: string, weight: number) => ['latin', 'latin-ext', 'cyrillic'].map((set) => {
  const file = readFileSync(`node_modules/@fontsource-variable/${font}/files/${font}-${set}-wght-normal.woff2`);
  return (create(file) as Font).getVariation({ wght: weight });
});
const head = load('sofia-sans-extra-condensed', 800), mono = load('jetbrains-mono', 500);
function outline(fonts: Font[], text: string, size: number) {
  let x = 0, art = '';
  // Each alphabet has its own file: cut the text into runs that one file can draw.
  const runs: { font: Font; text: string }[] = [];
  for (const c of text) {
    const has = (f: Font) => f.hasGlyphForCodePoint(c.codePointAt(0)!);
    const last = runs.at(-1);
    if (last && has(last.font)) last.text += c;
    else runs.push({ font: fonts.find(has) ?? fonts[0], text: c });
  }
  for (const { font, text } of runs) {
    const scale = size / font.unitsPerEm, line = /\p{Script=Cyrillic}/u.test(text)
      ? font.layout(text, [], 'cyrl', 'RUS ') // the heading font draws Bulgarian letterforms unless asked for Russian
      : font.layout(text);
    line.glyphs.forEach((g, i) => {
      const p = line.positions[i];
      art += `<path transform="translate(${(x + p.xOffset * scale).toFixed(2)} 0) scale(${scale} ${-scale})" d="${g.path.toSVG()}"/>`;
      x += p.xAdvance * scale;
    });
  }
  return { width: x, art };
}
function fit(title: string, room: number, tall: number) {
  for (let size = 148; ; size -= 4) {
    const lines: string[] = [];
    // A word too long for the picture is cut into pieces.
    for (const word of title.split(/\s+/).flatMap((w) => (outline(head, w, 48).width > room ? w.match(/.{1,16}/gsu)! : [w]))) {
      const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && outline(head, longer, size).width <= room) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    const fits = lines.length * size * 0.92 <= tall && lines.every((l) => outline(head, l, size).width <= room);
    if (fits || size <= 48) return { size, lines };
  }
}

export async function sharePicture(o: { title: string; line: string; seed: string; topic: Topic; machine?: MachineName }): Promise<Buffer> {
  const { box, art } = coverOf(o.seed, o.topic, o.machine);
  const [bx, by, bw, bh] = box.split(' ').map(Number);
  const room = ART - 2 * 26, k = Math.min(room / bw, room / bh);
  const shade = color('shade'), concrete = color('concrete'), text = color('text'), bg = color('bg');
  const panel = mix(color(o.topic), bg, 0.1);
  // The picture maker knows no CSS variables and no fixed-width strokes: fill in colors, and bake the scale into the points.
  const cubes = art
    .replace(/<\/?g[^>]*>/g, '')
    .replace(/var\(--([a-z]+)(?:-([23]))?\)/g, (_, n, side) => css3(side ? mix(color(n), shade, part(side === '2' ? 'side' : 'back')) : color(n)))
    .replace(/ d="([^"]+)"/g, (_, d: string) => ` d="${d.replace(/([Mlvz])([^Mlvz]*)/g, (_, c, args) => {
      const n = (args.match(/-?\d+/g) ?? []).map(Number);
      return c + n.map((v: number, i: number) => (v * k * (c === 'v' || i % 2 ? 0.5 : 0.866)).toFixed(2)).join(' ');
    })}"`);
  const left = W - ART, width = left - 2 * PAD;
  const title = fit(o.title, width, 390);
  const grid = Array.from({ length: Math.ceil(H / 35) }, (_, i) => `M${left} ${i * 35}H${W}`).join('') + Array.from({ length: Math.ceil(ART / 35) }, (_, i) => `M${left + i * 35} 0V${H}`).join('');
  const name = outline(head, site.name, 54), line = outline(mono, o.line, 23);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="${css3(bg)}"/><rect x="${left}" width="${ART}" height="${H}" fill="${css3(panel)}"/>
    <path d="${grid}" stroke="${css3(mix(text, panel, 0.09))}"/>
    <g transform="translate(${left + (ART - bw * k) / 2 - bx * k} ${(H - bh * k) / 2 - by * k})" stroke="${css3(mix(concrete, shade, 0.14))}" stroke-width="1.1" stroke-linejoin="round">${cubes}</g>
    <path d="M${left} 0V${H}M0 ${H - 118}H${left}M0 3H${W}V${H - 3}H0" fill="none" stroke="${css3(text)}" stroke-width="6"/><path d="M3 0V${H}" stroke="${css3(text)}" stroke-width="6"/>
    <g fill="${css3(text)}">
      ${title.lines.map((l, i) => `<g transform="translate(${PAD} ${PAD + title.size * (0.76 + i * 0.92)})">${outline(head, l, title.size).art}</g>`).join('')}
      <g transform="translate(${PAD + 66} ${H - 42})">${name.art}</g>
      <g transform="translate(${left - PAD - line.width} ${H - 51})">${line.art}</g>
    </g>
    <g transform="translate(${PAD} ${H - 86}) scale(5)" fill="${css3(color('accent'))}" shape-rendering="crispEdges"><path d="${emblem}"/></g>
  </svg>`;
  return sharp(Buffer.from(svg)).png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer();
}
export const asPng = (picture: Buffer) => new Response(new Uint8Array(picture), { headers: { 'Content-Type': 'image/png' } });
