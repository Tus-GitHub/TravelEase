// Shapes the landmarks share: domes, spires, gates, boats and trees.
import { CylinderGeometry, ExtrudeGeometry, LatheGeometry, PlaneGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2 } from "three";

export const turned = (points, sides = 18) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
/** An onion dome of radius 1, standing on y = 0. */
const ONION = [[0.86, 0], [1, 0.32], [0.98, 0.66], [0.8, 1.02], [0.5, 1.34], [0.2, 1.6], [0.05, 1.86], [0, 1.95]];
export const onion = (r, sides) => turned(ONION.map(([a, y]) => [a * r, y * r]), sides);
/** The curved tower of a northern temple, height 1 and radius 1 at the foot. */
const SHIKHARA = [[1, 0], [0.98, 0.2], [0.9, 0.42], [0.76, 0.62], [0.56, 0.8], [0.34, 0.93], [0.24, 0.97]];

export function shikhara(k, color, cap, x, y, z, r, h, rings = [0.22, 0.42, 0.6, 0.76]) {
  k.add(k.lit, turned(SHIKHARA.map(([a, b]) => [a * r, b * h]), 12), color, x, y, z);
  for (const t of rings) k.add(k.lit, new TorusGeometry(r * (1.02 - t * t * 0.95), r * 0.035, 5, 12).rotateX(Math.PI / 2), cap, x, y + h * t, z);
  k.add(k.lit, new CylinderGeometry(r * 0.42, r * 0.42, h * 0.05, 14), cap, x, y + h * 0.985, z);
  k.ball(r * 0.15, 0xf5b301, x, y + h * 1.05, z);
}
/** A small pavilion with a dome on four posts. */
export function chhatri(k, r, color, roof, x, y, z) {
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) k.post(r * 0.12, r * 1.4, color, x + dx * r * 0.65, y + r * 0.7, z + dz * r * 0.65);
  k.box(r * 1.9, r * 0.14, r * 1.9, color, x, y + r * 1.45, z);
  k.add(k.lit, onion(r * 0.82, 12), roof, x, y + r * 1.5, z);
}
/** A dark pointed opening with a pale frame, on a wall that faces +z. */
export function opening(k, w, h, frame, inside, x, y, z, turn = 0) {
  const out = 0.02;
  k.arch(w, h, frame, x + Math.sin(turn) * out, y, z + Math.cos(turn) * out, turn, k.lit);
  k.arch(w * 0.8, h * 0.95, inside, x + Math.sin(turn) * out * 2.5, y, z + Math.cos(turn) * out * 2.5, turn, k.lit);
}
export const triangle = (points) => {
  const s = new Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return new ShapeGeometry(s);
};
/** A mountain with a white head. */
export function peak(k, x, z, r, h, rock, snow, sides = 7, turn = 0) {
  k.cone(r, h, rock, x, 0, z, sides, turn);
  if (snow) k.cone(r * 0.46, h * 0.46, 0xfaf7f2, x, h * 0.555, z, sides, turn);
}
export function palm(k, x, z, h = 7, lean = 0.1) {
  for (let i = 0; i < 5; i++) k.add(k.lit, new CylinderGeometry(0.13, 0.17, h / 5 + 0.05, 6), 0x7c5a3a, x + lean * i * i * 0.08, (i + 0.5) * (h / 5), z);
  const top = x + lean * 1.6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const frond = new PlaneGeometry(2.7, 0.55, 3, 1);
    const p = frond.getAttribute("position");
    for (let n = 0; n < p.count; n++) {
      const along = p.getX(n) + 1.35;
      p.setY(n, p.getY(n) * (1.15 - along * 0.32));
      p.setZ(n, along * 0.22 - along * along * 0.24);
    }
    frond.translate(1.35, 0, 0).rotateX(-Math.PI / 2);
    frond.computeVertexNormals();
    // Both faces, so it is never a gap in the sky from below.
    const under = frond.clone();
    under.index.array.reverse();
    under.computeVertexNormals();
    k.add(k.lit, frond, i % 2 ? 0x3f8a43 : 0x56a04a, top, h, z, a);
    k.add(k.lit, under, 0x3f8a43, top, h, z, a);
  }
  for (const a of [0, 2, 4]) k.ball(0.16, 0x8a5a2b, top + Math.sin(a) * 0.22, h - 0.2, z + Math.cos(a) * 0.22);
}
export function pine(k, x, z, h = 5, color = 0x2f5d43) {
  k.post(h * 0.035, h * 0.3, 0x5b3d28, x, h * 0.15, z);
  for (let i = 0; i < 3; i++) k.cone(h * (0.24 - i * 0.055), h * 0.42, color, x, h * (0.18 + i * 0.21), z, 7, i);
}

/** A round stick from one point to another. */
export function beam(k, a, b, r, color, list = k.lit) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const length = Math.hypot(...d);
  const g = new CylinderGeometry(r * 0.7, r, length, 6).rotateX(Math.PI / 2);
  g.rotateX(-Math.asin(d[1] / length)).rotateY(Math.atan2(d[0], d[2]));
  k.add(list, g, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}
/** A cable hanging between two points, `sag` lower in the middle. Returns its height along the way. */
export function cable(k, a, b, sag, r, color, parts = 12) {
  const at = (t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t - (i === 1 ? Math.sin(t * Math.PI) * sag : 0));
  for (let i = 0; i < parts; i++) beam(k, at(i / parts), at((i + 1) / parts), r, color);
  return at;
}
/** A wall with an arch right through it. `half` is half the opening, `spring` where the curve begins. */
export function archway(k, w, h, d, half, spring, color, x, y, z, turn = 0, round = false) {
  const s = new Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-half, 0);
  s.lineTo(-half, spring);
  if (round) s.absarc(0, spring, half, Math.PI, 0, true);
  else {
    s.quadraticCurveTo(-half * 0.9, spring + half * 0.9, 0, spring + half * 1.45);
    s.quadraticCurveTo(half * 0.9, spring + half * 0.9, half, spring);
  }
  s.lineTo(half, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  k.add(k.lit, new ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -d / 2), color, x, y, z, turn);
}
/** A pitched roof; its triangle faces +z before it is turned. */
export function prism(k, w, h, d, color, x, y, z, turn = 0) {
  const s = new Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  k.add(k.lit, new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), color, x, y, z, turn);
}
/** Half a barrel lying on its flat side, along z before it is turned. */
export function barrel(k, r, length, color, x, y, z, turn = 0, list = k.lit) {
  k.add(list, new CylinderGeometry(r, r, length, 18, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2), color, x, y, z, turn);
}
/** A rounded hill, and how high it is at a point. */
export function mound(k, rx, h, rz, color, x, z) {
  k.add(k.lit, new SphereGeometry(1, 20, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(rx, h, rz), color, x, 0, z);
  return (px, pz) => h * Math.sqrt(Math.max(0, 1 - ((px - x) / rx) ** 2 - ((pz - z) / rz) ** 2));
}
export function house(k, x, y, z, w, h, d, wall, roof, turn = 0) {
  k.within(x, y, z, turn, 1, () => {
    k.box(w, h + 1, d, wall, 0, h / 2 - 0.5, 0);
    prism(k, w * 1.16, h * 0.55, d * 1.14, roof, 0, h, 0);
    for (const s of [-1, 1]) k.box(w * 0.2, h * 0.34, 0.05, 0xffd08a, s * w * 0.24, h * 0.52, d / 2 + 0.02, 0, k.glow);
  });
}
/** A flat triangle of cloth, seen from both sides. */
export function pennant(k, x, y, z, w, h, color) {
  k.add(k.glow, triangle([[0, h / 2], [0, -h / 2], [w, 0]]), color, x, y, z);
  k.add(k.glow, triangle([[0, h / 2], [w, 0], [0, -h / 2]]), color, x, y, z);
}
/** Coloured flags on a line between two points. */
export function prayerFlags(k, a, b, sag, count = 14) {
  const cloth = [0x2f6fc0, 0xfaf7f0, 0xd9382f, 0x3c9a4e, 0xf2c12e];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    k.box(0.5, 0.6, 0.03, cloth[i % 5], a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t, 0, k.glow);
  }
}
/** Steps down towards +z from (y, z), the width of a riverside. */
export function ghat(k, w, steps, rise, run, color, edge, x, y, z) {
  for (let i = 0; i < steps; i++) {
    const top = y - i * rise;
    k.box(w, top, run, i % 2 ? color : edge, x, top / 2, z + (i + 0.5) * run);
  }
}
export function boat(k, x, z, turn, size, color, canopy = 0) {
  k.within(x, 0.05, z, turn, size, () => {
    const hull = turned([[0, 0], [0.5, 0.06], [0.85, 0.35], [0.95, 0.62]], 14);
    hull.scale(1, 1, 3.6);
    k.add(k.lit, hull, color, 0, 0, 0);
    k.box(1.25, 0.06, 4.6, 0xc79a5b, 0, 0.5, 0);
    if (canopy) {
      for (const u of [-0.6, 0.6]) for (const v of [-1.2, 1.2]) k.post(0.04, 1.3, 0x5a3823, u, 1.15, v);
      prism(k, 1.7, 0.45, 3, canopy, 0, 1.75, 0);
    }
  });
}
/** A round tower of a fort, with its teeth. */
export function bastion(k, r, h, color, edge, x, y, z) {
  k.tower(r * 1.14, r, h, color, x, y, z, 14);
  k.tower(r * 1.1, r * 1.1, h * 0.06, edge, x, y + h * 0.9, z, 14);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    k.box(r * 0.42, r * 0.42, r * 0.2, color, x + Math.sin(a) * r, y + h + r * 0.18, z + Math.cos(a) * r, a);
  }
}
/** The gate tower of a southern temple: storeys of painted figures under a barrel roof. */
export function gopuram(k, x, z, w, h, floors, body, paint, trim = 0xf5e6c8, stone = 0xb9a283) {
  const d = w * 0.62;
  const base = h * 0.22;
  k.box(w, base, d, stone, x, base / 2, z);
  k.box(w * 1.05, h * 0.02, d * 1.07, trim, x, base, z);
  opening(k, w * 0.11, base * 0.6, trim, 0x2f2018, x, 0, z + d / 2);
  for (const s of [-1, 1]) for (const u of [0.24, 0.4]) k.box(w * 0.05, base * 0.8, 0.2, trim, x + s * w * u, base * 0.45, z + d / 2 + 0.05);
  const each = (h * 0.64) / floors;
  for (let i = 0; i < floors; i++) {
    const t = i / floors;
    const fw = w * (0.9 - 0.42 * t);
    const fd = d * (0.9 - 0.4 * t);
    const y = base + i * each;
    k.box(fw, each * 0.84, fd, body, x, y + each * 0.42, z);
    k.box(fw * 1.05, each * 0.18, fd * 1.08, trim, x, y + each * 0.9, z);
    const n = t < 0.4 ? 9 : 7;
    for (let j = 0; j < n; j++) {
      const mid = j === (n - 1) / 2;
      k.box((fw / n) * (mid ? 0.7 : 0.52), each * 0.66, 0.24, mid ? 0x3a2418 : paint[(i * 2 + j) % paint.length], x + (j - (n - 1) / 2) * (fw / n), y + each * 0.36, z + fd / 2 + 0.07);
    }
    for (const s of [-1, 1]) for (let j = -1; j <= 1; j++) k.box(0.24, each * 0.62, fd * 0.16, paint[(i + j + 4) % paint.length], x + s * (fw / 2 + 0.07), y + each * 0.36, z + j * fd * 0.28);
  }
  const top = base + h * 0.64;
  const r = d * 0.27;
  barrel(k, r, w * 0.5, paint[0], x, top, z, Math.PI / 2);
  for (const s of [-1, 1]) k.add(k.lit, new TorusGeometry(r, r * 0.16, 5, 14, Math.PI), trim, x + s * w * 0.25, top, z, Math.PI / 2);
  for (let i = -2; i <= 2; i++) {
    k.ball(w * 0.022, 0xf5b301, x + i * w * 0.1, top + r + w * 0.015, z);
    k.cone(w * 0.012, w * 0.07, 0xf5b301, x + i * w * 0.1, top + r + w * 0.03, z, 5);
  }
}
/** Rough boulders in a heap. */
export function boulders(k, x, z, size, colors, count = 7) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4;
    const out = i ? size * (0.5 + (i % 3) * 0.32) : 0;
    const r = size * (0.95 - i * 0.07);
    k.leaf(r, colors[i % colors.length], x + Math.sin(a) * out, r * 0.62 + (i % 3 === 2 ? size * 0.75 : 0), z + Math.cos(a) * out * 0.7);
  }
}
