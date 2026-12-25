// Landmarks of the cities in the South, the East and the North East. See landmarks.mjs for how they stand.
import { CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import {
  archway, barrel, beam, boat, boulders, cable, chhatri, gopuram, house, mound, onion, opening, palm, peak, pennant, pine, prayerFlags, prism, shikhara, turned,
} from "./shapes.mjs";

const LIGHT = [0.3, 0.62];
const PAINT = [0xd9553c, 0x3f86b8, 0xf2b632, 0x3f9a6a, 0xe88aa0, 0xf6ead2];
const sheet = (k, w, d, x, z, color = 0x6fa9ba) => k.box(w, 0.06, d, color, x, 0.06, z, 0, k.glow);

/** A hill planted with tea, in rings. */
function teaHill(k, x, z, rx, h, rz, dark, light, rings = 6) {
  mound(k, rx, h, rz, dark, x, z);
  for (let i = 0; i < rings; i++) {
    const y = (0.12 + (i / rings) * 0.8) * h;
    const out = Math.sqrt(1 - (y / h) ** 2);
    k.add(k.lit, new TorusGeometry(1, 0.035, 4, 34).rotateX(Math.PI / 2).scale(rx * out, h * 0.9, rz * out), light, x, y, z);
  }
}
/** The ribbed, rounded spire of a temple in Assam. */
function beehive(k, x, y, z, r, h, color, rib) {
  k.add(k.lit, turned([[r, 0], [r * 1.03, h * 0.2], [r * 0.93, h * 0.45], [r * 0.7, h * 0.7], [r * 0.38, h * 0.88], [0, h * 0.96]], 16), color, x, y, z);
  for (let a = 0; a < 8; a++) {
    const at = (a / 8) * Math.PI * 2 + 0.2;
    const point = (out, up) => [x + Math.sin(at) * r * out, y + h * up, z + Math.cos(at) * r * out];
    beam(k, point(1.02, 0), point(1.05, 0.22), 0.1, rib);
    beam(k, point(1.05, 0.22), point(0.95, 0.46), 0.1, rib);
    beam(k, point(0.95, 0.46), point(0.71, 0.71), 0.1, rib);
    beam(k, point(0.71, 0.71), point(0.36, 0.89), 0.1, rib);
  }
  for (let i = 0; i < 3; i++) k.ball(r * (0.17 - i * 0.04), 0xf5b301, x, y + h * (0.98 + i * 0.075), z);
}

export const SOUTH_AND_EAST = {
  /** The Kamakhya temple above Guwahati. */
  Guwahati(k) {
    const brick = 0xb9583e;
    const cream = 0xf6e2b8;
    mound(k, 32, 7, 16, 0x4f8a4c, 0, -26);
    k.box(26, 1.4, 15, 0xa89a86, 0, 0.7, -3);
    for (let i = 0; i < 4; i++) k.box(6, 0.35, 0.7, 0xc9bca6, 0, 1.2 - i * 0.35, 4.9 + i * 0.7);
    k.box(10.4, 3.2, 9.4, cream, 0, 3, -5);
    k.box(10.8, 0.3, 9.8, brick, 0, 4.6, -5);
    beehive(k, 0, 4.6, -5, 4.3, 9.4, brick, 0xe0a24a);
    for (const [x, z, r, h] of [[-4.2, -1.6, 1.3, 3.2], [4.2, -1.6, 1.3, 3.2]]) beehive(k, x, 4.6, z, r, h, brick, 0xe0a24a);
    // The long hall in front, with a curved roof and small spires.
    k.box(6.4, 2.8, 6, cream, 0, 2.8, 1.6);
    barrel(k, 3.4, 6.4, brick, 0, 3.9, 1.6);
    opening(k, 0.9, 1.6, brick, 0x5a2a20, 0, 1.4, 4.64);
    for (const s of [-1, 1]) {
      opening(k, 0.42, 1.1, brick, 0x5a2a20, s * 2.2, 1.7, 4.64);
      k.box(5, 2.6, 5, cream, s * 9.8, 2.7, -3);
      beehive(k, s * 9.8, 4, -3, 2.2, 4.8, brick, 0xe0a24a);
      opening(k, 0.6, 1.3, brick, 0x5a2a20, s * 9.8, 1.4, -0.46);
    }
    pennant(k, 0, 16.2, -5, 1.9, 1, 0xd9382f);
    for (const [x, z, h] of [[-14.5, 2, 8], [14.6, 1, 9], [-16, -8, 11], [16, -9, 11]]) palm(k, x, z, h, x > 0 ? -0.2 : 0.2);
  },

  /** The great monastery of Tawang on its ridge. */
  Tawang(k) {
    const wall = 0xfbf4e4;
    const red = 0xa8362e;
    const gold = 0xf0b832;
    peak(k, -22, -50, 23, 27, 0x7486a4, true, 6, 0.3);
    peak(k, 4, -54, 25, 31, 0x6c7e9c, true, 7, 0.8);
    peak(k, 28, -50, 22, 25, 0x7a8ca8, true, 6, 0.1);
    const ridge = mound(k, 24, 7.4, 16, 0x5a8f50, 0, -10);
    const block = (x, z, w, h, d) => {
      const y = ridge(x, z) - 0.8;
      k.within(x, y, z, 0, 1, () => {
        k.box(w, h + 1.4, d, wall, 0, h / 2 - 0.7, 0);
        k.box(w + 0.1, 0.7, d + 0.1, red, 0, h - 0.4, 0);
        prism(k, w * 1.14, h * 0.34 + 0.5, d * 1.16, gold, 0, h, 0);
        const n = Math.max(1, Math.floor(w / 1.7));
        for (let i = 0; i < n; i++) for (let f = 0.7; f + 1.2 < h; f += 1.9) {
          k.box(0.8, 1, 0.06, 0x3a2430, (i - (n - 1) / 2) * 1.6, f + 0.5, d / 2 + 0.03);
          k.box(0.95, 0.14, 0.18, red, (i - (n - 1) / 2) * 1.6, f + 1.08, d / 2 + 0.06);
        }
      });
    };
    for (const [x, z, w, h, d] of [[-6, 2.4, 3.6, 2.2, 2.6], [6, 2.4, 3.6, 2.2, 2.6], [-10.4, 1, 3.6, 2.4, 2.8], [10.4, 1, 3.6, 2.4, 2.8], [-6.6, -1.6, 4, 2.6, 3], [6.6, -1.6, 4, 2.6, 3], [-15, -4, 4, 3, 3.4], [15, -4, 4, 3, 3.4], [-11, -6, 5, 3.4, 4], [11, -6, 5, 3.4, 4]]) block(x, z, w, h, d);
    // The assembly hall.
    k.within(0, 6.4, -8, 0, 1, () => {
      [[11, 4.2, 7], [7.6, 2.6, 5.4], [4, 1.8, 3.6]].reduce((y, [w, h, d], i) => {
        k.box(w, h + (i ? 0 : 2), d, wall, 0, y + h / 2 - (i ? 0 : 1), 0);
        k.box(w + 0.1, 0.8, d + 0.1, red, 0, y + h - 0.45, 0);
        k.box(w + 1.4, 0.3, d + 1.4, gold, 0, y + h + 0.12, 0);
        for (let n = -2; n <= 2; n++) if (Math.abs(n) * 1.7 < w / 2 - 0.6 && (i || n)) k.box(0.95, 1.1, 0.06, 0xffc468, n * 1.8, y + h * 0.42, d / 2 + 0.04, 0, k.glow);
        return y + h + 0.3;
      }, 0);
      k.cone(3.2, 1.5, gold, 0, 9.4, 0, 4, Math.PI / 4);
      k.ball(0.35, gold, 0, 11.2, 0);
      k.box(2.2, 2.6, 0.3, red, 0, 1.1, 3.6);
    });
    for (let i = 0; i < 18; i++) k.box(2.4, 0.5, 0.62, i % 2 ? 0xd9d0bc : 0xc9c0ae, 0, ridge(0, 5.8 - i * 0.55), 5.8 - i * 0.55);
    for (const s of [-1, 1]) {
      k.post(0.08, 8, 0x6b4426, s * 13, 4, 6);
      prayerFlags(k, [s * 1.6, 15.6, -6], [s * 13, 7.8, 6], 1.4, 20);
      for (const z of [4, 7.4]) pine(k, s * 17, z, 7);
    }
  },

  /** The Lingaraja temple at Bhubaneswar, among its many shrines. */
  Bhubaneswar(k) {
    const stone = 0xcf9a72;
    const cap = 0xa8744e;
    k.box(27, 1.4, 16, 0xbd8a64, 0, 0.7, -3);
    for (let i = -8; i <= 8; i++) if (Math.abs(i) > 1) k.box(1.2, 0.9, 0.5, stone, i * 1.6, 1.8, 4.8);
    const tower = (x, z, r, h, y = 1.4) => {
      k.box(r * 2.1, h * 0.2, r * 2.1, stone, x, y + h * 0.1, z);
      shikhara(k, stone, cap, x, y + h * 0.18, z, r, h * 0.82, LIGHT);
      if (r > 1.6) for (let a = 0; a < 8; a++) {
        const at = (a / 8) * Math.PI * 2 + 0.2;
        beam(k, [x + Math.sin(at) * r * 1.02, y + h * 0.2, z + Math.cos(at) * r * 1.02], [x + Math.sin(at) * r * 0.78, y + h * 0.7, z + Math.cos(at) * r * 0.78], r * 0.1, cap);
      }
    };
    tower(0, -6, 3.4, 15.4);
    // The porch, the dancing hall and the hall of offerings.
    for (const [z, w, h] of [[-1, 7, 4.2], [2.6, 4.8, 2.6]]) {
      k.box(w, 3, 3.6, stone, 0, 2.9, z);
      for (let i = 0; i < 6; i++) k.box(w * (1.04 - i * 0.15), h / 6.6, 3.8 * (1 - i * 0.13), i % 2 ? cap : stone, 0, 4.6 + (i * h) / 6.4, z);
      k.tower(0.6, 0.5, 0.5, cap, 0, 4.5 + h, z, 12);
      k.ball(0.24, 0xf5b301, 0, 5.2 + h, z);
    }
    opening(k, 0.85, 1.5, cap, 0x4a2a18, 0, 1.4, 4.44);
    for (const [x, z, r, h] of [[-6, -5, 1.6, 8], [6, -5, 1.6, 8], [-10.4, -6, 1.3, 6.4], [10.4, -6, 1.3, 6.4], [-6.6, 0.4, 1, 4.6], [6.6, 0.4, 1, 4.6], [-10, 1, 1.1, 5], [10, 1, 1.1, 5], [-12, 3.4, 0.7, 3], [12, 3.4, 0.7, 3]]) tower(x, z, r, h);
    pennant(k, 0, 17.6, -6, 2.3, 1.1, 0xd9382f);
    k.post(0.06, 2, 0x5a3823, 0, 17.2, -6);
  },

  /** The Victoria Memorial in Kolkata. */
  Kolkata(k) {
    const marble = 0xfbf7ee;
    const shade = 0xddd3c4;
    k.box(30, 1, 15, marble, 0, 0.5, -3);
    k.box(26, 5.4, 8.4, marble, 0, 3.7, -4);
    k.box(26.6, 0.36, 9, shade, 0, 6.5, -4);
    for (let i = -6; i <= 6; i++) if (Math.abs(i) > 1) {
      opening(k, 0.56, 1.7, shade, 0x9a9088, i * 1.72, 1.2, 0.24);
      k.box(0.24, 4.8, 0.3, shade, i * 1.72 + 0.86, 3.6, 0.3);
    }
    k.box(8, 6.6, 3, marble, 0, 4.3, 0.8);
    archway(k, 7, 6, 0.8, 1.8, 3, shade, 0, 1, 2.8, 0, true);
    k.box(3.8, 5, 0.1, 0x7a7068, 0, 3.4, 2.36);
    k.box(8.5, 0.4, 3.6, shade, 0, 7.6, 0.8);
    for (const s of [-1, 1]) {
      chhatri(k, 0.7, marble, marble, s * 3.3, 7.8, 1.4);
      k.box(4.6, 7.2, 4.6, marble, s * 12.4, 4.6, -2);
      k.box(5, 0.3, 5, shade, s * 12.4, 8.2, -2);
      opening(k, 0.9, 2.6, shade, 0x9a9088, s * 12.4, 1.6, 0.32);
      chhatri(k, 1.75, marble, marble, s * 12.4, 8.3, -2);
      sheet(k, 7, 5, s * 10, 7.4, 0x7fb2c0);
      k.box(7.6, 0.3, 0.3, marble, s * 10, 0.2, 10);
      k.box(7.6, 0.3, 0.3, marble, s * 10, 0.2, 4.8);
    }
    // The great dome, and the dark angel that turns with the wind.
    k.within(0, 0.6, 0, 0, 1, () => {
      k.tower(3.9, 3.9, 1, marble, 0, 6.6, -4, 24);
      k.tower(3.4, 3.4, 2.6, marble, 0, 7.6, -4, 24);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        k.post(0.2, 2.5, shade, Math.sin(a) * 3.65, 8.9, -4 + Math.cos(a) * 3.65);
      }
      k.tower(3.9, 3.9, 0.36, shade, 0, 10.2, -4, 24);
      k.add(k.lit, new SphereGeometry(3.4, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.05, 1), marble, 0, 10.5, -4);
      k.tower(0.8, 0.7, 1.1, marble, 0, 13.9, -4, 12);
      k.dome(0.8, marble, 0, 15, -4);
      k.cone(0.36, 1.5, 0x2f3338, 0, 15.7, -4, 7);
      for (const s of [-1, 1]) beam(k, [0, 16.7, -4], [s * 0.9, 17.5, -4.2], 0.14, 0x2f3338);
      k.ball(0.18, 0x2f3338, 0, 17.4, -4);
    });
  },

  /** The Cellular Jail at Sri Vijaya Puram: its wings meet at one tower. */
  "Sri Vijaya Puram"(k) {
    const wall = 0xe8c4a4;
    const roof = 0xa8604a;
    const pale = 0xfaeeda;
    const wing = (turn, length) =>
      k.within(0, 0, -5, turn, 1, () => {
        k.box(length, 8.4, 3.4, wall, 3 + length / 2, 4.2, 0);
        prism(k, 4.4, 1.5, length + 0.4, roof, 3 + length / 2, 8.4, 0, Math.PI / 2);
        for (let f = 0; f < 3; f++) {
          k.box(length, 0.22, 4.2, pale, 3 + length / 2, 2.8 + f * 2.8, 0.2);
          for (let i = 0; i < Math.floor(length / 1.6); i++) for (const s of [-1, 1]) {
            const x = 4 + i * 1.6;
            k.box(0.75, 1.5, 0.08, 0x4a3430, x, 1.3 + f * 2.8, s * 1.72);
            if (s > 0) k.box(0.16, 2.6, 0.16, pale, x + 0.8, 1.4 + f * 2.8, 2.1);
          }
        }
      });
    wing(-0.32, 14);
    wing(Math.PI + 0.32, 14);
    wing(0.62, 15);
    wing(Math.PI - 0.62, 15);
    k.tower(3.1, 2.9, 11.6, wall, 0, 0, -5, 14);
    for (const y of [2.8, 5.6, 8.6, 11.4]) k.tower(3.35, 3.35, 0.3, pale, 0, y, -5, 14);
    for (let f = 0; f < 3; f++) for (let i = -2; i <= 2; i++) opening(k, 0.42, 1.2, pale, 0x4a3430, Math.sin(i * 0.5) * 3.02, 0.7 + f * 2.85, -5 + Math.cos(i * 0.5) * 3.02, i * 0.5);
    for (let i = 0; i < 8; i++) k.post(0.14, 2, pale, Math.sin((i / 8) * 6.283) * 2.4, 12.6, -5 + Math.cos((i / 8) * 6.283) * 2.4);
    k.cone(3.6, 2.4, roof, 0, 13.6, -5, 14);
    k.post(0.06, 1.8, pale, 0, 16.6, -5);
    for (const [y, c] of [[17.2, 0xff8a1a], [16.85, 0xffffff], [16.5, 0x2f8a4a]]) k.box(1.5, 0.34, 0.04, c, 0.8, y, -5, 0, k.glow);
    // The flame that never goes out.
    k.box(2, 0.5, 2, pale, -6.6, 0.25, 6);
    k.tower(0.5, 0.7, 1.2, 0xb98a5a, -6.6, 0.5, 6, 10);
    k.cone(0.36, 1.1, 0xff8a2a, -6.6, 1.7, 6, 7);
    k.ball(0.26, 0xffd35a, -6.6, 1.95, 6, k.glow);
    for (const [x, z, h] of [[8.6, 6, 7], [12.4, 3.6, 9], [-12, 4, 9], [-9.4, 7.6, 6.5]]) palm(k, x, z, h, x > 0 ? -0.3 : 0.3);
  },

  /** The tea hills of Munnar. */
  Munnar(k) {
    const dark = 0x3f8a42;
    const light = 0x69b050;
    peak(k, 3, -62, 32, 26, 0x6c8a86, false, 7, 0.4);
    peak(k, -28, -58, 24, 19, 0x7a9890, false, 6, 0.9);
    teaHill(k, -17, -22, 17, 10.5, 13, dark, light, 9);
    teaHill(k, 17, -24, 18, 12, 14, 0x458f45, light, 9);
    teaHill(k, 0, -34, 20, 13.6, 13, 0x4b964a, 0x74ba58, 9);
    teaHill(k, -11.6, -2, 8.4, 4.6, 7.4, 0x4b964a, 0x74ba58, 7);
    teaHill(k, 12, -1, 9, 5, 7.6, dark, light, 7);
    // The old tea factory, now a museum.
    k.within(0, 0, -11, 0, 1, () => {
      k.box(11.6, 6, 6, 0xf6efe0, 0, 3, 0);
      prism(k, 7.4, 2, 12.4, 0x3f7f6a, 0, 6, 0, Math.PI / 2);
      for (let f = 0; f < 3; f++) for (let i = -4; i <= 4; i++) k.box(0.8, 0.95, 0.06, (i + f) % 3 ? 0x5a7a86 : 0xffd08a, i * 1.2, 1.2 + f * 1.8, 3.03);
      k.box(2, 2.4, 0.2, 0x7a4a2a, 0, 1.2, 3.1);
      k.tower(0.62, 0.45, 9.6, 0xb9634a, 7.4, 0, -1, 10);
      for (let i = 0; i < 3; i++) k.leaf(0.5 + i * 0.26, 0xf4f4f0, 7.6 + i * 0.7, 10.4 + i * 0.8, -1);
    });
    // Pickers with baskets between the rows.
    for (const [x, z, y, c] of [[-9.6, 4.2, 2.2, 0xd9382f], [-7.4, 3.4, 1.6, 0xf2b01e], [9.4, 5.2, 2.2, 0x8a4ab0], [12.4, 5.6, 2.2, 0x3f86b8]]) {
      k.tower(0.42, 0.24, 1.3, c, x, y, z, 8);
      k.ball(0.22, 0x6a4630, x, y + 1.5, z);
      k.tower(0.24, 0.34, 0.7, 0xc79a5b, x - 0.1, y + 0.7, z - 0.42, 8);
    }
    for (const [x, z, h] of [[-20, -8, 9], [21, -8, 9], [-6.4, -20, 9], [7, -21, 10]]) pine(k, x, z, h, 0x3a6d4c);
  },

  /** The Padmanabhaswamy temple at Thiruvananthapuram beside its tank. */
  Thiruvananthapuram(k) {
    const stone = 0xf0dcb0;
    const trim = 0xfff3d6;
    const gold = 0xf0b32e;
    const roof = 0xb5533a;
    // A broad gate tower that rises in seven steps.
    k.box(16, 3.6, 8, 0xcdb891, 0, 1.8, -5);
    k.box(16.6, 0.4, 8.6, trim, 0, 3.7, -5);
    opening(k, 1.4, 2.2, gold, 0x3a2418, 0, 0, -0.96);
    for (let i = 0; i < 7; i++) {
      const w = 14.2 - i * 1.05;
      const d = 7 - i * 0.55;
      const y = 3.9 + i * 1.6;
      k.box(w, 1.34, d, stone, 0, y + 0.67, -5);
      k.box(w + 0.6, 0.26, d + 0.5, trim, 0, y + 1.46, -5);
      const n = 9 - Math.floor(i / 2) * 2;
      for (let j = 0; j < n; j++) {
        const middle = j === (n - 1) / 2;
        k.box(middle ? 1.1 : 0.62, 1.02, 0.26, middle ? 0x4a3020 : (i + j) % 2 ? trim : 0xd9bd86, (j - (n - 1) / 2) * (w / n), y + 0.6, -5 + d / 2 + 0.06);
      }
    }
    barrel(k, 1.35, 7.2, stone, 0, 15.1, -5, Math.PI / 2);
    for (let i = -3; i <= 3; i++) {
      k.ball(0.27, gold, i * 1.05, 16.6, -5);
      k.cone(0.15, 0.9, gold, i * 1.05, 16.7, -5, 6);
    }
    // Cloisters with tiled roofs.
    for (const s of [-1, 1]) {
      k.box(9, 3, 5, trim, s * 13, 1.5, -5);
      prism(k, 6.4, 2, 9.8, roof, s * 13, 3, -5, Math.PI / 2);
      for (let i = 0; i < 5; i++) k.post(0.16, 2.6, 0x7a4a2a, s * (9.4 + i * 1.8), 1.3, -2);
    }
    // The temple tank, with steps.
    k.within(-9.4, 0, 5, 0, 1, () => {
      k.box(9.6, 0.5, 7, 0xcdb891, 0, 0.2, 0);
      k.box(8, 0.06, 5.4, 0x5f9fae, 0, 0.5, 0, 0, k.glow);
      k.box(1.4, 1.2, 1.4, trim, 0, 0.9, 0);
      k.cone(1.4, 0.9, roof, 0, 1.6, 0, 4, Math.PI / 4);
    });
    for (let i = 0; i < 5; i++) k.box(5, 0.2, 0.6, 0xe3cfa2, 0, 0.9 - i * 0.2, -0.4 + i * 0.6);
    for (const [x, z, h] of [[8.4, 5, 8], [12.6, 3, 9.5], [-15.6, 2, 9], [16.6, -1, 10], [-17.4, -7, 11]]) palm(k, x, z, h, x > 0 ? -0.2 : 0.2);
  },

  /** The towers of the Meenakshi temple at Madurai. */
  Madurai(k) {
    const body = 0xd98a68;
    gopuram(k, -6.6, -4, 8, 15.6, 8, body, PAINT);
    gopuram(k, 7, -8, 7.6, 15, 8, 0xc99a5a, PAINT);
    gopuram(k, -14.6, -20, 7, 15, 7, 0x8fae7a, PAINT);
    gopuram(k, 16.4, -24, 7, 15, 7, body, PAINT);
    k.box(40, 3, 1.4, 0xd9553c, 0, 1.5, -6);
    for (let i = -13; i <= 13; i++) k.box(0.74, 3, 1.44, 0xfaf3e4, i * 1.48, 1.5, -6);
    // The tank of the golden lotus, with its colonnade.
    k.within(5.4, 0, 3, 0, 1, () => {
      k.box(12, 0.5, 7.6, 0xcdb891, 0, 0.2, 0);
      k.box(10.4, 0.06, 6, 0x5a9a8a, 0, 0.5, 0, 0, k.glow);
      for (let i = 0; i < 9; i++) k.add(k.lit, new CylinderGeometry(0.9 - (i % 3) * 0.26, 0.3, 0.3, 8), i % 3 ? 0xf5c531 : 0xe5a823, 0, 0.7 + (i % 3) * 0.24, 0, i);
      k.cone(0.34, 1, 0xf5b301, 0, 1.4, 0, 8);
      for (let i = -3; i <= 3; i++) k.box(0.4, 2.4, 0.4, i % 2 ? 0xd9553c : 0xf6ead2, i * 1.8, 1.4, -3.6);
      k.box(12, 0.4, 1.2, 0xf6ead2, 0, 2.8, -3.6);
    });
    for (const [x, z, h] of [[-13, 3, 8], [14.6, 1, 9]]) palm(k, x, z, h, x > 0 ? -0.2 : 0.2);
  },

  /** The boathouse on the lake at Kodaikanal. */
  Kodaikanal(k) {
    peak(k, -20, -66, 26, 18, 0x7c9a94, false, 7, 0.4);
    peak(k, 16, -68, 30, 22, 0x6f8e8a, false, 6, 0.9);
    const hills = [[-28, -34, 19, 11, 18, 0x4a7f4c], [28, -34, 20, 12, 18, 0x437846], [0, -52, 32, 10, 13, 0x568b52]];
    const heights = hills.map(([x, z, rx, h, rz, color]) => mound(k, rx, h, rz, color, x, z));
    for (let i = 0; i < 26; i++) {
      const [x, z, rx, , rz] = hills[i % 3];
      const px = x + (((i * 13) % 17) / 17 - 0.5) * rx * 1.3;
      const pz = z + (((i * 7) % 11) / 11 - 0.1) * rz * 0.8;
      pine(k, px, pz, 7 + (i % 4), i % 2 ? 0x2f5d43 : 0x3a6d4c);
    }
    for (const [i, x, z, c] of [[0, -19, -21, 0xc7553d], [1, 19, -21, 0x4a78a0], [2, -5, -40.4, 0xc7553d], [2, 9, -40.8, 0x3f8f7a]]) house(k, x, heights[i](x, z) - 0.3, z, 4, 2.8, 3.4, 0xf6efe0, c);
    // The boathouse on its piles.
    k.within(4.4, 0, -9, -0.16, 1, () => {
      for (let i = -3; i <= 3; i++) for (const z of [-2.4, 2.8]) k.post(0.16, 1.6, 0x5a3823, i * 2, 0.6, z);
      k.box(14, 0.3, 7, 0x9a6a42, 0, 1.4, 0.2);
      k.box(11, 3.2, 4.4, 0xf6efe0, 0, 3.1, -0.6);
      prism(k, 6.4, 2.3, 12.4, 0xb9453c, 0, 4.7, -0.6, Math.PI / 2);
      prism(k, 4.6, 2.2, 5.4, 0xb9453c, 0, 4.7, 0);
      k.box(3.6, 3.2, 0.4, 0xf6efe0, 0, 3.1, 2);
      for (const x of [-4.2, -2.8, 2.8, 4.2]) k.box(0.95, 1.3, 0.06, 0xffd08a, x, 3.3, 1.63, 0, k.glow);
      k.box(1.4, 2.4, 0.1, 0x5a3823, 0, 2.7, 2.22);
      k.box(1.4, 1.6, 1.4, 0xf6efe0, 0, 7.2, -0.6);
      k.cone(1.4, 1.4, 0xb9453c, 0, 8, -0.6, 4, Math.PI / 4);
      for (let i = -6; i <= 6; i++) k.box(0.1, 0.9, 0.1, 0xf6efe0, i * 1.1, 2, 3.6);
      k.box(14, 0.1, 0.12, 0xf6efe0, 0, 2.45, 3.6);
    });
    for (const [x, z, t, c, top] of [[-8, -1, 1, 0xd9382f, 0xf6efe0], [-11, -9, 2.2, 0xf2b01e, 0], [-3.4, 3, 0.7, 0x3f86b8, 0], [12.6, -2, 2, 0x3c9a4e, 0xf6efe0], [-5, -20, 1.4, 0xf4efe2, 0]]) boat(k, x, z, t, 1.15, c, top);
  },

  /** The botanical garden at Ooty: its terraces, glasshouse and flower beds. */
  Ooty(k) {
    peak(k, -18, -60, 28, 20, 0x73918c, false, 7, 0.2);
    peak(k, 20, -62, 30, 24, 0x6a8a84, false, 6, 0.8);
    mound(k, 34, 9, 14, 0x4f8a4c, 0, -30);
    const petals = [0xe0566a, 0xf5c531, 0xf6f3ea, 0xb05ac0, 0xff8a3a];
    // Italian terraces, each edged with flowers.
    for (let i = 0; i < 4; i++) {
      const w = 28 - i * 3;
      const z = 3 - i * 3.4;
      k.box(w, 1.1 + i * 1.1, 3.6, i % 2 ? 0x5fa14a : 0x6cb055, 0, (1.1 + i * 1.1) / 2, z);
      for (let n = 0; n < Math.floor(w / 1.1); n++) {
        const x = (n - (Math.floor(w / 1.1) - 1) / 2) * 1.1;
        if (Math.abs(x) > 1.8) k.leaf(0.4, petals[(n + i) % 5], x, 1.25 + i * 1.1, z + 1.35);
      }
      for (let n = 0; n < 3; n++) k.box(3, 0.37, 0.5, 0xe3d9c4, 0, 0.2 + i * 1.1 + n * 0.37, z + 2.7 - n * 0.5);
    }
    for (const s of [-1, 1]) for (const [x, z] of [[8, -0.6], [5.6, -4]]) {
      const y = z > -2 ? 2.25 : 3.35;
      k.add(k.lit, new CylinderGeometry(1.5, 1.6, 0.2, 18), 0xf5c531, s * x, y, z);
      k.add(k.lit, new CylinderGeometry(1, 1.1, 0.3, 18), 0xe0566a, s * x, y + 0.1, z);
      k.leaf(0.5, 0x3b7443, s * x, y + 0.6, z);
    }
    // The glasshouse at the top.
    k.within(0, 4.4, -9.4, 0, 1, () => {
      const glass = 0xd3e8e6;
      const frame = 0xfdfbf4;
      k.box(17, 3.4, 5.4, glass, 0, 1.7, 0, 0, k.glow);
      barrel(k, 2.7, 17, glass, 0, 3.4, 0, Math.PI / 2, k.glow);
      k.box(5, 5, 6.6, glass, 0, 2.5, 0, 0, k.glow);
      barrel(k, 2.5, 6.6, glass, 0, 5, 0, 0, k.glow);
      for (let i = -6; i <= 6; i++) {
        k.box(0.13, 3.4, 5.5, frame, i * 1.4, 1.7, 0);
        k.add(k.lit, new TorusGeometry(2.72, 0.07, 4, 16, Math.PI), frame, i * 1.4, 3.4, 0, Math.PI / 2);
      }
      for (const z of [-3.3, 0, 3.3]) k.add(k.lit, new TorusGeometry(2.52, 0.09, 4, 16, Math.PI), frame, 0, 5, z);
      for (const x of [-2.5, -1.25, 0, 1.25, 2.5]) k.box(0.13, 5, 0.13, frame, x, 2.5, 3.34);
      for (const y of [0.1, 3.4]) k.box(17.2, 0.16, 5.6, frame, 0, y, 0);
      k.box(5.2, 0.16, 6.8, frame, 0, 5, 0);
      k.ball(0.3, frame, 0, 7.7, 3.2);
    });
    for (const [x, z, h] of [[-15.6, -6, 13], [15.8, -7, 14], [-13, -14, 13], [13.4, -14, 12], [-17, 3, 9], [17, 3, 9]]) pine(k, x, z, h);
  },

  /** The palace at Mysuru, lit along every edge. */
  Mysuru(k) {
    const stone = 0xe3d3bc;
    const pale = 0xfaf0dc;
    const red = 0xb5443f;
    const bulbs = (x0, x1, y, z, gap = 0.62) => {
      for (let x = x0; x <= x1 + 0.01; x += gap) k.box(0.13, 0.13, 0.13, 0xffe08a, x, y, z, 0, k.glow);
    };
    k.box(34, 0.8, 13, pale, 0, 0.4, -3);
    k.box(31, 5, 7, stone, 0, 3.3, -4);
    k.box(25, 3, 6.4, stone, 0, 7.3, -4.2);
    for (const [w, y, z] of [[31.6, 5.9, -4], [25.6, 8.9, -4.2]]) {
      k.box(w, 0.3, 7.4, pale, 0, y, z);
      bulbs(-w / 2, w / 2, y + 0.25, z + 3.7);
    }
    // The arcade of the public hall.
    for (let i = -3; i <= 3; i++) archway(k, 3, 5, 1, i ? 1 : 1.2, 2.5, pale, i * 3, 0.8, 0.4);
    k.box(21, 4.8, 0.1, 0x7a5044, 0, 3.2, -0.44);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) opening(k, 0.6, 1.8, pale, 0xffc774, s * (11.2 + i * 1.7), 1.6, -0.46);
    for (let i = -7; i <= 7; i++) opening(k, 0.44, 1.2, pale, i % 2 ? 0x7a5044 : 0xffc774, i * 1.6, 6.4, -0.96);
    // Red domes at the corners and along the roof.
    for (const [x, y, r] of [[-14, 6, 1.7], [14, 6, 1.7], [-10.4, 9, 1.45], [10.4, 9, 1.45], [-5.6, 9, 1.25], [5.6, 9, 1.25]]) {
      k.tower(r, r, r * 1.6, stone, x, y, -2.8, 8);
      for (const a of [-0.785, 0, 0.785]) opening(k, r * 0.24, r * 0.8, pale, 0x7a5044, x + Math.sin(a) * r * 0.95, y + 0.3, -2.8 + Math.cos(a) * r * 0.95, a);
      k.tower(r * 1.15, r * 1.15, 0.18, pale, x, y + r * 1.6, -2.8, 8);
      k.add(k.lit, onion(r, 14), red, x, y + r * 1.66, -2.8);
      k.post(0.05, 0.9, 0xf5b301, x, y + r * 3.8, -2.8);
    }
    // The tower with the golden dome.
    k.box(5, 5, 5, stone, 0, 11.4, -4);
    k.box(5.5, 0.3, 5.5, pale, 0, 13.9, -4);
    bulbs(-2.7, 2.7, 14.15, -1.3);
    bulbs(-2.5, 2.5, 11.4, -1.46);
    for (const x of [-1.5, 0, 1.5]) opening(k, 0.46, 1.4, pale, 0xffc774, x, 11.7, -1.48);
    for (const dx of [-2.1, 2.1]) for (const dz of [-2.1, 2.1]) k.add(k.lit, onion(0.55, 10), red, dx, 14, -4 + dz);
    k.tower(1.8, 1.7, 1.4, stone, 0, 14, -4, 8);
    k.add(k.lit, onion(1.9, 18), 0xf0b32e, 0, 15.3, -4);
    pennant(k, 0, 20, -4, 1.7, 1, 0xd9382f);
    k.post(0.05, 2, 0xf5b301, 0, 19.6, -4);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) palm(k, s * (9 + i * 4), 5.6 - i * 0.6, 5.6, s * -0.1);
  },

  /** The glasshouse of Lalbagh in Bengaluru. */
  Bengaluru(k) {
    const glass = 0xc9e4ea;
    const frame = 0xfdfbf4;
    const nave = (length, r, x, z, turn, wall) =>
      k.within(x, 0.6, z, turn, 1, () => {
        k.box(r * 2, wall, length, glass, 0, wall / 2, 0, 0, k.glow);
        barrel(k, r, length, glass, 0, wall, 0, 0, k.glow);
        const n = Math.round(length / 2.2);
        for (let i = 0; i <= n; i++) {
          const at = (i / n - 0.5) * length;
          k.add(k.lit, new TorusGeometry(r + 0.03, 0.1, 4, 18, Math.PI), frame, 0, wall, at);
          for (const s of [-1, 1]) k.box(0.18, wall, 0.18, frame, s * r, wall / 2, at);
        }
        for (const s of [-1, 1]) for (const up of [0, 0.5, 0.86]) k.box(0.12, 0.12, length, frame, s * r * Math.sqrt(1 - up * up) * 1.01, wall + r * up, 0);
        // The end wall, with its fan of bars.
        for (let i = 1; i < 6; i++) {
          const a = (i / 6) * Math.PI;
          beam(k, [0, wall, length / 2 + 0.08], [Math.cos(a) * r, wall + Math.sin(a) * r, length / 2 + 0.08], 0.07, frame);
        }
        for (let i = -2; i <= 2; i++) k.box(0.14, wall, 0.14, frame, i * r * 0.4, wall / 2, length / 2 + 0.08);
        k.box(r * 2, 0.24, 0.2, frame, 0, wall, length / 2 + 0.08);
      });
    k.box(36, 0.6, 15, 0xe3d3b8, 0, 0.3, -5);
    nave(32, 3.4, 0, -6, Math.PI / 2, 4);
    nave(15, 4.2, 0, -5, 0, 4.8);
    // The lantern over the crossing.
    k.box(4.4, 2, 4.4, glass, 0, 10.2, -6, 0, k.glow);
    for (const dx of [-2.2, 2.2]) for (const dz of [-2.2, 2.2]) k.box(0.2, 2.2, 0.2, frame, dx, 10.2, -6 + dz);
    k.box(4.9, 0.24, 4.9, frame, 0, 11.3, -6);
    k.cone(3.5, 1.9, 0x8ab4a8, 0, 11.4, -6, 4, Math.PI / 4);
    k.post(0.07, 1.4, frame, 0, 13.8, -6);
    k.box(2, 3, 0.2, 0x5a7a86, 0, 2, 2.66);
    const petals = [0xe0566a, 0xf5c531, 0xf6f3ea, 0xb05ac0, 0xff8a3a];
    for (const s of [-1, 1]) for (let ring = 0; ring < 3; ring++) {
      k.add(k.lit, new CylinderGeometry(3.9 - ring * 1.25, 4 - ring * 1.25, 0.3 + ring * 0.22, 26), [0x5fa14a, petals[0], petals[1]][ring], s * 9.6, 0.15 + ring * 0.12, 6.4);
      for (let i = 0; i < 12 - ring * 3; i++) {
        const a = (i / (12 - ring * 3)) * Math.PI * 2;
        k.leaf(0.32, petals[(i + ring) % 5], s * 9.6 + Math.sin(a) * (3.4 - ring * 1.2), 0.6 + ring * 0.24, 6.4 + Math.cos(a) * (3.4 - ring * 1.2));
      }
    }
    for (const [x, z, s] of [[-17, 1, 1.5], [17, 1, 1.5], [-13, -14, 2], [13, -14, 2]]) {
      k.post(0.3 * s, 4 * s, 0x5b3d28, x, 2 * s, z);
      for (const [dx, dy, r] of [[0, 5, 2], [-1.4, 4.2, 1.5], [1.5, 4.4, 1.5]]) k.leaf(r * s, dx ? 0x4f8a3e : 0x5f9a48, x + dx * s, dy * s, z);
    }
  },

  /** The stone chariot at Hampi, with boulders and the tower of the Virupaksha temple. */
  Hampi(k) {
    const stone = 0xc9a47c;
    const dark = 0xa07c58;
    const rocks = [0xd0a880, 0xb98f68, 0xc79a72];
    for (const [x, z, s] of [[-15, -8, 4.4], [16, -9, 4.8], [-23, -18, 7], [24, -20, 7.5], [-12.6, 5, 1.8], [13, 5, 2]]) boulders(k, x, z, s, rocks, 8);
    gopuram(k, 0, -22, 13, 19, 8, 0xf0dcb0, [0xe3c590, 0xfaf0d8, 0xd9b67c], 0xfff3d6, 0xc9a47c);
    k.within(0, 0, 2, -0.42, 1.18, () => {
      k.box(5.2, 0.5, 9, dark, 0, 0.25, 0);
      k.box(3.8, 0.8, 6.6, stone, 0, 2.1, -0.4);
      for (const s of [-1, 1]) for (const z of [-2.2, 1.4]) {
        k.add(k.lit, new CylinderGeometry(1.35, 1.35, 0.5, 20).rotateZ(Math.PI / 2), stone, s * 2.2, 1.8, z);
        k.add(k.lit, new TorusGeometry(1.1, 0.14, 5, 20).rotateY(Math.PI / 2), dark, s * 2.48, 1.8, z);
        k.add(k.lit, new TorusGeometry(0.5, 0.12, 5, 14).rotateY(Math.PI / 2), dark, s * 2.48, 1.8, z);
        for (let i = 0; i < 4; i++) k.add(k.lit, new CylinderGeometry(0.07, 0.07, 2.1, 5).rotateX((i * Math.PI) / 4), dark, s * 2.48, 1.8, z);
        k.ball(0.24, dark, s * 2.5, 1.8, z);
      }
      k.box(4.6, 0.3, 7.4, dark, 0, 2.7, -0.4);
      k.box(2.7, 2.8, 3.6, stone, 0, 4.2, -0.8);
      for (const x of [-1.7, 1.7]) for (const z of [-3, -0.8, 1.6]) {
        k.box(0.42, 2.8, 0.42, stone, x, 4.2, z);
        k.box(0.7, 0.3, 0.7, dark, x, 5.5, z);
      }
      k.box(1, 2, 0.1, 0x4a3426, 0, 3.9, 1.05);
      k.box(4.8, 0.4, 6.4, stone, 0, 5.8, -0.7);
      k.box(5.4, 0.2, 7, dark, 0, 6.1, -0.7);
      k.box(3.4, 0.8, 4.4, stone, 0, 6.6, -0.7);
      k.box(2.4, 0.7, 3.2, dark, 0, 7.3, -0.7);
      k.dome(1.1, stone, 0, 7.6, -0.7);
      k.ball(0.22, dark, 0, 8.8, -0.7);
      // The two small elephants that draw it.
      for (const s of [-1, 1]) {
        k.add(k.lit, new SphereGeometry(0.75, 10, 8).scale(0.75, 0.9, 1.25), stone, s * 1.05, 1.5, 4.1);
        k.ball(0.5, stone, s * 1.05, 1.9, 5.1);
        beam(k, [s * 1.05, 1.8, 5.5], [s * 1.05, 0.7, 5.8], 0.15, stone);
        for (const z of [3.5, 4.7]) for (const u of [-0.3, 0.3]) k.post(0.18, 0.9, stone, s * 1.05 + u, 0.8, z);
      }
    });
    // Pillars of the halls on both sides.
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        k.box(0.7, 4.2, 0.7, stone, s * 9, 2.1, -1 - i * 3.2);
        k.box(1.2, 0.4, 1.2, dark, s * 9, 4.3, -1 - i * 3.2);
      }
      k.box(1.5, 0.5, 11, stone, s * 9, 4.7, -5.8);
    }
  },

  /** The Kapaleeshwarar temple at Mylapore in Chennai, across its tank. */
  Chennai(k) {
    gopuram(k, 0, -8, 11.4, 17.4, 7, 0xf0c9a0, [0x3f86b8, 0xd9553c, 0xf2b632, 0x3f9a6a, 0xe88aa0, 0xf6ead2, 0x8a5ab0]);
    for (const s of [-1, 1]) {
      k.box(10, 3.6, 5, 0xf6e6c8, s * 11, 1.8, -8);
      for (let i = 0; i < 6; i++) k.box(0.9, 3.6, 5.06, 0xd9553c, s * (6.8 + i * 1.8), 1.8, -8);
      k.box(10.4, 0.36, 5.5, 0xf2b632, s * 11, 3.8, -8);
      for (let i = 0; i < 3; i++) {
        k.box(1.6, 1.1, 1.6, 0xf0c9a0, s * (8 + i * 3), 4.5, -7);
        k.dome(0.85, PAINT[(i + 1) % 5], s * (8 + i * 3), 5, -7);
        k.cone(0.12, 0.6, 0xf5b301, s * (8 + i * 3), 5.8, -7, 5);
      }
      // The tank reaches to both sides of the road.
      k.within(s * 9.6, 0, 3, 0, 1, () => {
        for (let i = 0; i < 3; i++) k.box(13 - i, 0.24, 9 - i, i % 2 ? 0xd9553c : 0xf6ead2, 0, 0.46 - i * 0.02, 0);
        k.box(10.4, 0.06, 6.6, 0x5a9a9a, 0, 0.62, 0, 0, k.glow);
      });
    }
    // The pavilion in the water.
    k.within(-9.6, 0.5, 3, 0, 1, () => {
      for (const x of [-1.2, 1.2]) for (const z of [-1.2, 1.2]) k.box(0.3, 2.2, 0.3, 0xf6ead2, x, 1.1, z);
      k.box(3.4, 0.3, 3.4, 0xf2b632, 0, 2.3, 0);
      k.dome(1.2, 0xf0c9a0, 0, 2.5, 0);
      k.cone(0.14, 0.8, 0xf5b301, 0, 3.6, 0, 6);
    });
    for (const [x, z, h] of [[-16.6, -2, 9], [16.8, -2, 9.5], [-15, -14, 11], [15, -14, 11]]) palm(k, x, z, h, x > 0 ? -0.2 : 0.2);
  },

  /** The submarine INS Kursura on the beach at Visakhapatnam, below Kailasagiri. */
  Visakhapatnam(k) {
    const hull = 0x2f3a44;
    const red = 0x9a3a30;
    const hill = mound(k, 34, 15, 18, 0x5a8f50, 27, -50);
    mound(k, 24, 9, 14, 0x68995a, 52, -44);
    // The ropeway up the hill.
    for (const s of [-0.7, 0.7]) {
      const line = cable(k, [4 + s, 3, -38], [26 + s, hill(26, -48) + 3, -48], 0.8, 0.07, 0x3a3f46, 6);
      const [x, y, z] = line(s > 0 ? 0.38 : 0.7);
      k.box(1.5, 1.4, 1.2, s > 0 ? 0xf2b01e : 0xd9382f, x, y - 1.2, z);
    }
    k.box(4, 3, 3, 0xf6efe0, 26, hill(26, -48) + 1, -48);
    k.within(0, 0, -1, -0.16, 1, () => {
      k.box(27, 0.5, 8.6, 0xc9c0ae, 0, 0.25, 0);
      for (let i = -3; i <= 3; i++) k.box(1.1, 2, 3.2, 0xb9b0a0, i * 3.4, 1.2, 0);
      const body = turned([[0, -13], [0.7, -12.6], [1.5, -10.6], [2.05, -7], [2.15, 0], [2.1, 6], [1.6, 10], [0.8, 12.4], [0, 13]], 20).rotateZ(-Math.PI / 2);
      k.add(k.lit, body, hull, 0, 3.6, 0);
      const keel = turned([[0, -11], [1.4, -10], [2.02, -6.8], [2.17, 0], [2.12, 6], [1.4, 9.8], [0, 11]], 20).rotateZ(-Math.PI / 2);
      k.add(k.lit, keel, red, 0, 3.42, 0);
      k.box(19, 0.5, 1.7, 0x3d4a55, 0.5, 5.8, 0);
      // The conning tower with its masts.
      k.add(k.lit, new CylinderGeometry(1, 1.15, 3.2, 14).scale(2.3, 1, 0.85), hull, 1, 7.3, 0);
      k.add(k.lit, new CylinderGeometry(1.05, 1.05, 0.24, 14).scale(2.3, 1, 0.85), 0x3d4a55, 1, 8.9, 0);
      for (let i = 0; i < 3; i++) k.box(0.55, 0.4, 0.06, 0xcfe6ee, 0.1 + i * 0.9, 8.1, 0.98);
      for (const [x, h] of [[0, 3.2], [0.8, 4.4], [1.8, 2.6]]) k.post(0.1, h, 0x4a5a66, x, 8.9 + h / 2, 0);
      k.box(0.3, 2.6, 3, 0x3d4a55, -11.4, 3.6, 0);
      k.box(1.4, 2.2, 0.24, 0x3d4a55, -11.6, 5, 0);
      for (let i = 0; i < 16; i++) k.box(0.05, 0.8, 0.05, 0x9aa6ae, -8 + i * 1.15, 6.4, 0.75);
      k.box(17.4, 0.05, 0.05, 0x9aa6ae, 0.6, 6.8, 0.75);
      // A stair for visitors.
      for (let i = 0; i < 7; i++) k.box(1.6, 0.16, 0.5, 0xf2b01e, -5, 0.8 + i * 0.7, 5.6 - i * 0.62);
      k.post(0.07, 5, 0xf4efe2, 10.6, 8, 0);
      for (const [y, c] of [[10, 0xff8a1a], [9.5, 0xffffff], [9, 0x2f8a4a]]) k.box(2.1, 0.5, 0.04, c, 11.7, y, 0, 0, k.glow);
    });
    for (const [x, z, h] of [[-13.6, 3, 8], [13.6, 4, 7.5]]) palm(k, x, z, h, x > 0 ? -0.3 : 0.3);
    for (const [x, z, t, c] of [[-17, -14, 1, 0xd9603c], [-10, -20, 2, 0x3f86b8]]) boat(k, x, z, t, 1.4, c);
  },
};
