/** Cover art: machines built from small cubes and drawn in isometric view, at build time, as SVG.
    An essay's address is the seed. It picks the machine, its dimensions and layout, and the order of the colors,
    so each cover is its own and never changes between builds. The essay's topic leads the colors.

    To add a machine: write a function that fills a Solid with cubes and list it in `machines`. */

import { topics } from '../site.config';

export type MachineName = 'interlock' | 'monolith' | 'gears' | 'reactor';
/** 0 is the essay's topic, 1 to 3 the other topics, 4 concrete. */
type Color = 0 | 1 | 2 | 3 | 4;
const { abs, max, hypot, cos, atan2, PI } = Math;

/** Repeatable dice: the same seed always throws the same numbers. */
class Dice {
  private state = 2166136261;
  constructor(seed: string) { for (const c of seed) this.state = Math.imul(this.state ^ c.codePointAt(0)!, 16777619) >>> 0; }
  private next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  }
  pick<T>(options: readonly T[]): T { return options[Math.floor(this.next() * options.length)]; }
  /** A whole number from a to b, both included. */
  int(a: number, b: number) { return a + Math.floor(this.next() * (b - a + 1)); }
  chance(p: number) { return this.next() < p; }
  shuffle<T>(list: readonly T[]): T[] {
    const l = [...list];
    for (let i = l.length - 1; i > 0; i--) { const j = this.int(0, i); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }
}

type Box = [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number];
class Solid {
  cubes = new Map<string, [x: number, y: number, z: number, color: Color]>();
  put(x: number, y: number, z: number, c: Color) { this.cubes.set(`${x},${y},${z}`, [x, y, z, c]); }
  has(x: number, y: number, z: number) { return this.cubes.has(`${x},${y},${z}`); }
  private each(b: Box, f: (x: number, y: number, z: number) => void) {
    for (let x = b[0]; x <= b[1]; x++) for (let y = b[2]; y <= b[3]; y++) for (let z = b[4]; z <= b[5]; z++) f(x, y, z);
  }
  box(b: Box, c: Color) { this.each(b, (x, y, z) => this.put(x, y, z, c)); }
  cut(b: Box) { this.each(b, (x, y, z) => this.cubes.delete(`${x},${y},${z}`)); }
}

/** Three frames locked through each other. No two are linked, yet none can leave. */
function interlock(d: Dice): Solid {
  const s = new Solid();
  const wall = d.pick([1, 2, 2, 3]), thick = wall === 1 ? d.int(1, 2) : d.int(0, 2);
  const long = d.int(8, 11), short = d.int(max(4, wall + thick + 1), long - wall - 1);
  const ends = d.pick(['plain', 'plain', 'capped', 'banded']), core = d.chance(0.45) ? d.int(1, max(1, short - wall - thick - 1)) : 0;
  const colors: Color[] = d.pick([[0, 1, 2], [0, 1, 2], [0, 4, 1], [4, 0, 1], [0, 0, 1]]);
  // Each frame lies in its own plane: along a, across b, and t through it.
  const place: ((a: number, b: number, t: number, c: Color) => void)[] = [
    (a, b, t, c) => s.put(a, b, t, c), (a, b, t, c) => s.put(t, a, b, c), (a, b, t, c) => s.put(b, t, a, c),
  ];
  place.forEach((put, i) => {
    for (let a = -long; a <= long; a++) for (let b = -short; b <= short; b++) {
      if (abs(a) <= long - wall && abs(b) <= short - wall) continue;
      const end = abs(a) > long - wall, corner = end && abs(b) > short - wall;
      const color = (ends === 'capped' && corner) || (ends === 'banded' && end) ? 3 : colors[i];
      for (let t = -thick; t <= thick; t++) put(a, b, t, color);
    }
  });
  if (core) s.box([-core, core, -core, core, -core, core], 3);
  return s;
}

/** A concrete tower with wings, windows and colored slabs. */
function monolith(d: Dice): Solid {
  const s = new Solid();
  const half = d.int(3, 5), top = d.int(18, 30);
  const setback = d.chance(0.4) ? d.int(10, top - 6) : 0;
  s.box([-half, half, -half, half, 0, top], 4);
  if (setback) for (const [a, b] of [[-half, 1 - half], [half - 1, half]]) { s.cut([a, b, -half, half, setback, top]); s.cut([-half, half, a, b, setback, top]); }
  const crown = setback ? half - 2 : half;

  // Wings leave the tower on two to four sides. The two that face the reader stay low.
  const order: Color[] = d.shuffle([0, 1, 2, 3]);
  const sides = d.shuffle([0, 1, 2, 3]).slice(0, d.int(2, 4));
  if (!sides.some((i) => i < 2)) sides[0] = d.int(0, 1);
  const style = d.pick(['grid', 'slots', 'bands'] as const);
  /** Boxes are given as: along the wing, across it, and up. */
  const lay = (side: number, [a, b, c, e, z0, z1]: Box, color: Color | null) => {
    const box: Box = side === 0 ? [a, b, c, e, z0, z1] : side === 1 ? [c, e, a, b, z0, z1] : side === 2 ? [-b, -a, c, e, z0, z1] : [c, e, -b, -a, z0, z1];
    if (color === null) s.cut(box); else s.box(box, color);
  };
  for (const side of sides) {
    const front = side < 2;
    const reach = d.int(4, 11), wide = d.int(2, half), high = front ? d.int(5, 11) : d.int(9, top - 5);
    const lift = d.chance(0.3) ? d.int(2, max(2, high - 5)) : 0; // a wing that hangs clear of the ground
    const end = half + reach;
    lay(side, [half + 1, end, -wide, wide, lift, high], 4);
    if (front) for (let i = 1 - wide; i < wide; i += 2) {
      if (style === 'grid') for (let z = lift + 2; z <= high - 3; z += 3) lay(side, [end, end, i, i, z, z + 1], null);
      if (style === 'slots') lay(side, [end, end, i, i, lift + 1, high - 3], null);
    }
    if (front && style === 'bands') for (let z = lift + 2; z <= high - 3; z += 3) lay(side, [end, end, 1 - wide, wide - 1, z, z], null);
    const slab = d.int(1, 2);
    lay(side, [half + 1, end + 1, -wide - 1, wide + 1, high - slab, high], order[side % 4]);
  }
  // windows on the two faces of the tower that the reader sees
  const from = d.int(11, 13), to = (setback || top) - 4;
  for (const side of [0, 1]) for (let i = 1 - half; i < half; i += 2) {
    if (style === 'slots') lay(side, [half, half, i, i, from, to], null);
    else for (let z = from; z <= to; z += 3) lay(side, [half, half, style === 'bands' ? 1 - half : i, style === 'bands' ? half - 1 : i, z, z + (style === 'grid' ? 1 : 0)], null);
  }
  const roof = d.int(1, 3);
  s.box([-crown - 1, crown + 1, -crown - 1, crown + 1, top - roof + 1, top], 0);
  const on = order.find((c) => c !== 0)!;
  const topping = d.pick(['mast', 'twin', 'steps', 'tank', 'none']), tall = d.int(3, 8);
  if (topping === 'mast') s.box([-1, 1, -1, 1, top + 1, top + tall], on);
  if (topping === 'twin') { s.box([-crown, 1 - crown, -crown, 1 - crown, top + 1, top + tall], on); s.box([crown - 1, crown, crown - 1, crown, top + 1, top + tall - 1], on); }
  if (topping === 'steps') for (let i = 1; i <= crown; i++) s.box([i - crown, crown - i, i - crown, crown - i, top + 2 * i - 1, top + 2 * i], i % 2 ? 4 : on);
  if (topping === 'tank') { s.box([-1, 1, -1, 1, top + 1, top + 2], 4); s.box([-crown, crown, -crown, crown, top + 3, top + 6], on); }
  if (d.chance(0.35)) s.box([-half - 4, half + 4 + d.int(0, 6), -half - 4, half + 4 + d.int(0, 6), -2, -1], d.pick([4, 4, 2]));
  return s;
}

/** Gears in mesh. Teeth come in fours, so any two wheels on one axis fit into each other. */
function gears(d: Dice): Solid {
  const s = new Solid();
  type Wheel = { x: number; y: number; z: number; r: number; phase: 0 | 1 };
  const size = () => d.pick([8, 8, 8, 12]), many = d.int(2, 5);
  const wheels: Wheel[] = [{ x: 0, y: 0, z: 0, r: size(), phase: 0 }];
  for (let tries = 0; wheels.length < many && tries < 60; tries++) {
    const old = d.pick(wheels), r = size(), [dx, dy] = d.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), far = old.r + r;
    const next: Wheel = { x: old.x + dx * far, y: old.y + dy * far, z: old.z, r, phase: old.phase ? 0 : 1 };
    const clear = wheels.every((w) => w === old || w.z !== next.z || hypot(w.x - next.x, w.y - next.y) > w.r + next.r + 1);
    const wide = [...wheels, next].map((w) => w.x - w.y), deep = [...wheels, next].map((w) => w.x + w.y);
    // Keep the train compact, so the cubes stay large enough to see.
    if (clear && max(...wide) - Math.min(...wide) <= 36 && max(...deep) - Math.min(...deep) <= 36) wheels.push(next);
  }
  const deck = d.int(7, 9);
  const upper = wheels.length < 5 && d.chance(0.5) ? d.pick(wheels) : undefined;
  if (upper) {
    const r = d.pick([8, 8, 12]);
    wheels.push({ ...upper, z: deck, r });
    if (d.chance(0.5)) { const [dx, dy] = d.pick([[-1, 0], [0, -1]]); wheels.push({ x: upper.x + dx * (r + 8), y: upper.y + dy * (r + 8), z: deck, r: 8, phase: upper.phase ? 0 : 1 }); }
  }
  const face = d.pick(['disc', 'spokes', 'holes', 'ring'] as const), thick = d.int(2, 4), hub = d.pick([1.6, 2.3]);
  const colors: Color[] = d.pick([[0, 1, 2, 3], [0, 1, 0, 2], [0, 4, 1, 2], [0, 1, 2, 4]]);
  wheels.forEach((w, i) => {
    const teeth = w.r, color = colors[i % colors.length];
    for (let x = -w.r - 1; x <= w.r + 1; x++) for (let y = -w.r - 1; y <= w.r + 1; y++) {
      const r = hypot(x, y), angle = atan2(y, x);
      if (r <= hub || r > w.r + (cos(teeth * angle + w.phase * PI) > -0.05 ? 0.6 : -1.4)) continue;
      const web = r > hub + 1 && r < w.r - 2.6;
      if (web && face === 'spokes' && abs(x) > 1 && abs(y) > 1) continue;
      if (web && face === 'holes' && cos(4 * angle + PI) > 0.45 && r > hub + 1.8) continue;
      if (web && face === 'ring' && abs(x) > 0 && abs(y) > 0) continue;
      for (let z = 0; z < (web ? max(1, thick - 2) : thick); z++) s.put(w.x + x, w.y + y, w.z + z, color);
    }
  });
  const cap = d.pick([2, 3, 1] as const);
  const shafts = new Map(wheels.map((w) => [`${w.x},${w.y}`, w]));
  for (const { x: cx, y: cy, z: cz } of shafts.values()) {
    const height = cz + thick + d.int(1, 7), foot = cz && !wheels.some((w) => w.x === cx && w.y === cy && w.z === 0) ? -d.int(0, 2) : 0;
    for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (hypot(x, y) <= hub) for (let z = foot; z < height; z++) s.put(cx + x, cy + y, z, z >= height - 2 ? cap : 4);
  }
  return s;
}

/** A core held inside a frame, with control rods. */
function reactor(d: Dice): Solid {
  const s = new Solid();
  const n = d.int(7, 10), tall = n + d.pick([0, 0, 2, 4, -2]), wall = n > 8 ? d.int(2, 3) : 2;
  const shell: Color = d.pick([4, 4, 0]), lead: Color = shell ? 0 : 1, corners: Color = d.pick([2, 3, shell]);
  const frame = (a: number, h: number, w: number, c: Color, ends: Color) => {
    for (let x = -a; x <= a; x++) for (let y = -a; y <= a; y++) for (let z = -h; z <= h; z++) {
      const sides = +(abs(x) > a - w) + +(abs(y) > a - w) + +(abs(z) > h - w);
      if (sides >= 2) s.put(x, y, z, sides === 3 ? ends : c);
    }
  };
  frame(n, tall, wall, shell, corners);
  // Walls on the far sides close the box behind the core. A cutaway takes the front post off.
  const back = d.pick(['open', 'floor', 'walls', 'both'] as const), low = wall - tall, high = tall - wall;
  if (back === 'floor' || back === 'both') s.box([wall - n, n - wall, wall - n, n - wall, -tall, -tall], 3);
  if (back === 'walls' || back === 'both') { s.box([-n, -n, wall - n, n - wall, low, high], 3); s.box([wall - n, n - wall, -n, -n, low, high], 3); }
  if (d.chance(0.55)) s.cut([n - wall + 1, n, n - wall + 1, n, low, d.chance(0.5) ? high : tall]);

  const r = d.int(max(3, n - wall - 3), n - wall - 1), h = Math.min(r, high - 1);
  const heart = d.pick(['frame', 'ball', 'diamond', 'rings', 'column', 'stack'] as const);
  if (heart === 'frame') { frame(r, h, d.pick([1, 2]), lead, lead); const c = d.int(1, max(1, r - 3)); s.box([-c, c, -c, c, -c, c], 2); }
  else for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = low; z <= high; z++) {
    const flat = hypot(x, y), far = hypot(x, y, z), belt = abs(z) <= 1;
    if (heart === 'ball' && far <= h + 0.4) s.put(x, y, z, belt ? 2 : lead);
    if (heart === 'diamond' && abs(x) + abs(y) + abs(z) <= h + 1) s.put(x, y, z, belt ? 2 : lead);
    if (heart === 'rings' && ((belt && abs(flat - r) < 1) || far <= max(2.3, r - 2.6))) s.put(x, y, z, flat > r - 1.1 ? 2 : lead);
    if (heart === 'column' && flat <= r - 1.6) s.put(x, y, z, (z - low) % 6 < 2 ? 2 : lead);
    if (heart === 'stack' && max(abs(x), abs(y)) <= r - 1 && (z - low) % 4 < 2) s.put(x, y, z, (z - low) % 8 < 4 ? lead : 2);
    if (heart === 'stack' && max(abs(x), abs(y)) <= 1) s.put(x, y, z, 4);
  }
  const hold = d.pick(['arms', 'none', 'rods', 'rods'] as const), thick = d.int(0, 1);
  const free = (x: number, y: number, z: number, c: Color) => { if (!s.has(x, y, z)) s.put(x, y, z, c); };
  if (hold === 'arms') for (let i = 1 - n; i < n; i++) for (let p = -thick; p <= thick; p++) for (let q = -thick; q <= thick; q++) { free(i, p, q, 1); free(p, i, q, 1); }
  // Control rods stand out of the top, each at its own height.
  if (hold === 'rods') {
    const step = d.pick([3, 4]), side = Math.floor((n - wall - 1) / step);
    for (let i = -side; i <= side; i++) for (let j = -side; j <= side; j++) {
      const end = tall + d.int(-3, 6), c: Color = d.pick([1, 1, 2]);
      for (let z = 0; z <= end; z++) for (const p of [0, thick]) for (const q of [0, thick]) free(i * step + p, j * step + q, z, z > end - 2 ? c : 4);
    }
  }
  return s;
}

const machines: Record<MachineName, (dice: Dice) => Solid> = { interlock, monolith, gears, reactor };

/** Draws a solid. Every triangle of the isometric grid keeps only the face nearest to the reader. */
function draw(solid: Solid, paints: string[]): { box: string; art: string } {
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

const cache = new Map<string, Cover>();
export type Cover = { machine: MachineName; box: string; art: string };

/** The cover of an essay. `machine` overrides the one that the seed would pick. */
export function coverOf(seed: string, topic: string, machine?: MachineName): Cover {
  const key = `${seed}/${topic}/${machine ?? ''}`;
  if (!cache.has(key)) {
    const dice = new Dice(seed);
    const drawn = dice.pick(Object.keys(machines) as MachineName[]), name = machine ?? drawn;
    const paints = [topic, ...dice.shuffle(Object.keys(topics).filter((t) => t !== topic)), 'concrete'];
    const solid = machines[name](dice);
    if (dice.chance(0.5)) solid.cubes = new Map([...solid.cubes.values()].map(([x, y, z, c]) => [`${y},${x},${z}`, [y, x, z, c]])); // its mirror image
    cache.set(key, { machine: name, ...draw(solid, paints) });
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
