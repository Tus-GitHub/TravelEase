// The landmark each city is known by, in simple shapes. Every one stands around its own origin, faces
// +z, and is 12 to 18 units tall, so the same model closes a city's road and marks its region's road
// at the crossroads.
import { CylinderGeometry, IcosahedronGeometry, LatheGeometry, PlaneGeometry, Shape, ShapeGeometry, TorusGeometry, Vector2 } from "three";

const turned = (points, sides = 18) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides);
/** An onion dome of radius 1, standing on y = 0. */
const ONION = [[0.86, 0], [1, 0.32], [0.98, 0.66], [0.8, 1.02], [0.5, 1.34], [0.2, 1.6], [0.05, 1.86], [0, 1.95]];
const onion = (r, sides) => turned(ONION.map(([a, y]) => [a * r, y * r]), sides);
/** The curved tower of a northern temple, height 1 and radius 1 at the foot. */
const SHIKHARA = [[1, 0], [0.98, 0.2], [0.9, 0.42], [0.76, 0.62], [0.56, 0.8], [0.34, 0.93], [0.24, 0.97]];

function shikhara(k, color, cap, x, y, z, r, h) {
  k.add(k.lit, turned(SHIKHARA.map(([a, b]) => [a * r, b * h]), 12), color, x, y, z);
  for (const t of [0.22, 0.42, 0.6, 0.76]) k.add(k.lit, new TorusGeometry(r * (1.02 - t * t * 0.95), r * 0.035, 5, 12).rotateX(Math.PI / 2), cap, x, y + h * t, z);
  k.add(k.lit, new CylinderGeometry(r * 0.42, r * 0.42, h * 0.05, 14), cap, x, y + h * 0.985, z);
  k.ball(r * 0.15, 0xf5b301, x, y + h * 1.05, z);
}
/** A small pavilion with a dome on four posts. */
function chhatri(k, r, color, roof, x, y, z) {
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) k.post(r * 0.12, r * 1.4, color, x + dx * r * 0.65, y + r * 0.7, z + dz * r * 0.65);
  k.box(r * 1.9, r * 0.14, r * 1.9, color, x, y + r * 1.45, z);
  k.add(k.lit, onion(r * 0.82, 12), roof, x, y + r * 1.5, z);
}
/** A dark pointed opening with a pale frame, on a wall that faces +z. */
function opening(k, w, h, frame, inside, x, y, z, turn = 0) {
  const out = 0.02;
  k.arch(w, h, frame, x + Math.sin(turn) * out, y, z + Math.cos(turn) * out, turn, k.lit);
  k.arch(w * 0.8, h * 0.95, inside, x + Math.sin(turn) * out * 2.5, y, z + Math.cos(turn) * out * 2.5, turn, k.lit);
}
const triangle = (points) => {
  const s = new Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return new ShapeGeometry(s);
};
/** A mountain with a white head. */
function peak(k, x, z, r, h, rock, snow, sides = 7, turn = 0) {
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

export const LANDMARKS = {
  /** The Taj Mahal. */
  Agra(k) {
    const marble = 0xfdf7ec;
    const shade = 0xe9dcc9;
    k.box(24, 1.3, 15, marble, 0, 0.65, -2);
    k.box(24.4, 0.2, 15.4, shade, 0, 1.3, -2);
    k.box(11.4, 6.2, 9, marble, 0, 4.4, -2);
    k.box(9, 6.2, 11, marble, 0, 4.4, -2);
    k.box(4.6, 7.4, 0.8, marble, 0, 5, 3.6);
    opening(k, 1.6, 3.3, shade, 0x9b8c84, 0, 1.4, 4);
    for (const x of [-3.6, 3.6]) for (const y of [1.6, 4.5]) opening(k, 0.62, 1.2, shade, 0xa99a90, x, y, 3.5);
    for (const side of [-1, 1]) for (const y of [1.6, 4.5]) opening(k, 0.55, 1.2, shade, 0xa99a90, side * 5.1, y, 2.5, side * 0.785);
    k.tower(2.75, 2.75, 1.7, marble, 0, 7.4, -2, 20);
    k.add(k.lit, onion(3.1, 24), marble, 0, 9, -2);
    k.post(0.07, 1.4, 0xd9a520, 0, 15.6, -2);
    for (const x of [-3.7, 3.7]) for (const z of [-5, 1.2]) chhatri(k, 1.05, marble, marble, x, 7.5, z);
    for (const x of [-11, 11]) for (const z of [-8.4, 4.4]) {
      k.tower(0.72, 0.5, 10.6, marble, x, 1.3, z, 12);
      for (const y of [4.6, 7.9, 11.2]) k.tower(0.86, 0.86, 0.2, shade, x, y, z, 12);
      chhatri(k, 0.52, marble, marble, x, 11.9, z);
    }
  },

  /** Hawa Mahal, the palace of winds. */
  Jaipur(k) {
    const pink = 0xd9735a;
    const deep = 0xb9523f;
    const trim = 0xffe8cc;
    const floors = [[18.4, 7], [18.4, 7], [15.8, 6], [10.6, 4], [5.4, 2]];
    floors.forEach(([width, bays], floor) => {
      const y = floor * 2.75;
      k.box(width, 2.75, 3, pink, 0, y + 1.375, -1.6);
      k.box(width + 0.3, 0.2, 3.3, trim, 0, y + 2.7, -1.6);
      for (let i = 0; i < bays; i++) {
        const x = (i - (bays - 1) / 2) * 2.6;
        // Half a tower stands out of the wall, with three latticed windows.
        k.add(k.lit, new CylinderGeometry(1.08, 1.08, 2.3, 8), floor % 2 ? pink : 0xe08a70, x, y + 1.2, -0.1);
        for (const a of [-0.785, 0, 0.785]) {
          const px = x + Math.sin(a) * 1.01;
          const pz = -0.1 + Math.cos(a) * 1.01;
          opening(k, 0.29, 0.95, trim, (i + floor) % 3 ? 0x7a2f28 : 0xffc070, px, y + 0.55, pz, a);
        }
        k.add(k.lit, new CylinderGeometry(1.2, 1.2, 0.12, 8), trim, x, y + 2.36, -0.1);
        if (floor === floors.length - 1 || Math.abs(x) > floors[floor + 1][0] / 2 - 0.4) {
          k.dome(0.95, pink, x, y + 2.42, -0.1);
          k.post(0.05, 0.7, 0xf5b301, x, y + 3.6, -0.1);
        }
      }
    });
    k.box(20, 0.5, 5, deep, 0, 0.1, -1);
  },

  /** The lighthouse at Alappuzha, with a houseboat in front of it. */
  Alappuzha(k) {
    k.within(5.2, 0, -5, 0, 1, () => {
      k.tower(2.6, 2.6, 0.6, 0xf2ead8, 0, 0, 0, 16);
      for (let i = 0; i < 6; i++) k.tower(1.75 - i * 0.13, 1.62 - i * 0.13, 2.1, i % 2 ? 0xf8f5ec : 0xc7372f, 0, 0.5 + i * 2.1, 0, 16);
      k.tower(1.5, 1.5, 0.25, 0xf8f5ec, 0, 13.1, 0, 16);
      k.post(0.7, 1.3, 0xffe08a, 0, 14, 0, k.glow);
      k.dome(0.95, 0xc7372f, 0, 14.6, 0);
    });
    k.within(-3.6, 0.1, 1.5, 0.32, 1, () => {
      const wood = 0x5a3823;
      const hull = turned([[0, 0], [0.7, 0.1], [1.15, 0.6], [1.25, 1]], 20);
      hull.scale(1.5, 1, 5.2);
      k.add(k.lit, hull, wood, 0, 0, 0);
      k.box(2.6, 0.12, 9, 0x8a5a2b, 0, 1, 0);
      const roof = new CylinderGeometry(1.75, 1.75, 6.6, 18, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2);
      k.add(k.lit, roof, 0xc79a5b, 0, 2, -0.4);
      k.box(3.3, 1.1, 6.3, 0xa87542, 0, 1.55, -0.4);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.box(0.06, 0.62, 0.95, 0xffe2a6, s * 1.66, 1.6, -2.7 + i * 1.5, 0, k.glow);
      for (let i = 0; i < 5; i++) k.add(k.lit, new TorusGeometry(1.78, 0.06, 5, 14, Math.PI), wood, 0, 2, -3.6 + i * 1.6);
      for (const s of [-1, 1]) k.post(0.05, 1.6, wood, s * 1.2, 1.9, 4);
      k.box(2.9, 0.1, 1.8, 0xc79a5b, 0, 2.75, 3.6);
    });
    for (const [x, z, h] of [[-10, -7, 9], [-7.5, -10, 11], [0.5, -9, 10], [10.5, -8, 9.5]]) palm(k, x, z, h, x > 0 ? -0.3 : 0.3);
  },

  /** The Chinese fishing nets of Fort Kochi. */
  Kochi(k) {
    const pole = 0x5a4632;
    const beam = (a, b, r) => {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const length = Math.hypot(...d);
      const g = new CylinderGeometry(r * 0.7, r, length, 6).rotateX(Math.PI / 2);
      g.rotateX(-Math.asin(d[1] / length)).rotateY(Math.atan2(d[0], d[2]));
      k.add(k.lit, g, pole, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    };
    const net = (x, z, turn, size) =>
      k.within(x, 0, z, turn, size, () => {
        for (const s of [-1, 1]) {
          beam([s * 1.6, 0, -2], [0, 8.6, 0.6], 0.2);
          beam([s * 1.2, 0, 1.4], [0, 8.6, 0.6], 0.14);
        }
        beam([0, 2.4, -5], [0, 8.6, 0.6], 0.1);
        beam([0, 8.6, 0.6], [0, 11.4, 6.2], 0.16);
        const top = [0, 11.4, 6.2];
        const corners = [[-4.6, 5.6, 2.4], [4.6, 5.6, 2.4], [4.6, 5.6, 10], [-4.6, 5.6, 10]];
        for (const c of corners) beam(top, c, 0.09);
        // The net hangs in a shallow bowl between the four tips.
        for (let i = 0; i <= 8; i++) for (const along of [0, 1]) {
          const u = i / 8;
          let before = null;
          for (let j = 0; j <= 6; j++) {
            const v = j / 6;
            const [a, b] = along ? [u, v] : [v, u];
            const at = [-4.6 + a * 9.2, 5.6 - Math.sin(a * Math.PI) * Math.sin(b * Math.PI) * 2.6, 2.4 + b * 7.6];
            if (before) beam(before, at, 0.028);
            before = at;
          }
        }
        for (let i = 0; i < 4; i++) k.leaf(0.36, 0x8d8478, 0, 2.2 - (i % 2) * 0.5, -5 - i * 0.35);
        k.box(4.6, 0.25, 5, 0x8a6a45, 0, 0.5, -1);
      });
    net(-7.4, -3.5, 0.32, 1.05);
    net(1, -7, 0, 1.25);
    net(9.4, -4, -0.36, 1);
  },

  /** Kandariya Mahadeva at Khajuraho: one great tower with smaller ones climbing up to it. */
  Khajuraho(k) {
    const stone = 0xd9a566;
    const cap = 0xb9834a;
    k.box(21, 2.2, 13, 0xc08d55, 0, 1.1, -1);
    k.box(21.6, 0.3, 13.6, stone, 0, 2.3, -1);
    k.box(12.5, 3, 9, stone, 0, 3.8, -1.6);
    for (let i = 0; i < 3; i++) k.box(12.9, 0.22, 9.4, cap, 0, 3 + i * 0.95, -1.6);
    shikhara(k, stone, cap, 0, 5, -3, 3.3, 12);
    for (const [x, z, r, h] of [[-2.7, -1.4, 1.5, 7.6], [2.7, -1.4, 1.5, 7.6], [0, 0.2, 1.7, 7.4], [-4.4, -2.6, 1.15, 5.2], [4.4, -2.6, 1.15, 5.2], [-1.9, 1.3, 1, 4.6], [1.9, 1.3, 1, 4.6], [-5, 0.8, 0.8, 3.2], [5, 0.8, 0.8, 3.2]]) shikhara(k, stone, cap, x, 5, z, r, h);
    k.box(4.4, 3.4, 3, stone, 0, 4, 3.6);
    opening(k, 0.95, 1.6, cap, 0x4a2a18, 0, 2.6, 5.1);
    for (let i = 0; i < 3; i++) k.box(5 - i * 1.3, 0.5, 3.4, i % 2 ? cap : stone, 0, 5.9 + i * 0.5, 3.6);
    k.ball(0.26, 0xf5b301, 0, 7.4, 3.6);
    for (let i = 0; i < 6; i++) k.box(4.2, 0.38, 0.55, 0xc08d55, 0, 2.05 - i * 0.38, 6 + i * 0.5);
  },

  /** Taj-ul-Masajid, Bhopal. */
  Bhopal(k) {
    const pink = 0xd98a72;
    const deep = 0xb9604c;
    const white = 0xfdf7ec;
    k.box(24, 0.8, 11, deep, 0, 0.4, -2);
    k.box(17, 5.6, 7, pink, 0, 3.6, -2.4);
    k.box(17.4, 0.35, 7.4, white, 0, 6.5, -2.4);
    k.box(5.2, 7.6, 1.4, pink, 0, 4.6, 1.2);
    k.box(5.5, 0.3, 1.7, white, 0, 8.4, 1.2);
    opening(k, 1.75, 3.6, white, 0x6e2f28, 0, 0.8, 1.9);
    for (const x of [-7, -4.6, 4.6, 7]) opening(k, 0.82, 2.4, white, 0x7f3a30, x, 0.8, 1.1);
    for (const x of [-7, -4.6, 4.6, 7]) opening(k, 0.4, 0.7, white, 0x7f3a30, x, 4.7, 1.1);
    for (const [x, r] of [[-5.6, 1.75], [0, 2.35], [5.6, 1.75]]) {
      k.tower(r * 0.86, r * 0.86, 0.9, white, x, 6.6, -3, 18);
      k.add(k.lit, onion(r, 20), white, x, 7.4, -3);
      k.post(0.06, 1, 0xd9a520, x, 7.4 + r * 2.1, -3);
    }
    for (const x of [-10.2, 10.2]) {
      k.tower(1.35, 1.1, 13.6, pink, x, 0.8, -1, 8);
      for (const y of [4.6, 8.8, 13]) k.tower(1.6, 1.6, 0.3, white, x, y, -1, 8);
      for (const y of [2, 6, 10]) opening(k, 0.34, 0.9, white, 0x7f3a30, x, y, 0.32);
      k.tower(0.9, 0.9, 1.1, white, x, 14.2, -1, 8);
      k.add(k.lit, onion(1.1, 14), white, x, 15.2, -1);
    }
  },

  /** The Gateway of India, Mumbai. */
  Mumbai(k) {
    const stone = 0xe0b06c;
    const line = 0xc08d4e;
    // Piers and lintel, so there is sky through the great arch.
    for (const s of [-1, 1]) {
      k.box(2.6, 9.4, 5, stone, s * 3.9, 4.7, -1.5);
      k.box(4.6, 6.6, 4.2, stone, s * 7.4, 3.3, -1.5);
      opening(k, 1.2, 3.1, line, 0x4b3826, s * 7.5, 0, 0.62);
      k.box(4.9, 0.3, 4.6, line, s * 7.4, 6.6, -1.5);
      for (let i = -1; i <= 1; i++) k.box(0.7, 0.6, 4.2, stone, s * 7.4 + i * 1.5, 7, -1.5);
      opening(k, 0.4, 0.9, line, 0x4b3826, s * 3.95, 6.9, 1.01);
    }
    k.box(10.4, 3, 5, stone, 0, 10.6, -1.5);
    k.box(5.4, 2.6, 4.8, stone, 0, 8.6, -1.5);
    k.arch(2.3, 4.6, 0x4b3826, 0, 0, -3.6, 0, k.lit);
    k.arch(2.05, 4.4, 0xffd9a0, 0, 0, -3.55);
    k.add(k.lit, new TorusGeometry(2.55, 0.26, 6, 20, Math.PI), line, 0, 5.7, 1.05);
    for (const y of [9.2, 12.1]) k.box(10.9, 0.3, 5.5, line, 0, y, -1.5);
    for (let i = -4; i <= 4; i++) k.box(0.62, 0.55, 5, stone, i * 1.18, 12.5, -1.5);
    for (const x of [-4.9, 4.9]) for (const z of [-3.6, 0.7]) {
      k.tower(0.72, 0.62, 3.6, stone, x, 11.2, z, 8);
      k.tower(0.88, 0.88, 0.24, line, x, 14.7, z, 8);
      k.add(k.lit, onion(0.72, 12), stone, x, 14.9, z);
    }
    k.box(22, 0.35, 9, 0xb9a58a, 0, 0.1, -0.5);
  },

  /** The church on the steps in Panaji, white with blue edges. */
  Panaji(k) {
    const white = 0xfdfbf4;
    const blue = 0x3f78a8;
    // Zigzag steps.
    for (let i = 0; i < 4; i++) {
      const w = 17 - i * 2.4;
      k.box(w, 1.15, 2.2, white, 0, 0.58 + i * 1.15, 6 - i * 2);
      k.box(w + 0.2, 0.14, 2.3, blue, 0, 1.18 + i * 1.15, 6 - i * 2);
      for (const s of [-1, 1]) for (let n = 0; n < 5; n++) k.box(0.55, 0.23, 0.5, 0xd8d2c4, s * (w / 2 - 1.2 - n * 0.55), 0.12 + i * 1.15 + n * 0.23, 7.2 - i * 2);
    }
    k.box(10.5, 7, 7, white, 0, 8, -5);
    for (const s of [-1, 1]) {
      k.box(2.9, 9, 3, white, s * 4.4, 9.1, -2.6);
      k.box(3.2, 0.25, 3.3, blue, s * 4.4, 9.4, -2.6);
      k.box(3.2, 0.25, 3.3, blue, s * 4.4, 13.5, -2.6);
      k.cone(1.9, 1.9, white, s * 4.4, 13.6, -2.6, 4, Math.PI / 4);
      opening(k, 0.52, 1.3, blue, 0x37506b, s * 4.4, 10.3, -1.1);
      opening(k, 0.5, 1.3, blue, 0x37506b, s * 4.4, 6.1, -1.1);
      k.box(0.12, 0.9, 0.12, blue, s * 4.4, 15.9, -2.6);
    }
    opening(k, 0.95, 2.2, blue, 0x6b3f26, 0, 4.6, -1.48);
    opening(k, 0.55, 1.2, blue, 0x37506b, 0, 8.8, -1.48);
    k.box(3.4, 6, 1.4, white, 0, 12.6, -2.6);
    k.box(3.8, 0.25, 1.7, blue, 0, 11.6, -2.6);
    k.arch(0.8, 1.2, 0x9bc7e6, 0, 12.4, -1.86);
    k.ball(0.5, 0xb98a2f, 0, 13.2, -1.7);
    k.add(k.lit, triangle([[-1.9, 0], [1.9, 0], [0, 1.6]]), white, 0, 15.6, -1.88);
    k.box(0.16, 1.4, 0.16, blue, 0, 17.6, -2.4);
    k.box(0.8, 0.16, 0.16, blue, 0, 17.8, -2.4);
    for (const [x, z, h] of [[-11.5, 1, 8], [11.5, 0, 9], [-9.5, -6, 10], [9.8, -7, 10.5]]) palm(k, x, z, h, x > 0 ? -0.2 : 0.2);
  },

  /** Kanchenjunga over the tea gardens, with the toy train. */
  Darjeeling(k) {
    peak(k, 0, -16, 13, 17, 0x7f8aa6, true, 6, 0.4);
    peak(k, -12, -19, 11, 12.5, 0x8c96b0, true, 7, 1);
    peak(k, 12, -18, 11.5, 13.5, 0x8c96b0, true, 6, 2);
    // Terraces of tea.
    for (let i = 0; i < 5; i++) {
      k.add(k.lit, new CylinderGeometry(12.5 - i * 2.2, 13.4 - i * 2.2, 0.95, 28), i % 2 ? 0x3f7f3c : 0x4f9444, 0, 0.45 + i * 0.95, -5);
      const r = 12.7 - i * 2.2;
      for (let a = 0; a < 22 - i * 3; a++) {
        const at = (a / (22 - i * 3)) * Math.PI - Math.PI / 2;
        k.add(k.lit, new IcosahedronGeometry(0.42, 0), a % 2 ? 0x5fa94d : 0x47893e, Math.sin(at) * r * 0.97, 1.05 + i * 0.95, -5 + Math.cos(at) * r * 0.97);
      }
    }
    // The train, on its way across.
    k.box(26, 0.14, 1.3, 0x7a6a58, 0, 0.12, 9.4);
    for (const z of [9, 9.8]) k.box(26, 0.1, 0.08, 0x4a4f5a, 0, 0.24, z);
    k.box(2.2, 1.1, 1, 0x2c5fa8, -6.6, 0.95, 9.4);
    k.box(0.9, 1.7, 1.05, 0x2c5fa8, -5.6, 1.25, 9.4);
    k.box(1.1, 0.12, 1.25, 0x1b2a44, -5.6, 2.15, 9.4);
    k.post(0.14, 0.8, 0x1b1a1d, -7.3, 1.8, 9.4);
    for (let i = 0; i < 3; i++) k.leaf(0.28 + i * 0.12, 0xf3f1ec, -7.1 + i * 0.5, 2.5 + i * 0.45, 9.4);
    for (let i = 0; i < 3; i++) {
      const x = -3.4 + i * 3.2;
      k.box(2.9, 1.5, 1.1, 0x2c5fa8, x, 1.15, 9.4);
      k.box(3, 0.14, 1.25, 0xf2ead8, x, 1.95, 9.4);
      for (let n = -1; n <= 1; n++) k.box(0.6, 0.5, 0.04, 0xffe7b0, x + n * 0.85, 1.35, 9.97, 0, k.glow);
    }
    for (const [x, z] of [[-11, 4], [11.6, 3], [-13, -2], [13, -3]]) pine(k, x, z, 6.5);
  },

  /** The Jagannath temple at Puri, with its wheel and flag. */
  Puri(k) {
    const stone = 0xe9dcc4;
    const cap = 0xc9b08a;
    k.box(23, 2, 14, 0xd8c39c, 0, 1, -2);
    for (let i = -7; i <= 7; i++) k.box(0.9, 0.6, 0.4, stone, i * 1.55, 2.3, 4.9);
    k.box(7.4, 3, 7, stone, 0, 3.5, -4);
    shikhara(k, stone, cap, 0, 5, -4, 3.5, 11.2);
    for (let a = 0; a < 8; a++) k.box(0.22, 8.2, 0.22, cap, Math.sin((a / 8) * Math.PI * 2) * 3.05, 8.4, -4 + Math.cos((a / 8) * Math.PI * 2) * 3.05);
    k.add(k.lit, new TorusGeometry(0.62, 0.1, 6, 18), 0x4a78a8, 0, 17.4, -4);
    for (let a = 0; a < 4; a++) k.add(k.lit, new CylinderGeometry(0.04, 0.04, 1.2, 5).rotateZ((a * Math.PI) / 4), 0x4a78a8, 0, 17.4, -4);
    k.post(0.05, 1.7, 0x5a3823, 0, 18.6, -4);
    k.add(k.glow, triangle([[0, 0], [2.4, -0.35], [0, -0.95]]), 0xd9382f, 0.02, 19.4, -4);
    k.add(k.glow, triangle([[0, -0.95], [2.4, -0.35], [0, 0]]).rotateY(Math.PI), 0xd9382f, 0.02, 19.4, -4.02);
    // The stepped halls in front.
    for (const [z, w, h] of [[1, 6, 4.4], [4.2, 4.6, 3]]) {
      k.box(w, 2.6, 3, stone, 0, 3.2, z);
      for (let i = 0; i < 5; i++) k.box(w * (1 - i * 0.17), h / 6, 3 * (1 - i * 0.17), i % 2 ? cap : stone, 0, 4.6 + (i * h) / 6, z);
      k.ball(0.28, 0xf5b301, 0, 4.7 + h, z);
    }
    opening(k, 0.9, 1.5, cap, 0x4a2a18, 0, 2, 5.72);
    for (const x of [-9, 9]) shikhara(k, stone, cap, x, 2, -2, 1.5, 6);
  },

  /** Elephant Falls near Shillong. */
  Shillong(k) {
    const rock = [0x4c5750, 0x5a665c, 0x424c47];
    for (let step = 0; step < 3; step++) {
      const y = step * 4.4;
      const z = -step * 3.4;
      for (let i = -4; i <= 4; i++) {
        const lift = ((i * 7 + step * 5) % 4) * 0.35 + 0.35;
        const x = i * 2.7;
        k.box(2.9, 4.4 + (Math.abs(i) > 1 ? lift + Math.abs(i) * 0.35 : 0), 4, rock[(i + step + 9) % 3], x, y + 2.2 + (Math.abs(i) > 1 ? (lift + Math.abs(i) * 0.35) / 2 : 0), z - 2);
        if (Math.abs(i) > 1) k.leaf(0.9 + lift, i % 2 ? 0x4f8a4a : 0x3b7443, x, y + 5.3 + Math.abs(i) * 0.3, z - 1);
      }
      // The water: a broad sheet with paler threads.
      const w = 4.6 - step * 0.7;
      k.box(w, 4.5, 0.16, 0xcfe6ee, 0, y + 2.25, z + 0.1, 0, k.glow);
      for (let i = 0; i < 5; i++) k.box(0.22, 4.5, 0.06, 0xffffff, (i - 2) * (w / 5.4), y + 2.25, z + 0.22, 0, k.glow);
      k.box(w + 0.4, 0.2, 3.4, 0xdff0f4, 0, y + 0.1, z + 1.4, 0, k.glow);
      for (let i = 0; i < 6; i++) k.add(k.glow, new IcosahedronGeometry(0.42, 1), 0xf4fafb, (i - 2.5) * (w / 5.5), y + 0.25, z + 0.7);
    }
    k.add(k.glow, new CylinderGeometry(6.4, 6.4, 0.1, 30), 0x9fcbd6, 0, 0.08, 4.6);
    for (const [x, z, r] of [[-5.4, 5, 0.9], [5.2, 6, 1.1], [-3.6, 8.6, 0.6], [6.4, 3, 0.8]]) k.leaf(r, 0x5a665c, x, 0.3, z);
    for (const [x, z, h] of [[-12.5, 0, 9], [12.8, 1, 10], [-10.6, 4.6, 7], [10.6, 5.4, 7.5], [-8, -12, 9], [8, -12, 9]]) pine(k, x, z < -10 ? -5 : z, h);
  },

  /** A hillside monastery of Gangtok under its prayer flags. */
  Gangtok(k) {
    const wall = 0xfbf3e2;
    const red = 0x9f2f2a;
    const gold = 0xe5a823;
    peak(k, 1, -17, 14, 18, 0x71809c, true, 6, 0.8);
    peak(k, -13, -19, 11, 12, 0x8491ab, true, 7, 0.2);
    k.box(22, 1.4, 12, 0x8a8f86, 0, 0.7, -1);
    [[15, 3.7], [11, 3.3], [6.4, 2.8]].reduce((y, [w, h], i) => {
      const d = 8 - i * 1.7;
      k.box(w, h, d, wall, 0, y + h / 2, -2);
      k.box(w + 0.1, 0.9, d + 0.1, red, 0, y + h - 0.5, -2);
      k.box(w + 1.7, 0.26, d + 1.7, gold, 0, y + h + 0.1, -2);
      k.box(w + 1, 0.3, d + 1, red, 0, y + h + 0.36, -2);
      const windows = Math.floor(w / 2.4);
      for (let n = 0; n < windows; n++) {
        const x = (n - (windows - 1) / 2) * 2.3;
        if (i === 0 && Math.abs(x) < 1.6) continue;
        k.box(1.25, 1.5, 0.08, 0x2f2430, x, y + h * 0.42, -2 + d / 2 + 0.03);
        k.box(1.55, 0.2, 0.3, gold, x, y + h * 0.42 + 0.85, -2 + d / 2 + 0.1);
        k.box(0.85, 1.1, 0.04, 0xffc468, x, y + h * 0.42, -2 + d / 2 + 0.08, 0, k.glow);
      }
      return y + h + 0.5;
    }, 1.4);
    k.cone(3.6, 1.7, gold, 0, 12.4, -2, 4, Math.PI / 4);
    k.ball(0.42, gold, 0, 14.3, -2);
    k.box(2.6, 2.9, 0.4, red, 0, 2.9, 2.2);
    k.box(1.9, 2.5, 0.2, 0x5a1f1c, 0, 2.7, 2.45);
    k.box(3.4, 0.3, 1.2, gold, 0, 4.5, 2.5);
    for (let i = 0; i < 4; i++) k.box(4.4, 0.35, 0.6, 0xb9b4a4, 0, 1.2 - i * 0.35, 5.2 + i * 0.6);
    // Prayer flags from the roof down to both sides.
    const cloth = [0x2f6fc0, 0xfaf7f0, 0xd9382f, 0x3c9a4e, 0xf2c12e];
    for (const s of [-1, 1]) {
      k.post(0.07, 7, 0x6b4426, s * 11.6, 3.5, 5);
      for (let i = 0; i < 17; i++) {
        const t = (i + 0.5) / 17;
        k.box(0.52, 0.62, 0.03, cloth[i % 5], s * (2.4 + 9.2 * t), 12.2 - 5.4 * t - Math.sin(t * Math.PI) * 1.5, 0.4 + 4.6 * t, 0, k.glow);
      }
    }
    for (const [x, z] of [[-14, 0], [14, -1], [-12.4, 7], [13, 7]]) pine(k, x, z, 6.5);
  },
};
