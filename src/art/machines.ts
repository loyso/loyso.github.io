/** Cover art: machines built from small cubes and drawn in isometric view, at build time, as SVG.
    The topic picks the machine and leads its colors. The article's slug sets the dimensions,
    so each cover is its own and never changes between builds. All colors are palette variables.

    To add a machine: write a function that fills a Solid with cubes and list it in `machines`. */

export type MachineName = 'interlock' | 'monolith' | 'gears' | 'reactor';
type Pick = <T>(options: readonly T[]) => T;
/** 0 is the article's topic, 1 to 3 the other topics, 4 concrete. */
type Color = 0 | 1 | 2 | 3 | 4;
const { abs, hypot, cos, atan2, PI } = Math;

class Solid {
  cubes = new Map<string, [x: number, y: number, z: number, color: Color]>();
  put(x: number, y: number, z: number, c: Color) { this.cubes.set(`${x},${y},${z}`, [x, y, z, c]); }
  private each(b: Box, f: (x: number, y: number, z: number) => void) {
    for (let x = b[0]; x <= b[1]; x++) for (let y = b[2]; y <= b[3]; y++) for (let z = b[4]; z <= b[5]; z++) f(x, y, z);
  }
  box(b: Box, c: Color) { this.each(b, (x, y, z) => this.put(x, y, z, c)); }
  cut(b: Box) { this.each(b, (x, y, z) => this.cubes.delete(`${x},${y},${z}`)); }
}
type Box = [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number];
const turned = ([a, b, c, d, e, f]: Box): Box => [c, d, a, b, e, f];

/** Three frames locked through each other. No two are linked, yet none can leave. */
export function interlock(long: number, short: number, wall: number, thick: number): Solid {
  const s = new Solid();
  for (let a = -long; a <= long; a++) for (let b = -short; b <= short; b++) {
    if (abs(a) <= long - wall && abs(b) <= short - wall) continue;
    for (let t = -thick; t <= thick; t++) { s.put(a, b, t, 0); s.put(t, a, b, 1); s.put(b, t, a, 2); }
  }
  return s;
}

/** A concrete tower with wings, windows and colored slabs. */
function monolith(pick: Pick): Solid {
  const s = new Solid();
  const top = pick([22, 24, 27]), low = pick([9, 12]), high = pick([15, 17, 19]);
  const both = (b: Box, c: Color) => { s.box(b, c); s.box(turned(b), c); };
  s.box([-4, 4, -4, 4, 0, top], 4);
  both([-3, 3, 5, 12, 0, low], 4);
  both([-3, 3, -13, -5, 0, high], 4);
  s.box([5, 8, 5, 8, 0, 3], 4);
  const windows = (b: Box) => { s.cut(b); s.cut(turned(b)); };
  for (const i of [-3, -1, 1, 3]) windows([4, 4, i, i, low + 2, top - 3]);
  for (const i of [-2, 0, 2]) windows([12, 12, i, i, 2, low - 4]);
  for (const i of [6, 8, 10]) windows([3, 3, i, i, 2, low - 4]);
  s.box([-5, 5, -5, 5, top - 2, top], 0);
  both([-4, 4, 5, 13, low - 2, low], 1);
  both([-4, 4, -14, -6, high - 2, high], 3);
  s.box([4, 9, 4, 9, 4, 4], 2);
  s.box([-1, 1, -1, 1, top + 1, top + pick([3, 5, 7])], 2);
  return s;
}

type Gear = [x: number, y: number, z: number, phase: 0 | 1, color: Color];
/** Gears with eight teeth. Neighbours turn against each other, so their phases alternate. */
function train(shafts: [x: number, y: number, height: number][], wheels: Gear[], open: boolean): Solid {
  const s = new Solid();
  const cells = (f: (x: number, y: number, r: number) => void) => { for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) f(x, y, hypot(x, y)); };
  for (const [cx, cy, height] of shafts) cells((x, y, r) => {
    if (r <= 1.6) for (let z = 0; z < height; z++) s.put(cx + x, cy + y, z, z >= height - 2 ? 2 : 4);
  });
  for (const [cx, cy, cz, phase, color] of wheels) cells((x, y, r) => {
    const tooth = cos(8 * atan2(y, x) + phase * PI) > -0.05;
    if (r > (tooth ? 8.6 : 6.6) || r <= 1.6) return;
    const web = r > 2.6 && r < 5.4;
    if (web && open && abs(x) > 1 && abs(y) > 1) return;
    for (let z = 0; z < (web ? 1 : 3); z++) s.put(cx + x, cy + y, cz + z, color);
  });
  return s;
}

/** Gears in mesh. The layout, the shafts and the wheel faces vary. */
function gears(pick: Pick): Solid {
  const [a, b, c] = pick([[9, 6, 7], [6, 9, 5], [7, 5, 10], [5, 8, 6]]);
  const open = pick([true, false]);
  return pick([
    () => train([[0, 0, a], [16, 0, b], [0, 16, c]], [[0, 0, 0, 0, 0], [16, 0, 0, 1, 1], [0, 16, 0, 1, 3]], open),
    () => train([[0, 0, a], [16, 0, b], [0, 16, c], [16, 16, 5]], [[0, 0, 0, 0, 3], [16, 0, 0, 1, 1], [0, 16, 0, 1, 2], [16, 16, 0, 0, 0]], open),
    () => train([[0, 0, 15], [16, 0, 6], [0, 16, 13]], [[0, 0, 0, 0, 1], [16, 0, 0, 1, 0], [0, 0, 8, 0, 0], [0, 16, 8, 1, 3]], open),
    () => train([[0, 0, a], [-16, 0, b + 2], [16, 0, 5]], [[0, 0, 0, 0, 0], [-16, 0, 0, 1, 1], [16, 0, 0, 1, 3]], open),
  ])();
}

/** A cube frame inside a cube frame, held on rods around a core. */
function reactor(pick: Pick): Solid {
  const s = new Solid();
  const inner = pick([4, 5, 6]), core = pick([1, 2]);
  const frame = (n: number, wall: number, c: Color) => {
    for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) {
      const sides = +(abs(x) > n - wall) + +(abs(y) > n - wall) + +(abs(z) > n - wall);
      if (sides >= 2) s.put(x, y, z, sides === 3 ? 2 : c);
    }
  };
  frame(9, 2, 4);
  frame(inner, 1, 0);
  s.box([-core, core, -core, core, -core, core], 1);
  for (let i = inner + 1; i <= 8; i++) for (const k of [-i, i]) { s.put(k, 0, 0, 3); s.put(0, k, 0, 3); s.put(0, 0, k, 3); }
  return s;
}

export const machines: Record<MachineName, { name: string; build: (pick: Pick) => Solid }> = {
  interlock: { name: 'Interlock', build: (pick) => interlock(9, pick([5, 6]), pick([2, 2, 1]), 1) },
  monolith: { name: 'Monolith', build: monolith },
  gears: { name: 'Gears', build: gears },
  reactor: { name: 'Reactor', build: reactor },
};

/** Draws a solid. Every triangle of the isometric grid keeps only the face nearest to the reader. */
export function draw(solid: Solid, paints: string[]): { box: string; art: string } {
  const front = new Map<string, number>();
  const faces: { u: number; v: number; side: 0 | 1 | 2; color: Color; keys: string[] }[] = [];
  const cubes = [...solid.cubes.values()].sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
  const open = (x: number, y: number, z: number) => !solid.cubes.has(`${x},${y},${z}`);
  for (const [x, y, z, color] of cubes) {
    const u = x - y, v = x + y - 2 * z - 2;
    const add = (side: 0 | 1 | 2, keys: string[]) => { keys.forEach((k) => front.set(k, faces.length)); faces.push({ u, v, side, color, keys }); };
    // A triangle's key is its column and the sum of its three heights.
    if (open(x, y, z + 1)) add(0, [`${u - 1},${3 * v + 3}`, `${u},${3 * v + 3}`]);
    if (open(x + 1, y, z)) add(1, [`${u},${3 * v + 6}`, `${u},${3 * v + 9}`]);
    if (open(x, y + 1, z)) add(2, [`${u - 1},${3 * v + 6}`, `${u - 1},${3 * v + 9}`]);
  }
  const paths = new Map<string, string>();
  let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
  faces.forEach(({ u, v, side, color, keys }, i) => {
    const seen = keys.map((k) => front.get(k) === i);
    if (!seen[0] && !seen[1]) return;
    const both = seen[0] && seen[1];
    const d = side === 0
      ? both ? `M${u} ${v}l1 1-1 1-1-1z` : seen[0] ? `M${u} ${v}v2l-1-1z` : `M${u} ${v}l1 1-1 1z`
      : side === 1
        ? both ? `M${u + 1} ${v + 1}l-1 1v2l1-1z` : seen[0] ? `M${u + 1} ${v + 1}l-1 1 1 1z` : `M${u} ${v + 2}v2l1-1z`
        : both ? `M${u - 1} ${v + 1}l1 1v2l-1-1z` : seen[0] ? `M${u - 1} ${v + 1}l1 1-1 1z` : `M${u} ${v + 2}v2l-1-1z`;
    const paint = `${paints[color]}${side ? `-${side + 1}` : ''}`;
    paths.set(paint, (paths.get(paint) ?? '') + d);
    l = Math.min(l, u - 1); r = Math.max(r, u + 1); t = Math.min(t, v); b = Math.max(b, v + 4);
  });
  const X = 0.866, Y = 0.5, pad = 2;
  const f = (n: number) => +n.toFixed(2);
  return {
    box: `${f(l * X - pad)} ${f(t * Y - pad)} ${f((r - l) * X + 2 * pad)} ${f((b - t) * Y + 2 * pad)}`,
    art: `<g class="cubes" transform="scale(${X} ${Y})">${[...paths].map(([p, d]) => `<path fill="var(--${p})" d="${d}"/>`).join('')}</g>`,
  };
}

const topicVars = ['engineering', 'systems', 'research', 'ideas'];
export const machineOf: Record<string, MachineName> = { engineering: 'gears', systems: 'monolith', research: 'interlock', ideas: 'reactor' };
export const paintsFor = (topic: string) => {
  const first = topicVars.indexOf(topic);
  return [0, 1, 2, 3].map((i) => topicVars[(first + i) % 4]).concat('concrete');
};

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619); return h >>> 0; };
const cache = new Map<string, ReturnType<typeof draw>>();

export function drawCover(name: MachineName, seed: string, topic: string) {
  const key = `${name}/${seed}/${topic}`;
  if (!cache.has(key)) {
    // The 6 is a salt: with it the four topic tiles get four different gear trains.
    let state = hash(`${seed}:${name}:6`);
    const pick: Pick = (options) => { state = Math.imul(state ^ (state >>> 15), 2246822519) >>> 0; return options[(state >>> 8) % options.length]; };
    cache.set(key, draw(machines[name].build(pick), paintsFor(topic)));
  }
  return cache.get(key)!;
}

/** The site's mark: one gear seen from above, in blocks, sharp at icon size. */
export const emblem = [
  '....###....',
  '.##.###.##.',
  '.#########.',
  '..#######..',
  '####...####',
  '####...####',
  '####...####',
  '..#######..',
  '.#########.',
  '.##.###.##.',
  '....###....',
].flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [`M${x} ${y}h1v1h-1z`] : []))).join('');
