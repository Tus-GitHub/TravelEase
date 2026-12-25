// Landmarks of the cities in the North. See landmarks.mjs for how they stand.
import { CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import {
  archway, bastion, beam, boat, boulders, cable, chhatri, ghat, house, mound, onion, opening, peak, pennant, pine, prayerFlags, prism, shikhara, triangle, turned,
} from "./shapes.mjs";

const LIGHT = [0.3, 0.62];
/** Wooded hills around a lake, with houses on their slopes. */
function hillTown(k, hills, roofs, homes) {
  const heights = hills.map(([x, z, rx, h, rz, color]) => mound(k, rx, h, rz, color, x, z));
  homes.forEach(([hill, u, v, size = 1], i) => {
    const [x, z, rx, , rz] = hills[hill];
    const px = x + u * rx;
    const pz = z + v * rz;
    house(k, px, heights[hill](px, pz) - 0.3, pz, 2.6 * size, 1.9 * size, 2.2 * size, i % 3 ? 0xf6efe0 : 0xe9d3a8, roofs[i % roofs.length], (i % 3) * 0.25 - 0.25);
  });
  return heights;
}
/** A low, wide river or tank inside the landmark's own ground. */
const sheet = (k, w, d, x, z, color = 0x6fa9ba) => k.box(w, 0.06, d, color, x, 0.06, z, 0, k.glow);

function camel(k, x, z, turn, size) {
  const hide = 0xb98a54;
  k.within(x, 0, z, turn, size, () => {
    k.add(k.lit, new SphereGeometry(1, 10, 8).scale(1.35, 0.8, 0.7), hide, 0, 2.5, 0);
    k.add(k.lit, new SphereGeometry(0.62, 10, 8), hide, 0, 3.3, 0);
    k.box(1.3, 0.5, 1.5, 0xc7372f, 0, 2.95, 0);
    for (const u of [-0.85, 0.85]) for (const v of [-0.36, 0.36]) k.post(0.13, 2.1, hide, u, 1.05, v);
    beam(k, [1.1, 2.5, 0], [2.1, 4, 0], 0.26, hide);
    k.add(k.lit, new SphereGeometry(0.36, 8, 6).scale(1.5, 0.85, 0.8), hide, 2.4, 4.1, 0);
  });
}

export const NORTH = {
  /** India Gate, with the empty canopy behind it. */
  Delhi(k) {
    const stone = 0xe5bd80;
    const line = 0xc49a5c;
    k.box(20, 0.5, 10, 0xc98d66, 0, 0.25, 0);
    k.box(13.4, 0.6, 7, stone, 0, 0.7, 0);
    archway(k, 11, 11.4, 4.4, 2.35, 6.6, stone, 0, 0.9, 0, 0, true);
    k.add(k.lit, new TorusGeometry(2.55, 0.2, 6, 20, Math.PI), line, 0, 7.5, 2.25);
    for (const s of [-1, 1]) {
      k.box(2.6, 0.24, 0.3, line, s * 3.95, 7.4, 2.3);
      opening(k, 0.62, 2.3, line, 0x6e5236, s * 3.95, 1, 2.2);
      k.ball(0.55, line, s * 3.95, 9.6, 2.1);
    }
    k.box(11.7, 0.45, 5.1, line, 0, 11.4, 0);
    k.box(10, 1.3, 4, stone, 0, 12.3, 0);
    k.box(10.5, 0.3, 4.5, line, 0, 13, 0);
    k.box(6.4, 0.9, 3.2, stone, 0, 13.6, 0);
    k.box(4.2, 0.6, 2.6, stone, 0, 14.3, 0);
    k.tower(1, 1.5, 0.55, line, 0, 14.6, 0, 16);
    k.ball(0.22, 0xff9a3c, 0, 1.9, 0.6, k.glow);
    for (const s of [-1, 1]) {
      sheet(k, 5, 26, s * 13, -6);
      for (let i = 0; i < 4; i++) {
        k.post(0.07, 4, 0x3a3f4a, s * 8.4, 2, 5 - i * 5);
        k.ball(0.24, 0xffe2a6, s * 8.4, 4.1, 5 - i * 5, k.glow);
      }
    }
  },

  /** The ghats of Varanasi, crowded up from the river. */
  Varanasi(k) {
    const shades = [0xe0a868, 0xd98468, 0xf0d9a8, 0xc9705a, 0xe9c08a];
    ghat(k, 27, 9, 0.52, 1.15, 0xd8b98c, 0xc7a375, 0, 4.7, -1.5);
    const heights = [7.4, 9, 6.4, 8.2, 10, 6.8, 8.6];
    heights.forEach((h, i) => {
      const x = (i - 3) * 3.9;
      k.box(3.8, h, 5, shades[i % 5], x, 4.5 + h / 2, -5);
      k.box(4, 0.3, 5.3, 0xf7ead0, x, 4.5 + h, -5);
      for (let y = 1; y + 2 < h; y += 2.3) for (const s of [-0.9, 0.9]) opening(k, 0.42, 0.95, 0xf7ead0, (i + Math.round(y)) % 3 ? 0x6a3a2c : 0xffc070, x + s, 4.6 + y, -2.48);
    });
    shikhara(k, 0xc7503c, 0xf5b301, -8.4, 4.4, -2.6, 1.6, 9.5, LIGHT);
    shikhara(k, 0xf3e6d0, 0xd9a520, 2.2, 4.4, -2.4, 1.9, 11.4, LIGHT);
    shikhara(k, 0xd9803c, 0xf5b301, 9.4, 4.4, -2.6, 1.4, 8, LIGHT);
    pennant(k, 2.2, 16.6, -2.4, 1.7, 1, 0xff7a1a);
    // Parasols of woven bamboo on the steps.
    for (const [x, z, y] of [[-9, 3, 2.7], [-4.5, 5.4, 1.6], [0, 2.4, 3.1], [5, 5, 1.9], [9.6, 2.8, 2.9], [-7, 7, 1.1], [8, 7.2, 1]]) {
      k.post(0.05, 2, 0x5a3823, x, y + 0.9, z);
      k.cone(1.35, 0.5, 0xe0b45c, x, y + 1.8, z, 12);
    }
    for (let i = 0; i < 6; i++) k.ball(0.13, 0xffb347, -10 + i * 4, 0.9 + (i % 2) * 0.5, 8.3, k.glow);
    for (const [x, z, t] of [[18, 9, 0.5], [21, 2, 1.2], [17.5, 15, 0.2]]) boat(k, x, z, t, 1.1, 0x4a7aa0);
  },

  /** The City Palace of Udaipur along Lake Pichola, with the Lake Palace on its island. */
  Udaipur(k) {
    const cream = 0xf6e7c8;
    const line = 0xd9b98a;
    k.box(110, 1.2, 20, 0x9aa565, 0, 0.6, -34);
    ghat(k, 46, 4, 0.36, 0.7, 0xe9d3ac, line, -5, 1.5, -24);
    k.within(-5, 1.2, -27, 0.08, 1.3, () => {
      k.box(28, 6.4, 5, cream, 0, 3.2, -2);
      k.box(22, 3, 4.6, cream, 0, 7.9, -2.3);
      k.box(11, 3, 4.2, cream, 0, 10.7, -2.6);
      for (const [w, y] of [[28.3, 3.2], [28.4, 6.4], [22.4, 9.4], [11.4, 12.2]]) k.box(w, 0.26, 5.4, line, 0, y, -2);
      for (let i = -6; i <= 6; i++) for (const y of [0.9, 4]) if (Math.abs(i) > 1 || y > 2) opening(k, 0.46, 1.1, line, (i + Math.round(y)) % 3 ? 0x7a5a48 : 0xffc774, i * 2, y, 0.52);
      for (let i = -4; i <= 4; i++) opening(k, 0.42, 1, line, i % 2 ? 0x7a5a48 : 0xffc774, i * 2.1, 6.9, 0.02);
      for (let i = -1; i <= 1; i++) {
        opening(k, 0.95, 2, line, 0x5c3f34, i * 2.4, 0, 0.6);
        opening(k, 0.5, 1, line, 0xffc774, i * 2.4, 9.7, -0.48);
      }
      for (const [x, h] of [[-13.4, 9.4], [13.4, 9.4], [-7, 11], [7, 11]]) {
        k.tower(1.5, 1.35, h, cream, x, 0, 0.3, 8);
        for (const y of [0.35, 0.68, 0.97]) k.tower(1.7, 1.7, 0.24, line, x, h * y, 0.3, 8);
        for (const y of [0.42, 0.75]) opening(k, 0.4, 0.95, line, 0xffc774, x, h * y, 1.72);
        chhatri(k, 1.15, cream, cream, x, h + 0.2, 0.3);
      }
      for (const x of [-3.6, 0, 3.6]) chhatri(k, 0.95, cream, 0xf0dcb4, x, 12.4, -2.6);
    });
    // The palace that seems to float.
    k.within(9.6, 0, -9, -0.12, 0.62, () => {
      k.box(19, 3.4, 8, 0xfffaf0, 0, 1.7, 0);
      k.box(9, 2, 6, 0xfffaf0, 0, 4.4, 0);
      for (let i = -4; i <= 4; i++) opening(k, 0.5, 1.2, line, 0x9a7f6a, i * 2, 0.9, 4.03);
      for (const x of [-8.6, 8.6, -3.4, 3.4]) chhatri(k, 0.9, 0xfffaf0, 0xfffaf0, x, Math.abs(x) > 5 ? 3.4 : 5.4, 2);
    });
    for (const [x, z, t, c] of [[-6.4, 0, 1, 0xd9603c], [3.4, 4.4, 2, 0x3f86b8], [-12.4, -10, 0.6, 0xf2b01e]]) boat(k, x, z, t, 1.15, 0xf4efe2, c);
    for (const [x, rx, h] of [[-40, 26, 12], [34, 30, 15]]) mound(k, rx, h, 14, 0x8f9a5c, x, -58);
  },

  /** The Hadimba temple at Manali: tiers of wood among the deodars. */
  Manali(k) {
    const wood = 0x5f3d26;
    const roof = 0x8a6a48;
    const pale = 0xe9dcc4;
    peak(k, -9, -30, 17, 24, 0x7585a0, true, 6, 0.6);
    peak(k, 12, -32, 18, 21, 0x8391aa, true, 7, 0.2);
    k.box(17, 1.2, 13, 0x8d8a80, 0, 0.6, -1);
    for (let i = 0; i < 3; i++) k.box(5, 0.4, 0.8, 0xa5a196, 0, 1 - i * 0.4, 5.9 + i * 0.8);
    for (let i = 0; i < 4; i++) {
      k.box(8.6, 0.62, 8.6, wood, 0, 1.6 + i * 1.05, -1);
      k.box(8.4, 0.44, 8.4, pale, 0, 2.12 + i * 1.05, -1);
    }
    const tiers = [[8.1, 3, 5.1], [5.7, 2.5, 8.1], [3.7, 2.3, 10.7]];
    for (const [r, h, y] of tiers) {
      k.cone(r, h, roof, 0, y, -1, 4, Math.PI / 4);
      k.box(r * 1.44, 0.2, r * 1.44, wood, 0, y, -1);
      k.box(r * 0.72, 1.6, r * 0.72, wood, 0, y + h * 0.72, -1);
    }
    k.cone(2, 2.7, 0xb98a3a, 0, 12.7, -1, 12);
    k.ball(0.24, 0xf5b301, 0, 15.6, -1);
    k.box(3.4, 3.6, 0.4, 0x4a2c1a, 0, 3, 3.4);
    k.box(1.7, 2.5, 0.2, 0x24150d, 0, 2.45, 3.6);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.3, 0.6, 0.2, 0xb9834a, s * 1.25, 1.7 + i * 0.8, 3.68);
    k.box(3.8, 0.3, 0.8, 0xb9834a, 0, 4.9, 3.5);
    for (const [x, z, h] of [[-12, 1, 12], [12, 0, 13], [-9.6, -7, 15], [9.8, -8, 15], [-15, -5, 14], [15.5, -4, 13], [-14, 7, 9], [14, 7, 9]]) pine(k, x, z, h, 0x274f3a);
  },

  /** Christ Church on the Ridge at Shimla. */
  Shimla(k) {
    const wall = 0xf3d383;
    const line = 0xfdf6e0;
    const roof = 0x6f7f78;
    k.box(26, 0.6, 15, 0xb9b2a2, 0, 0.3, -2);
    k.box(8.4, 6.2, 13, wall, 2.4, 3.7, -4);
    prism(k, 9.6, 4.4, 13.6, roof, 2.4, 6.8, -4);
    prism(k, 7.6, 3.5, 0.3, wall, 2.4, 6.8, 2.95);
    opening(k, 1.5, 3.4, line, 0x5a78a0, 2.4, 2.2, 2.55);
    for (const x of [-0.7, 5.5]) opening(k, 0.4, 1.8, line, 0x5a78a0, x, 2, 2.55);
    for (const x of [-2, 6.8]) {
      k.box(0.8, 7.6, 0.8, wall, x, 4, 2.6);
      k.cone(0.6, 1.5, line, x, 7.8, 2.6, 4, Math.PI / 4);
    }
    // The tower, with its clock and four pinnacles.
    k.box(4.4, 11.4, 4.4, wall, -4.8, 6, 0.6);
    for (const y of [4.4, 8.2, 11.6]) k.box(4.8, 0.28, 4.8, line, -4.8, y, 0.6);
    opening(k, 0.75, 2, line, 0x4a5a70, -4.8, 8.7, 2.84);
    opening(k, 0.8, 2, line, 0x5a3a26, -4.8, 0.6, 2.84);
    k.add(k.lit, new CylinderGeometry(0.95, 0.95, 0.16, 20).rotateX(Math.PI / 2), line, -4.8, 6.3, 2.84);
    k.box(0.1, 0.75, 0.06, 0x2a2f3a, -4.8, 6.6, 2.95);
    k.box(0.55, 0.1, 0.06, 0x2a2f3a, -4.55, 6.3, 2.95);
    for (const dx of [-1.9, 1.9]) for (const dz of [-1.9, 1.9]) k.cone(0.46, 2.4, line, -4.8 + dx, 11.7, 0.6 + dz, 4, Math.PI / 4);
    for (let i = -1; i <= 1; i++) k.box(0.7, 0.7, 0.3, wall, -4.8 + i * 1.1, 12, 2.7);
    k.cone(1.5, 2.6, roof, -4.8, 11.7, 0.6, 4, Math.PI / 4);
    hillTown(k, [[-22, -10, 14, 9, 12, 0x4f7f4c], [23, -12, 15, 10, 13, 0x4a784a]], [0xc7553d, 0x3f8f7a, 0x4a78a0], [[0, 0.1, 0.5], [0, 0.45, 0.4, 0.9], [0, -0.3, 0.55], [1, -0.4, 0.5], [1, -0.05, 0.6], [1, -0.55, 0.2, 0.9], [0, 0.35, 0], [1, -0.25, 0.1]]);
    for (const [x, z, h] of [[-11.5, 2, 8], [11.4, 1, 9], [-10, -8, 11], [10.5, -9, 11]]) pine(k, x, z, h);
  },

  /** Shanti Stupa above Leh, among bare brown mountains. */
  Leh(k) {
    const white = 0xfdfaf2;
    const blue = 0x2f6fa8;
    const gold = 0xe5a823;
    peak(k, -20, -34, 21, 19, 0xa08a74, true, 6, 0.3);
    peak(k, 6, -40, 24, 24, 0x94806e, true, 7, 0.9);
    peak(k, 28, -34, 19, 16, 0xa8917a, true, 6, 0.1);
    for (let i = 0; i < 6; i++) k.box(5 + i * 0.5, 0.42, 0.75, 0xd9cbb0, 0, 2.3 - i * 0.42, 8 + i * 0.7);
    k.tower(11.4, 10.6, 2.4, 0xcbb898, 0, 0, -1, 28);
    k.tower(9, 9, 2.1, white, 0, 2.4, -1, 28);
    k.tower(9.4, 9.4, 0.3, blue, 0, 4.4, -1, 28);
    k.tower(6.9, 6.9, 2, white, 0, 4.7, -1, 28);
    k.tower(7.3, 7.3, 0.3, gold, 0, 6.6, -1, 28);
    k.add(k.lit, turned([[4.3, 0], [4.9, 1.2], [4.9, 2.4], [4.1, 3.8], [2.6, 4.9], [1.2, 5.3]], 26), white, 0, 6.9, -1);
    k.box(2, 1.3, 2, gold, 0, 12.7, -1);
    for (let i = 0; i < 6; i++) k.tower(1.1 - i * 0.15, 1 - i * 0.15, 0.42, i % 2 ? 0xc7372f : gold, 0, 13.3 + i * 0.44, -1, 14);
    k.ball(0.28, gold, 0, 16.2, -1);
    // The golden niche in front, and painted panels around the drum.
    k.box(3.4, 4, 1.4, gold, 0, 6.7, 5.6);
    opening(k, 1.05, 2, 0xc7372f, blue, 0, 5, 6.34);
    k.cone(2.6, 1.1, 0xc7372f, 0, 8.7, 5.6, 4, Math.PI / 4);
    for (let i = -4; i <= 4; i++) if (i) {
      const a = i * 0.3;
      k.box(1.5, 1.2, 0.12, [0xc7372f, blue, gold, 0x3c9a4e][Math.abs(i) % 4], Math.sin(a) * 9, 3.4, -1 + Math.cos(a) * 9, a);
    }
    for (const s of [-1, 1]) {
      k.post(0.07, 7, 0x6b4426, s * 14, 3.5, 5);
      prayerFlags(k, [s * 1.4, 13.4, -0.4], [s * 14, 6.8, 5], 1.7, 20);
    }
  },

  /** The Forest Research Institute at Dehradun. */
  Dehradun(k) {
    const brick = 0xb9634a;
    const pale = 0xf0dcc0;
    k.box(34, 0.7, 10, pale, 0, 0.35, -3);
    k.box(32, 5.6, 5.4, brick, 0, 3.4, -4);
    k.box(32.6, 0.4, 6, pale, 0, 6.3, -4);
    k.box(32.4, 0.24, 5.8, pale, 0, 3.6, -4);
    for (let i = -8; i <= 8; i++) {
      if (Math.abs(i) < 2) continue;
      opening(k, 0.55, 1.6, pale, 0x5a3028, i * 1.86, 0.8, -1.28);
      opening(k, 0.46, 0.95, pale, 0x5a3028, i * 1.86, 4.2, -1.28);
    }
    for (const x of [-15, 0, 15]) {
      const big = x ? 1 : 1.3;
      k.box(5.4 * big, 8.4 * big, 6.4, brick, x, 0.7 + 4.2 * big, -3.4);
      k.box(5.8 * big, 0.4, 6.8, pale, x, 0.7 + 8.4 * big, -3.4);
      archway(k, 3.6 * big, 6.2 * big, 0.6, 1.05 * big, 3 * big, pale, x, 0.7, 0, 0, true);
      k.box(2.6 * big, 5.6 * big, 0.1, 0x4a2a24, x, 0.7 + 2.8 * big, -0.18);
      k.tower(1.9 * big, 1.9 * big, 1.9, pale, x, 0.9 + 8.4 * big, -3.4, 12);
      for (let i = 0; i < 6; i++) k.box(0.36, 1.2, 0.1, 0x5a3028, x + Math.sin(i - 2.5) * 1.92 * big, 1.8 + 8.4 * big, -3.4 + Math.cos(i - 2.5) * 1.92 * big, i - 2.5);
      k.dome(2.05 * big, 0x8a4a3a, x, 2.7 + 8.4 * big, -3.4);
      k.post(0.09, 1.4, pale, x, 3.2 + 10.6 * big, -3.4);
    }
    for (let i = 0; i < 4; i++) k.box(6.4, 0.18, 0.5, pale, 0, 0.6 - i * 0.17, 2.2 + i * 0.5);
    for (const s of [-1, 1]) {
      k.box(9, 0.5, 4, 0x4f8a3e, s * 9, 0.25, 5.6);
      for (let i = 0; i < 5; i++) k.leaf(0.42, [0xe0566a, 0xf5c531][i % 2], s * (5.6 + i * 1.7), 0.7, 5.6);
    }
  },

  /** Gun Hill above Mussoorie, with the ropeway going up. */
  Mussoorie(k) {
    peak(k, -18, -46, 20, 23, 0x8fa0ba, true, 6, 0.4);
    peak(k, 14, -48, 23, 26, 0x8798b4, true, 7, 0.8);
    hillTown(
      k,
      [[2, -10, 19, 12, 14, 0x4c8248], [-19, -9, 13, 6.5, 11, 0x5a9150], [21, -8, 13, 6, 11, 0x5a9150]],
      [0xc7553d, 0x3f8f7a, 0xd98a3c, 0x4a78a0],
      [[0, -0.45, 0.6], [0, -0.2, 0.72], [0, 0.1, 0.76], [0, 0.42, 0.62], [0, -0.3, 0.45], [0, 0.02, 0.5], [0, 0.3, 0.4], [0, -0.55, 0.3], [0, 0.55, 0.35], [1, 0.1, 0.6], [1, 0.45, 0.4], [1, -0.3, 0.5], [2, -0.1, 0.6], [2, -0.45, 0.4], [2, 0.3, 0.5]],
    );
    const slope = (x, z) => 12 * Math.sqrt(Math.max(0, 1 - ((x - 2) / 19) ** 2 - ((z + 10) / 14) ** 2));
    for (const [x, z, c] of [[4.4, 0.6, 0xc7553d], [8.6, 0, 0x4a78a0], [-3, 1.6, 0x3f8f7a], [0.8, 2.2, 0xd98a3c]]) house(k, x, slope(x, z) - 0.4, z, 2.6, 1.9, 2.2, 0xf6efe0, c, 0.1);
    for (const [x, z] of [[-5, -0.6], [2.6, 0.2], [6.6, 1], [-0.8, 0.4], [11, -1.4], [-1.6, 3], [5, 2.8], [-8, -3], [9.4, -4], [-4, -4.4]]) k.within(x, slope(x, z) - 0.3, z, 0, 1, () => pine(k, 0, 0, 3.4 + (Math.abs(x * 7) % 3) * 0.5));
    // The upper station and its lookout.
    k.box(5, 2.4, 3.4, 0xf6efe0, 2, 12.6, -8.6);
    k.box(5.6, 0.4, 4, 0xc7553d, 2, 14, -8.6);
    for (let i = -1; i <= 1; i++) k.box(1, 1, 0.06, 0xffd08a, 2 + i * 1.5, 12.8, -6.87, 0, k.glow);
    k.post(0.08, 4, 0xf4efe2, 5.4, 14, -9);
    pennant(k, 5.4, 15.6, -9, 1.8, 1.1, 0xff8a2a);
    k.box(4, 2.8, 3, 0xe9d3a8, -10.5, 1.4, 6.6);
    k.box(4.6, 0.35, 3.6, 0x4a78a0, -10.5, 2.9, 6.6);
    for (const [x, y, z] of [[-6.8, 6.6, 2.4], [-2.2, 11, -3.4]]) {
      k.box(0.3, y, 0.3, 0x5a6470, x, y / 2, z);
      k.box(1.8, 0.2, 0.2, 0x5a6470, x, y, z);
    }
    for (const s of [-0.7, 0.7]) {
      const line = cable(k, [-10.5 + s, 3.4, 6.6], [2 + s, 14.4, -8], 0.6, 0.05, 0x2a2f3a, 8);
      const [x, y, z] = line(s < 0 ? 0.45 : 0.72);
      k.post(0.04, 0.9, 0x2a2f3a, x, y - 0.45, z);
      k.box(1.3, 1.3, 1.1, s < 0 ? 0xd9382f : 0xf5b301, x, y - 1.5, z);
      k.box(1.32, 0.5, 1.12, 0xcfe6ee, x, y - 1.35, z);
    }
    for (const [x, z, h] of [[-14, 5, 7], [14, 5, 8], [9, 5.4, 6.5], [-17, 0, 8], [17.5, 1, 8]]) pine(k, x, z, h);
  },

  /** Tiger Falls near Chakrata: one long drop between deodars. */
  Chakrata(k) {
    const rock = [0x6a6258, 0x7a7064, 0x5c554d];
    for (let i = -6; i <= 6; i++) {
      const far = Math.abs(i);
      const h = 15.5 - far * 0.5 + ((i * 5 + 40) % 3) * 0.8;
      const x = i * 2.4;
      const z = -6 + far * far * 0.24;
      k.box(2.7, h, 4.4, rock[(i + 9) % 3], x, h / 2, z - 2, -i * 0.09);
      k.box(2.2, h * (0.3 + (far % 3) * 0.16), 1.4, rock[(i + 10) % 3], x + 0.4, h * 0.2, z + 0.7, -i * 0.12);
      if (far > 0) k.leaf(1.5, i % 2 ? 0x4f8a4a : 0x3b7443, x, h + 0.4, z - 1.5);
    }
    k.box(2.6, 14.6, 0.2, 0xd6eaf0, 0, 8, -3.5, 0, k.glow);
    for (let i = 0; i < 6; i++) k.box(0.18, 13.5 - (i % 3) * 1.4, 0.08, 0xffffff, (i - 2.5) * 0.42, 8 - (i % 2) * 0.8, -3.36, 0, k.glow);
    for (let i = 0; i < 12; i++) k.leaf(0.7 + (i % 3) * 0.28, 0xeaf5f7, (i - 5.5) * 0.52, 0.5 + (i % 2) * 0.4, -2.6 + (i % 4) * 0.4);
    k.add(k.glow, new CylinderGeometry(7, 7, 0.1, 30), 0x7fbccb, 0, 0.08, 1.6);
    k.add(k.glow, new CylinderGeometry(3.6, 3.6, 0.1, 24), 0xb9dfe6, 0, 0.12, -0.6);
    for (const [x, z, s] of [[-7, 4, 1.3], [7.4, 3.6, 1.5], [-5, 7.6, 0.8], [5.6, 7.8, 0.9]]) boulders(k, x, z, s, rock, 5);
    for (const [x, z, h] of [[-11, 5, 11], [11.4, 5, 12], [-15.5, 2, 14], [16, 2, 14], [-14, 8, 9], [14.4, 8.6, 9]]) pine(k, x, z, h, 0x274f3a);
  },

  /** Ram Jhula over the green Ganga at Rishikesh. */
  Rishikesh(k) {
    const steel = 0x8f9aa6;
    for (const s of [-1, 1]) {
      const z = -13 + s * 0.9;
      for (const x of [-12, 12]) {
        k.box(0.8, 11.5, 0.7, 0xe9e2d2, x, 5.75, z);
        k.box(1.1, 0.4, 1, 0xd9803c, x, 11.6, z);
      }
      const line = cable(k, [-12, 11.2, z], [12, 11.2, z], 7, 0.13, steel, 16);
      for (let i = 1; i < 24; i++) {
        const [x, y] = line(i / 24);
        k.box(0.06, y - 3, 0.06, steel, x, (y + 3) / 2, z);
      }
      for (const x of [-1, 1]) beam(k, [x * 12, 11.2, z], [x * 21, 0.4, z], 0.12, steel);
      k.box(38, 0.08, 0.08, steel, 0, 4, z);
    }
    for (const x of [-12, 12]) k.box(0.7, 0.8, 2.6, 0xe9e2d2, x, 10.4, -13);
    k.box(40, 0.3, 1.9, 0x9a6a42, 0, 2.95, -13);
    // The far bank: ashrams, the many-storeyed temple and the first hills.
    k.box(120, 1.4, 16, 0xc9b48c, 0, 0.7, -38);
    for (const [x, rx, h, color] of [[-34, 26, 17, 0x568b52], [2, 30, 21, 0x4a7f4c], [38, 27, 16, 0x5a9150]]) mound(k, rx, h, 16, color, x, -58);
    k.within(7, 1.4, -34, 0, 1, () => {
      for (let i = 0; i < 8; i++) {
        const w = 7.4 - i * 0.62;
        k.box(w, 1.35, 4.6 - i * 0.3, i % 2 ? 0xf2b8a0 : 0xfaf0dc, 0, 0.7 + i * 1.6, 0);
        k.box(w + 0.7, 0.26, 5.2 - i * 0.3, 0xd9603c, 0, 1.5 + i * 1.6, 0);
        for (let n = -2; n <= 2; n++) k.box(0.55, 0.8, 0.06, 0x7a4a3a, n * w * 0.18, 0.72 + i * 1.6, 2.34 - i * 0.15);
      }
      shikhara(k, 0xf5c56a, 0xd9603c, 0, 12.8, 0, 1.3, 5, LIGHT);
    });
    for (const [x, w, h, color] of [[-21, 7, 5, 0xf0d9a8], [-13, 6, 7, 0xe9a884], [-5, 6, 4.6, 0xf6ead2], [17, 7, 6, 0xf2d08a], [26, 8, 4.8, 0xe3b79a]]) {
      k.box(w, h, 5, color, x, 1.4 + h / 2, -34);
      k.box(w + 0.4, 0.3, 5.4, 0xfff6e2, x, 1.4 + h, -34);
      for (let n = -1; n <= 1; n++) opening(k, 0.5, 1.2, 0xfff6e2, 0x7a4a3a, x + n * 1.9, 2, -31.45);
    }
    // The near bank: steps, bells and lamps.
    for (const s of [-1, 1]) {
      chhatri(k, 1.3, 0xf6ead2, 0xe8833a, s * 9.4, 0.1, -3);
      k.box(0.1, 0.8, 0.1, 0x5a4a3a, s * 9.4, 1.6, -3);
      k.cone(0.3, 0.5, 0xd9a520, s * 9.4, 0.9, -3, 10);
    }
    for (const [x, z, t] of [[-6, -9.6, 1.3], [8, -19, 1.8]]) boat(k, x, z, t, 1.15, 0xd9603c);
  },

  /** Har Ki Pauri at Haridwar, with its clock tower and lamps on the water. */
  Haridwar(k) {
    const cream = 0xf6ead2;
    const red = 0xc7503c;
    k.box(30, 0.6, 9, 0xd9b98c, 0, 0.3, 1);
    for (let i = 0; i < 4; i++) k.box(30, 0.3, 0.6, i % 2 ? 0xe9d3a8 : 0xc99a74, 0, 0.75 - i * 0.16, -3.8 - i * 0.6);
    // The clock tower.
    k.box(3.4, 1.4, 3.4, red, -7.6, 1.3, 0);
    k.box(2.5, 9, 2.5, 0xf2c879, -7.6, 6.2, 0);
    for (const y of [4.4, 7.2, 10.6]) k.box(2.9, 0.26, 2.9, cream, -7.6, y, 0);
    k.add(k.lit, new CylinderGeometry(0.86, 0.86, 0.14, 20).rotateX(Math.PI / 2), 0xffffff, -7.6, 9, 1.28);
    k.box(0.1, 0.65, 0.06, 0x2a2f3a, -7.6, 9.28, 1.38);
    k.box(0.5, 0.1, 0.06, 0x2a2f3a, -7.36, 9, 1.38);
    opening(k, 0.5, 1.4, cream, 0x7a4a3a, -7.6, 5, 1.26);
    chhatri(k, 1.3, cream, red, -7.6, 10.7, 0);
    // The temples at the water's edge.
    for (const [x, r, h, color] of [[0, 2.5, 12.5, cream], [4.8, 1.7, 9, red], [-3.4, 1.4, 7, 0xf2b04a], [8.6, 1.9, 10.4, cream]]) {
      k.box(r * 2.3, 2.6, r * 2.3, color === cream ? red : cream, x, 1.9, -1);
      opening(k, r * 0.34, 1.3, 0xf5b301, 0x5a2a20, x, 0.7, -1 + r * 1.16);
      shikhara(k, color, color === red ? cream : red, x, 3.1, -1, r, h - 1.5, LIGHT);
      pennant(k, x, h + 2.7, -1, 1.5, 0.8, 0xff7a1a);
    }
    // A footbridge, then the hill of Mansa Devi beyond the river.
    archway(k, 13, 3.4, 1.4, 4.6, 0.4, 0xe9d3a8, 15, 0, -16, 0.2, true);
    const hill = mound(k, 30, 15, 16, 0x5a8f50, -14, -52);
    mound(k, 28, 11, 15, 0x68995a, 24, -54);
    k.within(-12, hill(-12, -46) - 0.4, -46, 0, 1, () => {
      k.box(6, 2.4, 4, cream, 0, 1.2, 0);
      shikhara(k, cream, red, 0, 2.4, 0, 1.6, 6, LIGHT);
    });
    for (let i = 0; i < 14; i++) {
      const x = ((i * 37) % 30) - 15;
      const z = -10 - ((i * 23) % 15);
      k.add(k.lit, new CylinderGeometry(0.32, 0.2, 0.16, 8), 0x4f8a3e, x, 0.12, z);
      k.ball(0.15, 0xffb347, x, 0.32, z, k.glow);
    }
  },

  /** Dal Lake at Srinagar: houseboats, shikaras and the hills behind. */
  Srinagar(k) {
    peak(k, -16, -52, 22, 20, 0x7f90ac, true, 6, 0.2);
    peak(k, 14, -56, 26, 25, 0x7687a4, true, 7, 0.7);
    mound(k, 24, 9, 12, 0x5f8a58, -26, -38);
    mound(k, 26, 7.5, 12, 0x6a955c, 28, -38);
    const houseboat = (x, z, turn, wood) =>
      k.within(x, 0, z, turn, 1, () => {
        const trim = 0xe0b478;
        k.box(15, 0.8, 4.4, 0x4a2f1e, 0, 0.5, 0);
        k.box(12.6, 3, 3.8, wood, 0, 2.3, 0);
        k.box(13.6, 0.24, 4.8, trim, 0, 3.9, 0);
        k.box(13, 0.7, 4.2, wood, 0, 4.3, 0);
        prism(k, 4.6, 0.9, 13, 0x7a5232, 0, 4.6, 0, Math.PI / 2);
        for (let i = -3; i <= 3; i++) {
          k.box(1, 1.5, 0.06, 0xffd08a, i * 1.65, 2.4, 1.93, 0, k.glow);
          k.box(1.3, 0.14, 0.2, trim, i * 1.65, 3.25, 1.95);
          k.box(0.16, 2.4, 0.16, trim, i * 1.65 + 0.82, 2.3, 2.2);
        }
        for (const s of [-1, 1]) k.box(0.5, 0.3, 1.4, trim, s * 7.2, 1, 1.4);
        k.box(2, 0.2, 2, trim, 0, 0.7, 3);
      });
    houseboat(-9.4, -9, 0.16, 0x8a5732);
    houseboat(9.6, -12, -0.14, 0x9a6438);
    houseboat(-1, -22, 0.02, 0x7a4a2a);
    for (const [x, z, t, c] of [[-2.8, 2.6, 0.9, 0xd9382f], [5.6, -2.4, -1, 0xf2b01e], [-9, 3.4, 1.9, 0x3c8a5a], [13.6, 1.6, 0.7, 0xd9603c]]) boat(k, x, z, t, 1.15, 0x8a5a2b, c);
    // Lotus leaves, and chinars turning red on the bank.
    for (let i = 0; i < 26; i++) {
      const x = (i % 2 ? 1 : -1) * (4 + ((i * 7) % 11));
      const z = 7.6 - ((i * 5) % 6) * 0.8;
      k.add(k.lit, new CylinderGeometry(0.42, 0.42, 0.05, 8), 0x5f9a52, x, 0.08, z);
      if (i % 3 === 0) k.add(k.lit, new CylinderGeometry(0.24, 0.06, 0.26, 7), 0xf08fb0, x, 0.24, z);
    }
    for (const [x, z, s, c] of [[-25, -6, 1.3, 0xd9742c], [26, -8, 1.4, 0xc7502c], [-29, -18, 1.5, 0xe09a3a], [30, -20, 1.5, 0xd9742c]]) {
      k.post(0.4 * s, 5 * s, 0x5b3d28, x, 2.5 * s, z);
      for (const [dx, dy, r] of [[0, 6.6, 2.6], [-1.8, 5.4, 1.9], [1.9, 5.6, 2]]) k.leaf(r * s, c, x + dx * s, dy * s, z);
    }
  },

  /** The gilded spires of the Raghunath temple in Jammu. */
  Jammu(k) {
    const wall = 0xf0d2a0;
    const gold = 0xe8ad35;
    const red = 0xb9503c;
    k.box(27, 1.2, 14, 0xc99a74, 0, 0.6, -2);
    k.box(26, 3.6, 8, wall, 0, 3, -3);
    k.box(26.6, 0.4, 8.6, red, 0, 4.9, -3);
    for (const x of [-11, -8.3, -5.6, 5.6, 8.3, 11]) opening(k, 0.8, 1.7, red, 0x5a2a20, x, 1.2, 1.05);
    k.box(6.4, 5.6, 3, wall, 0, 4, 1.4);
    k.box(7, 0.4, 3.6, red, 0, 6.9, 1.4);
    opening(k, 1.3, 2.7, gold, 0x5a2a20, 0, 1.2, 2.94);
    for (const s of [-1, 1]) opening(k, 0.4, 1, gold, 0x5a2a20, s * 2.4, 2, 2.94);
    shikhara(k, gold, 0xf7cf6a, 0, 5, -4, 2.9, 11.2);
    for (const [x, r, h] of [[-5.6, 1.7, 7.6], [5.6, 1.7, 7.6], [-10, 1.5, 6.2], [10, 1.5, 6.2]]) shikhara(k, gold, 0xf7cf6a, x, 5, -3.4, r, h, LIGHT);
    for (const [x, z] of [[-2.4, 1.4], [2.4, 1.4]]) chhatri(k, 0.8, wall, gold, x, 7.1, z);
    pennant(k, 0, 17.6, -4, 1.9, 1.1, 0xff7a1a);
    for (let i = 0; i < 5; i++) k.box(6, 0.24, 0.6, 0xe0b48c, 0, 1.08 - i * 0.24, 5.3 + i * 0.6);
  },

  /** The Golden Temple at Amritsar, in the middle of its pool. */
  Amritsar(k) {
    const marble = 0xfdf8ec;
    const gold = 0xf0b32e;
    const deep = 0xc98a1c;
    k.box(3.6, 0.7, 13, marble, 0, 0.3, 4);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      k.post(0.06, 1.9, deep, s * 1.6, 1.5, 9.6 - i * 2.2);
      k.ball(0.22, 0xffe08a, s * 1.6, 2.5, 9.6 - i * 2.2, k.glow);
    }
    k.box(16, 0.7, 15, marble, 0, 0.32, -8);
    k.box(10.4, 3, 10, marble, 0, 2.1, -8);
    for (let i = -2; i <= 2; i++) opening(k, 0.6, 1.5, deep, i ? 0x6a4a2a : 0x8a5a1c, i * 2, 0.7, -2.98);
    k.box(10.9, 0.34, 10.5, deep, 0, 3.7, -8);
    k.box(10.4, 3.4, 10, gold, 0, 5.5, -8);
    for (let i = -2; i <= 2; i++) {
      opening(k, 0.55, 1.2, 0xffe08a, deep, i * 2, 4.3, -2.98);
      k.box(1.5, 0.12, 0.7, deep, i * 2, 4.2, -2.7);
    }
    k.box(11, 0.36, 10.6, deep, 0, 7.3, -8);
    k.box(6, 1.9, 6, gold, 0, 8.4, -8);
    for (let i = -1; i <= 1; i++) opening(k, 0.4, 0.8, 0xffe08a, deep, i * 1.7, 7.7, -4.98);
    k.box(6.5, 0.26, 6.5, deep, 0, 9.4, -8);
    k.add(k.lit, onion(2.7, 22), gold, 0, 9.5, -8);
    k.post(0.07, 1.5, deep, 0, 15.4, -8);
    for (const x of [-4.5, 4.5]) for (const z of [-12.3, -3.7]) chhatri(k, 1, gold, gold, x, 7.5, z);
    for (let i = -2; i <= 2; i++) if (i) k.add(k.lit, onion(0.36, 8), gold, i * 1.2, 7.4, -3);
    // The white cloister all around.
    k.box(76, 5, 5, marble, 0, 2.5, -36);
    for (let i = -14; i <= 14; i++) opening(k, 0.8, 2.2, 0xe3d6bd, 0xa89a86, i * 2.6, 0.6, -33.45);
    for (const x of [-24, 24]) {
      k.box(5, 10, 5, marble, x, 5, -36);
      k.add(k.lit, onion(2.4, 14), marble, x, 10, -36);
    }
  },

  /** The Rock Garden at Chandigarh: a wall of arches and its mosaic people. */
  Chandigarh(k) {
    const stone = [0xb0a48f, 0x9d927f, 0xc0b5a0];
    for (let i = -2; i <= 2; i++) {
      const h = 9.4 - Math.abs(i) * 0.8;
      archway(k, 5.2, h, 2.6, 1.5, 4.2, stone[(i + 3) % 3], i * 5.2, 0.6, -5, 0, true);
      for (let n = 0; n < 3; n++) k.leaf(0.9 + (n % 2) * 0.4, n % 2 ? 0x4f8a4a : 0x6aa552, i * 5.2 + (n - 1) * 1.8, h + 0.9, -5);
      // A swing in every arch.
      if (i) {
        for (const s of [-0.55, 0.55]) k.box(0.05, 3.9, 0.05, 0x5a4a3a, i * 5.2 + s, 4, -4.4);
        k.box(1.4, 0.12, 0.5, 0x8a5a2b, i * 5.2, 2, -4.4);
      }
    }
    k.box(2.6, 7, 0.2, 0xd6eaf0, 0, 4, -6.4, 0, k.glow);
    for (let i = 0; i < 4; i++) k.box(0.18, 6.6, 0.06, 0xffffff, (i - 1.5) * 0.55, 4, -6.25, 0, k.glow);
    k.box(27, 0.6, 14, 0xa89c86, 0, 0.3, -2);
    k.add(k.glow, new CylinderGeometry(2.6, 2.6, 0.1, 24), 0x8cc6d2, 0, 0.66, -2.8);
    const tiles = [0xf6f3ea, 0x3f86b8, 0xd9553c, 0xf2b632, 0x3f9a7a];
    // Rows of figures made from broken plates.
    for (let row = 0; row < 2; row++) for (let i = -5; i <= 5; i++) {
      if (Math.abs(i) < 2) continue;
      const x = i * 2.2 + (row ? 0.9 * Math.sign(i) : 0);
      const y = 0.6 + (1 - row) * 1.1;
      const z = 0.6 + row * 2.6;
      const c = tiles[(i + row * 2 + 10) % 5];
      if (!row) k.box(2.3, 1.1, 2, stone[(i + 6) % 3], x, 1.1, z);
      k.tower(0.72, 0.34, 1.7, c, x, y, z, 9);
      k.tower(0.6, 0.6, 0.18, tiles[(i + row + 12) % 5], x, y + 0.5, z, 9);
      for (const s of [-1, 1]) beam(k, [x + s * 0.32, y + 1.6, z], [x + s * 0.85, y + (i % 2 ? 2.2 : 1), z + 0.2], 0.11, c);
      k.ball(0.33, 0xf6f3ea, x, y + 2, z);
      k.cone(0.3, 0.42, tiles[(i + 11) % 5], x, y + 2.2, z, 7);
    }
    // The Open Hand, turning above the trees.
    k.within(14.6, 0, -13, 0, 1, () => {
      k.box(1.2, 11, 1.2, 0xb9b4a8, 0, 5.5, 0);
      const metal = 0x6f7f8a;
      k.box(4.2, 2, 0.4, metal, 0, 12.2, 0);
      for (let i = 0; i < 4; i++) beam(k, [-1.3 + i * 0.95, 13, 0], [-1.8 + i * 1.15, 16.4 - Math.abs(i - 1.5) * 0.4, 0], 0.42, metal);
      beam(k, [1.9, 12.2, 0], [4, 14.2, 0], 0.46, metal);
    });
  },

  /** The golden fort of Jaisalmer on its hill of sand. */
  Jaisalmer(k) {
    const gold = 0xe9b862;
    const pale = 0xf6d491;
    const shade = 0xc9934a;
    k.within(0, 0, -6, 0, 1, () => {
      k.add(k.lit, new CylinderGeometry(14.4, 19, 4.4, 26).scale(1, 1, 0.72), 0xc8965a, 0, 2.2, 0);
      for (const [y, r] of [[1.1, 18], [2.3, 16.8], [3.4, 15.6]]) k.add(k.lit, new CylinderGeometry(r - 0.5, r, 0.35, 26).scale(1, 1, 0.72), 0xb5824a, 0, y, 0);
      k.add(k.lit, new CylinderGeometry(13.2, 13.8, 4.2, 26).scale(1, 1, 0.72), gold, 0, 6.3, 0);
      for (let i = -6; i <= 6; i++) {
        const a = i * 0.27;
        bastion(k, 1.55, 5.4 + (Math.abs(i) % 2) * 0.5, gold, pale, Math.sin(a) * 13.4, 3.6, Math.cos(a) * 13.4 * 0.72);
      }
      // The palace and the Jain temples inside.
      for (const [x, z, w, h] of [[0, 0, 7.4, 6.4], [-5.8, -1, 4.6, 4.6], [5.6, -1, 4.8, 5], [-9.4, -2, 3.4, 3], [9.4, -2, 3.4, 3.2]]) {
        k.box(w, h, 4.4, pale, x, 8.2 + h / 2, z);
        k.box(w + 0.4, 0.26, 4.8, shade, x, 8.2 + h, z);
        for (let n = 0; n < Math.floor(w / 1.7); n++) for (const y of [0.6, 3]) if (y + 1.8 < h) opening(k, 0.42, 0.95, gold, 0x6a4422, x + (n - (Math.floor(w / 1.7) - 1) / 2) * 1.6, 8.4 + y, z + 2.24);
      }
      for (const x of [-2.6, 0, 2.6]) chhatri(k, 0.8, pale, gold, x, 14.7, 0.6);
      shikhara(k, pale, shade, -8, 9, -4, 1.7, 7.4, LIGHT);
      shikhara(k, pale, shade, 8.4, 9, -4, 1.5, 6.4, LIGHT);
      pennant(k, 0, 17.9, 0.6, 2, 1.1, 0xff7a1a);
    });
    // Havelis at the foot of the hill, their fronts carved like lace.
    for (const [x, w, h, z] of [[-12.6, 4.4, 5, 5], [-8, 4.2, 6, 6.2], [8.2, 4.4, 5.6, 6.2], [12.9, 4.2, 4.8, 5]]) {
      k.box(w, h, 3.4, pale, x, h / 2, z);
      k.box(w + 0.3, 0.24, 3.8, shade, x, h, z);
      for (const u of [-1.1, 1.1]) for (const y of [0.5, 2.9]) {
        opening(k, 0.5, 1.1, gold, y > 2 ? 0x6a4422 : 0x7a5230, x + u, y, z + 1.72);
        if (y > 2) k.box(1.5, 0.3, 0.8, shade, x + u, y - 0.1, z + 2);
      }
      chhatri(k, 0.7, pale, gold, x, h, z);
    }
    camel(k, -4.4, 9.4, 0.4, 0.8);
    camel(k, 4.8, 9.2, 2.8, 0.8);
  },

  /** Mehrangarh on its cliff above the blue houses of Jodhpur. */
  Jodhpur(k) {
    const stone = 0xc98a62;
    const line = 0xe3b48a;
    const rock = [0x9a6a50, 0x8a5c46, 0xa87558];
    k.within(0, 0, -8, 0, 1, () => {
      for (let i = -5; i <= 5; i++) {
        const h = 6.6 - Math.abs(i) * 0.5 + ((i + 8) % 3) * 0.5;
        k.add(k.lit, new CylinderGeometry(2.5, 3.6, h, 6), rock[(i + 9) % 3], i * 2.9, h / 2, (i % 2) * 0.8, i);
      }
      const blocks = [[-9.8, 7, 7.4, 0], [-2.8, 8, 10, -0.6], [5.2, 8.4, 8.6, 0], [11.6, 5, 6, -0.4]];
      for (const [x, w, h, z] of blocks) {
        k.box(w, h, 6, stone, x, 5 + h / 2, z);
        k.box(w + 0.3, 0.3, 6.3, line, x, 5 + h * 0.52, z);
        for (let i = 0; i < Math.floor(w / 0.9); i++) k.box(0.5, 0.6, 0.4, stone, x - w / 2 + 0.45 + i * 0.9, 5.3 + h, z + 2.8);
        const n = Math.floor(w / 1.7);
        for (let i = 0; i < n; i++) {
          const px = x + (i - (n - 1) / 2) * 1.6;
          opening(k, 0.4, 0.9, line, i % 2 ? 0x5c3426 : 0xffc774, px, 5 + h * 0.62, z + 3.03);
          if (h > 8) {
            k.box(1.2, 0.9, 0.9, line, px, 5 + h * 0.4, z + 3.3);
            k.dome(0.6, stone, px, 5 + h * 0.46, z + 3.3);
          }
        }
      }
      bastion(k, 1.9, 9, stone, line, -13.6, 3.6, 0.6);
      bastion(k, 1.9, 8, stone, line, 14.4, 3.2, 0.6);
      for (const [x, y] of [[-5.4, 15.3], [-0.4, 15.3], [3, 13.9], [7.6, 13.9]]) chhatri(k, 0.9, line, stone, x, y, 0);
      pennant(k, -2.8, 17.6, 0, 2, 1.1, 0xff7a1a);
      k.post(0.07, 3.4, 0x5a3823, -2.8, 16.6, 0);
    });
    // The blue city at its feet.
    const blues = [0x4a86c4, 0x6aa3d6, 0x3a6fae, 0x86b9e0, 0xd9e6ee];
    for (let row = 0; row < 3; row++) for (let i = -7; i <= 7; i++) {
      const x = i * 2.3 + (row % 2) * 1.1;
      if (row === 2 && Math.abs(x) < 3) continue;
      const h = 1.9 + ((i * 7 + row * 3 + 30) % 4) * 0.5 + (2 - row) * 0.9;
      const z = 0.2 + row * 2.5;
      k.box(2.1, h, 2.2, blues[(i * 3 + row + 30) % 5], x, h / 2, z);
      k.box(2.2, 0.14, 2.3, 0xeef4f6, x, h, z);
      k.box(0.5, 0.75, 0.05, (i + row) % 3 ? 0x24466e : 0xffd08a, x + 0.3, h * 0.6, z + 1.13);
    }
  },

  /** The lake at Pushkar, its white ghats and the red spire of the Brahma temple. */
  Pushkar(k) {
    const white = 0xfbf5e8;
    const blue = 0x8fc0d8;
    mound(k, 24, 13, 12, 0xb0905e, -24, -44);
    const hill = mound(k, 26, 17, 13, 0xa88a5a, 24, -46);
    k.within(24, hill(24, -42) - 0.6, -42, 0, 1, () => {
      k.box(5, 2.2, 3.4, white, 0, 1.1, 0);
      shikhara(k, white, 0xd9603c, 0, 2.2, 0, 1.2, 4.4, LIGHT);
    });
    k.within(0, 0, -30, 0, 1, () => {
      ghat(k, 64, 6, 0.55, 1.1, 0xf0e4cc, 0xdccbab, 0, 3.3, 0);
      const walls = [white, blue, 0xf6e2bc, white, 0xc9dfe8];
      for (let i = -7; i <= 7; i++) {
        const h = 4.6 + ((i * 5 + 40) % 4) * 0.9;
        if (Math.abs(i) < 1) continue;
        k.box(4, h, 4.4, walls[(i + 10) % 5], i * 4.2, 3.2 + h / 2, -2.4);
        k.box(4.2, 0.24, 4.7, 0xd9b98a, i * 4.2, 3.2 + h, -2.4);
        for (const s of [-1, 1]) for (const y of [0.4, 2.6]) if (y + 1.6 < h) opening(k, 0.52, 1.1, 0xd9b98a, 0x7a5a48, i * 4.2 + s, 3.3 + y, -0.17);
        if (i % 2) chhatri(k, 0.9, white, white, i * 4.2, 3.4 + h, -1.4);
      }
      // The Brahma temple.
      k.box(6.4, 4.6, 5.4, blue, 0, 5.4, -2.4);
      k.box(6.9, 0.4, 5.9, 0xd9382f, 0, 7.8, -2.4);
      opening(k, 1, 2, 0xd9382f, 0x5a2a20, 0, 3.3, 0.34);
      shikhara(k, 0xd9472f, 0xf5b301, 0, 7.9, -2.4, 2.5, 9.4, LIGHT);
      pennant(k, 0, 18.4, -2.4, 2.4, 1.3, 0xff8a1a);
    });
    // Bathing steps on this side too, and petals on the water.
    for (const s of [-1, 1]) {
      k.box(9, 0.5, 5, 0xf0e4cc, s * 9, 0.2, 7.6);
      chhatri(k, 1.5, white, white, s * 9.4, 0.4, 7);
    }
    for (let i = 0; i < 20; i++) k.add(k.lit, new CylinderGeometry(0.16, 0.16, 0.04, 6), [0xff8a1a, 0xf2447a, 0xffc21a][i % 3], ((i * 29) % 26) - 13, 0.07, 3 - ((i * 17) % 12));
    camel(k, -16, 8.4, 0.3, 0.95);
    camel(k, 16.6, 8.2, 2.9, 0.95);
  },

  /** Nakki Lake at Mount Abu, under Toad Rock. */
  "Mount Abu"(k) {
    const hills = hillTown(
      k,
      [[-22, -38, 22, 12, 14, 0x5f8a4c], [15, -40, 24, 13, 15, 0x55804a], [-2, -50, 26, 10, 12, 0x6a955c]],
      [0xc7553d, 0xd98a3c],
      [[0, 0.35, 0.62, 1.4], [0, 0.05, 0.7, 1.4], [0, -0.35, 0.6, 1.4], [1, 0.45, 0.6, 1.4], [1, -0.55, 0.6, 1.3], [0, 0.6, 0.45, 1.2]],
    );
    // The rock that looks ready to jump into the lake.
    k.within(13, hills[1](13, -36) - 1.4, -36, -0.35, 1.5, () => {
      const rock = 0x7a6a5c;
      k.add(k.lit, new SphereGeometry(1, 12, 9).scale(4.4, 2, 2.6).rotateZ(-0.42), rock, 0.6, 2.3, 0);
      // A broad flat head, looking up, with the line of its mouth.
      k.add(k.lit, new SphereGeometry(1, 12, 8).scale(2.5, 0.85, 1.9).rotateZ(-0.24), 0x857466, -3.3, 4.75, 0.1);
      k.add(k.lit, new SphereGeometry(1, 12, 8).scale(2.2, 0.6, 1.7).rotateZ(-0.1), 0x6b5c50, -3, 3.85, 0.1);
      k.leaf(1.3, 0x6e5f52, 3.4, 0.7, 1.4);
      k.box(1.3, 2.8, 1.5, 0x6e5f52, -2.2, 1.9, 0.9);
    });
    const swan = (x, z, turn) =>
      k.within(x, 0, z, turn, 1.1, () => {
        const white = 0xfdfbf4;
        k.add(k.lit, new SphereGeometry(1, 12, 8).scale(1.7, 0.8, 1.1), white, 0, 0.6, 0);
        beam(k, [1.2, 0.8, 0], [1.9, 2.3, 0], 0.24, white);
        k.ball(0.34, white, 2.1, 2.5, 0);
        k.box(0.5, 0.14, 0.18, 0xf2912e, 2.6, 2.45, 0);
        for (const s of [-0.45, 0.45]) k.box(0.7, 0.6, 0.4, [0xd9382f, 0x3f86b8][s > 0 ? 1 : 0], -0.3, 1.4, s);
      });
    swan(-6, -3, 0.5);
    swan(6.4, -7, 2.7);
    swan(-2, -15, -0.3);
    swan(11.6, 0.6, 3.3);
    boat(k, -13, -10, 1.2, 1.2, 0x3f86b8);
    k.box(9, 0.3, 2.4, 0x9a6a42, 9.4, 0.45, 6.4);
    k.box(4.4, 2.2, 3, 0xf6ead2, 13.6, 1.4, 8);
    prism(k, 5.2, 1.3, 3.8, 0xc7553d, 13.6, 2.5, 8);
  },

  /** The lake at Nainital, its sails and its hills. */
  Nainital(k) {
    peak(k, 4, -70, 26, 25, 0x8fa0ba, true, 7, 0.5);
    hillTown(
      k,
      [[-27, -24, 20, 17, 26, 0x4a7f48], [28, -24, 20, 16, 26, 0x528850], [0, -54, 30, 14, 14, 0x5f9455]],
      [0xc7553d, 0x3f8f7a, 0xb9453c, 0x4a78a0],
      [[0, 0.6, 0.35, 1.3], [0, 0.72, 0.1, 1.3], [0, 0.65, -0.2, 1.3], [0, 0.45, 0.45, 1.3], [0, 0.5, 0.1, 1.3], [0, 0.4, -0.3, 1.3], [1, -0.6, 0.35, 1.3], [1, -0.72, 0.1, 1.3], [1, -0.65, -0.2, 1.3], [1, -0.45, 0.4, 1.3], [1, -0.5, 0, 1.3], [2, -0.3, 0.75, 1.5], [2, 0.05, 0.8, 1.5], [2, 0.35, 0.72, 1.5], [2, -0.1, 0.55, 1.4], [2, 0.2, 0.5, 1.4]],
    );
    const yacht = (x, z, turn, sail) =>
      k.within(x, 0, z, turn, 1.25, () => {
        boat(k, 0, 0, Math.PI / 2, 0.8, 0xf6f3ea);
        k.post(0.05, 5.4, 0x8a5a2b, 0, 3.1, 0);
        // Two sails on one mast, each cut straight along the bottom.
        for (const [w, h, c] of [[2.7, 4.5, sail], [-1.7, 3.7, 0xffffff]]) {
          const x = Math.sign(w) * 0.08;
          for (const points of [[[0, 0], [w, 0], [0, h]], [[0, 0], [0, h], [w, 0]]]) k.add(k.glow, triangle(points), c, x, 0.95, 0);
        }
      });
    yacht(-5.6, -5, 0.2, 0xffffff);
    yacht(5.4, -9, -0.3, 0xf2b01e);
    yacht(-1.4, -20, 0.1, 0xd9382f);
    yacht(9.4, -20, 0.4, 0xffffff);
    boat(k, 6, 2.4, 1, 1.1, 0xd9603c);
    boat(k, -10, 2.8, 2, 1.1, 0x3f86b8);
    // The Naina Devi temple at the water's edge.
    k.within(-13, 0, -13, 0.3, 1, () => {
      k.box(7, 0.8, 6, 0xe9d9bc, 0, 0.4, 0);
      k.box(4.4, 2.6, 4, 0xfdf3dc, 0, 2.1, 0);
      k.box(5, 0.3, 4.6, 0xd9382f, 0, 3.5, 0);
      shikhara(k, 0xf2b04a, 0xd9382f, 0, 3.6, 0, 1.5, 5, LIGHT);
      opening(k, 0.6, 1.3, 0xd9382f, 0x5a2a20, 0, 0.8, 2.04);
      pennant(k, 0, 9.4, 0, 1.4, 0.8, 0xd9382f);
    });
  },

  /** The cricket ground at Dharamshala, under the Dhauladhar range. */
  Dharamshala(k) {
    for (const [x, z, r, h, t] of [[-26, -42, 19, 22, 0.2], [-6, -46, 21, 28, 0.9], [15, -44, 19, 24, 0.4], [33, -42, 18, 20, 0.7]]) peak(k, x, z, r, h, 0x7486a4, true, 6, t);
    k.add(k.lit, new CylinderGeometry(12.6, 12.6, 0.3, 36).scale(1, 1, 0.72), 0x55a045, 0, 0.12, 0);
    for (let i = -2; i <= 2; i++) k.box(2.2, 0.06, 15.5 - Math.abs(i) * 1.4, 0x63b050, i * 4.4, 0.3, 0);
    k.box(1.6, 0.08, 7, 0xd9b98a, 0, 0.34, 0);
    for (const z of [-3.2, 3.2]) for (const x of [-0.2, 0, 0.2]) k.box(0.07, 0.8, 0.07, 0xfdf6e0, x, 0.7, z);
    // Stands in bright colours around the far side.
    const seats = [0xd9382f, 0xf2b01e, 0x3f86b8, 0x3c9a4e, 0xe8703a];
    for (let i = -5; i <= 5; i++) {
      if (Math.abs(i) < 2) continue;
      const a = i * 0.29;
      k.within(Math.sin(a) * 15, 0, -Math.cos(a) * 11.4, -a, 1, () => {
        for (let row = 0; row < 4; row++) k.box(4.6, 0.8 + row * 0.8, 1.2, seats[(i + 10) % 5], 0, (0.8 + row * 0.8) / 2, -row * 1.2);
        k.box(4.8, 0.2, 4, 0xf6efe0, 0, 5.6, -2.6);
        for (const s of [-2, 2]) k.post(0.1, 5.6, 0xf6efe0, s, 2.8, -4.4);
      });
    }
    // The pavilion, with its hill-temple roofs.
    k.within(0, 0, -12.4, 0, 1, () => {
      k.box(12, 6.4, 4.6, 0xfbf3e2, 0, 3.2, 0);
      for (const y of [1.6, 4]) for (let i = -3; i <= 3; i++) {
        k.box(1.2, 1.3, 0.08, 0x3a5a78, i * 1.65, y, 2.33);
        k.box(1.4, 0.16, 0.3, 0xd9382f, i * 1.65, y + 0.8, 2.36);
      }
      for (const [x, w, y] of [[0, 5.4, 6.4], [-4.6, 3.6, 6.4], [4.6, 3.6, 6.4]]) {
        k.cone(w * 0.92, 1.5, 0xc7372f, x, y, 0, 4, Math.PI / 4);
        k.box(w * 0.5, 1, w * 0.5, 0xfbf3e2, x, y + 1.2, 0);
        k.cone(w * 0.58, 1.4, 0x2f7a5a, x, y + 1.7, 0, 4, Math.PI / 4);
        k.ball(0.2, 0xf5b301, x, y + 3.2, 0);
      }
    });
    for (const [x, z] of [[-17, 2], [17, 2], [-13, -15], [13, -15]]) {
      k.tower(0.4, 0.22, 14, 0xd8dde2, x, 0, z, 8);
      k.box(3, 1.9, 0.4, 0xb9c0c8, x, 14.6, z, -Math.sign(x) * 0.5);
      for (let i = -1; i <= 1; i++) for (const y of [14.1, 15.1]) k.ball(0.28, 0xfff6d8, x + i * 0.85, y, z + 0.35, k.glow);
    }
  },

  /** The meadow of Khajjiar near Dalhousie, ringed with deodars. */
  Dalhousie(k) {
    peak(k, -20, -54, 22, 21, 0x8a9ab4, true, 6, 0.4);
    peak(k, 12, -58, 26, 26, 0x7f90ac, true, 7, 0.9);
    k.add(k.lit, new CylinderGeometry(21, 21, 0.24, 40).scale(1, 1, 0.75), 0x7cb554, 0, 0.1, -8);
    k.add(k.glow, new CylinderGeometry(6.6, 6.6, 0.1, 30).scale(1, 1, 0.55), 0x7fbccb, 0, 0.26, -5);
    k.add(k.lit, new CylinderGeometry(1.7, 1.9, 0.3, 16), 0x5f9a45, 1.4, 0.36, -5.4);
    for (let i = 0; i < 9; i++) k.cone(0.09, 1.1 + (i % 3) * 0.4, 0x4a7f3a, 1.4 + Math.sin(i * 2.4) * 1.1, 0.4, -5.4 + Math.cos(i * 2.4) * 1.1, 4);
    for (let i = 0; i < 21; i++) {
      const a = Math.PI * (0.42 + (i / 20) * 1.16);
      for (const [r, h] of [[23, 10], [27, 13]]) pine(k, Math.sin(a) * (r + (i % 3)), -8 + Math.cos(a) * (r - 6), h + (i % 4), i % 2 ? 0x274f3a : 0x31604a);
    }
    house(k, -9, 0.2, -9, 5, 3.4, 4.4, 0xf6efe0, 0xc7472f, 0.4);
    house(k, 9.6, 0.2, -11, 5.4, 3.6, 4.4, 0xe9d3a8, 0xb9453c, -0.4);
    house(k, -13.4, 0.2, -2, 4, 2.8, 3.6, 0xf6efe0, 0x3f8f7a, 0.6);
    // The little temple of Khajji Nag.
    k.within(3.4, 0.2, -15, 0, 1, () => {
      k.box(4.4, 2.6, 4, 0x8a5a36, 0, 1.3, 0);
      k.cone(4, 1.7, 0x6f7f78, 0, 2.6, 0, 4, Math.PI / 4);
      k.box(1.8, 1.4, 1.8, 0x8a5a36, 0, 4.5, 0);
      k.cone(1.9, 2.4, 0xf0b32e, 0, 5, 0, 8);
    });
    for (const [x, z] of [[-5, 1], [-6.6, 2.2], [6.4, 0.6], [8, 2], [4.8, 3], [-10, 3.6], [11.4, -2.6]]) {
      k.add(k.lit, new SphereGeometry(0.55, 8, 6).scale(1.35, 0.9, 0.9), 0xfbf7ee, x, 0.95, z);
      k.ball(0.24, 0x4a4038, x + 0.75, 1.15, z);
      for (const u of [-0.4, 0.4]) k.post(0.06, 0.6, 0x4a4038, x + u, 0.4, z);
    }
    k.box(24, 0.1, 0.12, 0x9a6a42, 0, 1, 7);
    for (let i = -6; i <= 6; i++) if (i) k.box(0.18, 1.2, 0.18, 0x9a6a42, i * 2, 0.6, 7);
  },

  /** The Ram Mandir at Ayodhya. */
  Ayodhya(k) {
    const stone = 0xe9ae86;
    const pale = 0xf6cfae;
    const cap = 0xcf8a62;
    k.box(28, 2, 17, pale, 0, 1, -3);
    k.box(28.6, 0.3, 17.6, cap, 0, 2.1, -3);
    for (let i = 0; i < 8; i++) k.box(6.4, 0.27, 0.55, pale, 0, 2 - i * 0.25, 5.8 + i * 0.5);
    k.box(22, 4.2, 11, stone, 0, 4.3, -4);
    k.box(22.6, 0.36, 11.6, cap, 0, 6.5, -4);
    for (let i = -5; i <= 5; i++) {
      opening(k, 0.62, 2, pale, i ? 0x7a4430 : 0x9a5a34, i * 1.95, 2.3, 1.55);
      k.box(0.3, 3.8, 0.3, pale, i * 1.95 + 0.97, 4.2, 1.7);
    }
    k.box(13, 2.4, 8, stone, 0, 7.8, -4);
    for (let i = -3; i <= 3; i++) opening(k, 0.46, 1, pale, 0x7a4430, i * 1.75, 6.8, 0.04);
    k.box(13.5, 0.3, 8.5, cap, 0, 9.1, -4);
    shikhara(k, stone, pale, 0, 8.6, -7, 3, 9.6);
    for (const x of [-2.5, 2.5]) shikhara(k, stone, pale, x, 8.6, -6, 1.3, 6.2, LIGHT);
    // The halls in front, each under its own stepped dome.
    for (const [x, z, y, r] of [[0, -1.6, 9.2, 2.2], [-6.6, -3.4, 6.6, 2.1], [6.6, -3.4, 6.6, 2.1], [0, 1.6, 6.6, 1.7]]) {
      for (let i = 0; i < 4; i++) k.tower(r * (1.1 - i * 0.22), r * (1 - i * 0.22), r * 0.34, i % 2 ? pale : stone, x, y + i * r * 0.33, z, 12);
      k.ball(r * 0.16, 0xf5b301, x, y + r * 1.45, z);
    }
    for (const x of [-12, 12]) shikhara(k, stone, pale, x, 2.2, 0, 1.3, 6.4, LIGHT);
    k.post(0.07, 2.6, 0x8a5a2b, 0, 19.4, -7);
    pennant(k, 0, 20.1, -7, 2.4, 1.3, 0xff7a1a);
  },

  /** Vishram Ghat at Mathura on the Yamuna. */
  Mathura(k) {
    const red = 0xc9705a;
    const cream = 0xf6e2bc;
    k.box(30, 0.7, 11, 0xd9b08a, 0, 0.35, -1);
    archway(k, 8, 9.4, 2.6, 2.1, 4.4, cream, 0, 0.6, 0);
    k.box(8.8, 0.4, 3.3, red, 0, 10, 0);
    for (const s of [-1, 1]) {
      opening(k, 0.44, 1.2, red, 0x7a4a3a, s * 3.1, 6.4, 1.34);
      opening(k, 0.44, 1.2, red, 0x7a4a3a, s * 3.1, 2.6, 1.34);
      chhatri(k, 1, cream, red, s * 3, 10.2, 0);
      // Arcades to both sides.
      for (let i = 0; i < 3; i++) archway(k, 3.6, 5, 1.8, 1.1, 2.3, red, s * (5.8 + i * 3.6), 0.6, 0);
      k.box(11.2, 0.36, 2.3, cream, s * 9.4, 5.7, 0);
      for (let i = 0; i < 3; i++) chhatri(k, 0.78, cream, cream, s * (5.8 + i * 3.6), 5.9, 0);
    }
    chhatri(k, 1.5, cream, red, 0, 10.2, 0);
    // Bells hung in the great arch.
    for (const x of [-0.8, 0, 0.8]) {
      k.box(0.04, 1.4, 0.04, 0x5a4a3a, x, 6.8 - Math.abs(x) * 0.6, 0.2);
      k.cone(0.34, 0.55, 0xd9a520, x, 5.7 - Math.abs(x) * 0.6, 0.2, 10);
    }
    // Temples and the far bank across the water.
    k.box(130, 1, 14, 0xc9b48c, 0, 0.5, -44);
    for (const [x, r, h, c] of [[-24, 2.6, 13, 0xe8833a], [-13, 2, 10, cream], [15, 2.8, 14, red], [26, 2, 10, cream]]) {
      k.box(r * 3.4, 4, 6, c === cream ? red : cream, x, 3, -42);
      shikhara(k, c, 0xf5b301, x, 5, -42, r, h, LIGHT);
    }
    for (const [x, z, t, c] of [[-9.5, -11, 1, 0xd9382f], [10, -12, 2, 0x3f86b8], [2, -20, 1.5, 0xf2b01e], [-18, -20, 0.6, 0x3c9a4e]]) boat(k, x, z, t, 1.35, 0x8a5a2b, c);
  },

  /** Rumi Darwaza, the great gate of Lucknow. */
  Lucknow(k) {
    const lime = 0xeed6a6;
    const pale = 0xfdf0d2;
    const line = 0xcfa86c;
    k.box(30, 0.5, 9, 0xc99a74, 0, 0.25, -1);
    archway(k, 15, 13, 3.4, 4.6, 5.2, lime, 0, 0.4, -1.6);
    // The half dome behind the arch, cut by a smaller doorway.
    k.box(9.4, 11.4, 0.4, 0xd9bb86, 0, 6, -3.2);
    archway(k, 9.6, 8, 1, 1.7, 3.4, pale, 0, 0.4, -3.4);
    k.arch(1.6, 3.4, 0x8a6a4a, 0, 0.4, -2.86, 0, k.lit);
    for (const s of [-1, 1]) opening(k, 0.6, 1.5, line, 0x8a6a4a, s * 3.2, 5, -2.86);
    // Lotus petals fanned around the edge of the arch.
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI * (i / 18);
      const x = -Math.cos(a) * 4.9;
      const y = 5.6 + Math.sin(a) * 6.7;
      beam(k, [x, y, 0.2], [x * 1.13, y + Math.sin(a) * 0.9, 0.7], 0.3, i % 2 ? pale : lime);
    }
    k.box(15.5, 0.4, 4, line, 0, 13.4, -1.6);
    for (let i = -7; i <= 7; i++) k.add(k.lit, onion(0.34, 8), pale, i, 13.6, 0);
    k.tower(1.9, 1.7, 2, lime, 0, 13.6, -1.6, 8);
    for (let i = -1; i <= 1; i++) opening(k, 0.34, 0.9, pale, 0x8a6a4a, Math.sin(i * 0.785) * 1.74, 13.9, -1.6 + Math.cos(i * 0.785) * 1.74, i * 0.785);
    k.add(k.lit, onion(1.6, 16), lime, 0, 15.6, -1.6);
    for (const s of [-1, 1]) {
      k.tower(1.5, 1.2, 13.4, lime, s * 8.4, 0.4, -1, 8);
      for (const y of [4, 7.4, 10.8, 13.6]) k.tower(1.62, 1.62, 0.26, line, s * 8.4, y, -1, 8);
      for (const y of [1.4, 4.9, 8.4]) opening(k, 0.4, 1.1, pale, 0x8a6a4a, s * 8.4, y, 0.36);
      chhatri(k, 1.1, lime, pale, s * 8.4, 13.8, -1);
      k.box(6, 6.4, 3, lime, s * 12.4, 3.6, -1.8);
      k.box(6.3, 0.3, 3.4, line, s * 12.4, 6.9, -1.8);
      for (const u of [-1.5, 1.5]) for (const y of [0.8, 4.1]) opening(k, 0.6, 1.3, pale, 0x8a6a4a, s * 12.4 + u, y, -0.27);
      chhatri(k, 0.8, lime, pale, s * 14.6, 7.1, -1.4);
    }
  },
};
