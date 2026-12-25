// Landmarks of the cities in the West and Central regions. See landmarks.mjs for how they stand.
import { CylinderGeometry } from "three";
import { archway, bastion, beam, boat, chhatri, ghat, mound, onion, opening, pennant, prism, shikhara } from "./shapes.mjs";

const LIGHT = [0.3, 0.62];

export const WEST_AND_CENTRAL = {
  /** Shaniwar Wada, the fort of the Peshwas in Pune. */
  Pune(k) {
    const stone = 0x9a8470;
    const brick = 0xc08a62;
    const wood = 0x6b4426;
    for (const s of [-1, 1]) {
      k.box(15, 5.6, 2.6, brick, s * 13.4, 2.8, -3);
      k.box(15, 1.8, 2.9, stone, s * 13.4, 0.9, -3);
      for (let i = 0; i < 9; i++) k.box(1, 0.8, 2.6, brick, s * (6.8 + i * 1.65), 5.9, -3);
      for (let i = 0; i < 4; i++) opening(k, 0.4, 1, 0xe3c08a, 0x4a3426, s * (8.6 + i * 3.3), 3, -1.68);
      bastion(k, 2.7, 9, brick, stone, s * 5.4, 0, -1);
      k.tower(3.2, 3, 3, stone, s * 5.4, 0, -1, 14);
      bastion(k, 2.2, 7, brick, stone, s * 19.4, 0, -2.4);
    }
    // The Delhi gate, with its spiked doors.
    archway(k, 6.4, 9.6, 3.2, 1.8, 4.2, brick, 0, 0, -1);
    k.box(3.6, 6.4, 0.3, wood, 0, 3.2, -1.2);
    k.box(0.1, 6.2, 0.1, 0x2f1c10, 0, 3.1, -1);
    for (let y = 1; y < 6; y += 0.85) for (const x of [-1.3, -0.75, 0.75, 1.3]) k.add(k.lit, new CylinderGeometry(0.02, 0.13, 0.4, 5).rotateX(Math.PI / 2), 0x3a3f46, x, y, -0.86);
    k.box(6.8, 0.4, 3.8, stone, 0, 9.7, -1);
    // The wooden gallery on top.
    k.box(10.4, 0.3, 4, wood, 0, 10.1, -1);
    for (let i = -4; i <= 4; i++) for (const z of [0.7, -2.7]) k.box(0.26, 2.6, 0.26, wood, i * 1.22, 11.5, z);
    for (let i = -4; i < 4; i++) opening(k, 0.44, 1.2, 0x9a6a42, 0xffc774, (i + 0.5) * 1.22, 10.3, -0.4);
    k.box(10, 2.4, 0.2, 0x8a5a36, 0, 11.4, -0.62);
    k.box(10.8, 0.3, 4.4, wood, 0, 12.9, -1);
    prism(k, 5.4, 2, 11.6, 0xb5533a, 0, 13, -1, Math.PI / 2);
    k.post(0.08, 3.6, 0xf4ead2, 0, 16.4, -1);
    pennant(k, 0, 17.4, -1, 2.3, 1.5, 0xff8a1a);
    for (const s of [-1, 1]) {
      k.box(11, 0.4, 6, 0x5f9a48, s * 11, 0.2, 4.4);
      for (let i = 0; i < 6; i++) k.leaf(0.6, i % 2 ? 0x3b7443 : 0x4f8a3e, s * (6.4 + i * 1.9), 0.7, 7);
    }
  },

  /** The dark stone temple of Trimbakeshwar near Nashik. */
  Nashik(k) {
    const basalt = 0x77706e;
    const edge = 0x94897f;
    // Flat-topped hills of the Sahyadri.
    for (const [x, z, r, h, c] of [[-24, -46, 19, 13, 0x5f8f55], [8, -52, 24, 17, 0x558550], [34, -44, 16, 11, 0x68995a]]) {
      k.tower(r, r * 0.52, h, c, x, 0, z, 9);
      k.tower(r * 0.5, r * 0.44, h * 0.26, 0x8a7f6c, x, h, z, 9);
      k.tower(r * 0.44, r * 0.42, 0.6, 0x6fa35c, x, h * 1.26, z, 9);
    }
    k.box(28, 1.2, 16, 0x8a827a, 0, 0.6, -3);
    k.box(29, 2.4, 1, basalt, 0, 1.8, -10.6);
    k.box(11, 4, 9, basalt, 0, 3.2, -5);
    for (let i = 0; i < 4; i++) k.box(11.4, 0.2, 9.4, edge, 0, 1.8 + i * 1, -5);
    shikhara(k, basalt, edge, 0, 5.2, -6, 3.2, 10.8);
    for (const [x, z, r, h] of [[-3, -3.6, 1.3, 6], [3, -3.6, 1.3, 6], [-4.6, -5, 1, 4.2], [4.6, -5, 1, 4.2], [0, -3, 1.5, 7]]) shikhara(k, basalt, edge, x, 5.2, z, r, h, LIGHT);
    // The hall in front, with three porches.
    k.box(7.4, 3.4, 5, basalt, 0, 2.9, 1.4);
    for (let i = 0; i < 5; i++) k.box(7.6 - i * 1.35, 0.55, 5.2 - i * 0.9, i % 2 ? edge : basalt, 0, 4.9 + i * 0.52, 1.4);
    k.ball(0.32, 0xf5b301, 0, 7.8, 1.4);
    opening(k, 1, 1.9, edge, 0x2a2220, 0, 1.2, 3.94);
    for (const s of [-1, 1]) {
      opening(k, 0.46, 1.3, edge, 0x2a2220, s * 2.4, 1.5, 3.94);
      k.box(3, 3, 3.6, basalt, s * 6, 2.7, -4);
      for (let i = 0; i < 3; i++) k.box(3.2 - i * 0.9, 0.5, 3.8 - i, i % 2 ? edge : basalt, s * 6, 4.4 + i * 0.5, -4);
      k.tower(0.7, 0.5, 5.4, edge, s * 9.6, 1.2, 2, 10);
      for (let i = 0; i < 4; i++) for (const u of [-0.7, 0.7]) k.ball(0.16, 0xffc05a, s * 9.6 + u, 2.6 + i * 1.1, 2.3, k.glow);
    }
    for (let i = 0; i < 4; i++) k.box(6, 0.3, 0.7, edge, 0, 1 - i * 0.3, 5.3 + i * 0.7);
    pennant(k, 0, 17, -6, 2.2, 1.2, 0xff7a1a);
    k.post(0.06, 2, 0x5a3823, 0, 16.8, -6);
  },

  /** Bibi Ka Maqbara at Chhatrapati Sambhajinagar. */
  "Chhatrapati Sambhajinagar"(k) {
    const marble = 0xf7eee0;
    const shade = 0xd9c9b4;
    k.box(21, 2, 14, 0xe3cdb0, 0, 1, -2);
    k.box(21.4, 0.24, 14.4, marble, 0, 2, -2);
    k.box(9, 6.4, 8, marble, 0, 5.2, -2);
    k.box(4.4, 7.8, 0.8, marble, 0, 5.9, 2.2);
    opening(k, 1.5, 3.6, shade, 0x8f8278, 0, 2, 2.6);
    for (const x of [-3.3, 3.3]) for (const y of [2.4, 5.4]) opening(k, 0.6, 1.2, shade, 0xa3958a, x, y, 2);
    k.box(9.4, 0.3, 8.4, shade, 0, 8.4, -2);
    k.tower(2.3, 2.3, 1.7, marble, 0, 8.4, -2, 18);
    k.add(k.lit, onion(2.55, 22), marble, 0, 10, -2);
    k.post(0.07, 1.4, 0xd9a520, 0, 15.6, -2);
    for (const x of [-3.7, 3.7]) for (const z of [-5.2, 1.2]) {
      chhatri(k, 0.86, marble, marble, x, 8.5, z);
      k.tower(0.34, 0.26, 3.6, marble, x + Math.sign(x) * 0.7, 8.4, z, 8);
      k.dome(0.36, marble, x + Math.sign(x) * 0.7, 12, z);
    }
    // Its minarets stand close, and nearly as tall as the dome.
    for (const x of [-9, 9]) for (const z of [-7.4, 3.6]) {
      k.tower(1.05, 0.72, 11.4, marble, x, 2, z, 8);
      for (const y of [5.4, 9, 12.6]) k.tower(1.15, 1.15, 0.24, shade, x, y, z, 8);
      chhatri(k, 0.72, marble, marble, x, 13.4, z);
    }
    for (let i = 0; i < 5; i++) k.box(4, 0.4, 0.5, marble, 0, 1.8 - i * 0.4, 5.2 + i * 0.5);
  },

  /** The Sidi Saiyyed mosque in Ahmedabad and its tree carved in stone. */
  Ahmedabad(k) {
    const stone = 0xe3b274;
    const pale = 0xf3cf96;
    const dark = 0x9a6c3e;
    const sky = 0xffe2b0;
    k.box(30, 1, 12, pale, 0, 0.5, -3);
    k.box(27, 0.5, 5, dark, 0, 11.9, -3);
    // Five deep arches; the light comes through the carving in the middle ones.
    for (let i = -2; i <= 2; i++) {
      const x = i * 5.2;
      archway(k, 5.2, 10.6, 2.2, 2, 5.2, stone, x, 1, -2);
      k.arch(2, 5.2, i % 2 ? sky : 0xffd59a, x, 1, -3);
      k.box(4, 2.2, 0.3, stone, x, 2.1, -2.6);
      if (Math.abs(i) === 2) {
        // Panels of plain lattice.
        for (let n = -3; n <= 3; n++) k.box(0.1, 6.6, 0.16, dark, x + n * 0.5, 5.6, -2.8);
        for (let n = 0; n < 9; n++) k.box(3.8, 0.1, 0.16, dark, x, 3.4 + n * 0.62, -2.8);
        continue;
      }
      // The tree of life: a stem and branches that curl over each other.
      const z = -2.7;
      const twig = (a, b, r) => beam(k, [x + a[0], a[1], z], [x + b[0], b[1], z], r, dark);
      twig([0, 3], [0.1, 5.2], 0.2);
      twig([0.1, 5.2], [-0.05, 7.4], 0.14);
      for (const s of [-1, 1]) for (const [y, w, up] of [[3.8, 1.75, 0.5], [4.7, 1.8, 0.9], [5.6, 1.6, 1], [6.4, 1.2, 1]]) {
        twig([0, y], [s * w * 0.55, y + up], 0.1);
        twig([s * w * 0.55, y + up], [s * w, y + up * 0.55], 0.08);
        twig([s * w * 0.4, y + up * 0.75], [s * w * 0.5, y + up + 0.55], 0.06);
        for (const [u, v] of [[1, 0.55], [0.72, 0.95], [0.5, 1.5]]) k.add(k.lit, new CylinderGeometry(0.2, 0.2, 0.1, 7).rotateX(Math.PI / 2), dark, x + s * w * u, y + up * v, z);
      }
    }
    for (let i = -13; i <= 13; i++) k.box(0.62, 0.8, 0.5, stone, i, 12.5, -1.2);
    for (const y of [3.1, 9.9]) k.box(26.2, 0.24, 0.3, pale, 0, y, -0.8);
    for (const s of [-1, 1]) {
      k.tower(1.3, 1.05, 14, stone, s * 14, 1, -2, 10);
      for (const y of [4, 7.4, 10.8, 14.4]) k.tower(1.45, 1.45, 0.3, pale, s * 14, y, -2, 10);
      chhatri(k, 0.95, pale, stone, s * 14, 15, -2);
    }
    for (const x of [-7, 0, 7]) k.dome(2, stone, x, 12, -4.4);
  },

  /** The Dwarkadhish temple above the sea at Dwarka. */
  Dwarka(k) {
    const stone = 0xd9c4a0;
    const cap = 0xb39a74;
    ghat(k, 28, 5, 0.42, 0.9, 0xe3cfa8, 0xcdb68c, 0, 2.1, 3.4);
    k.box(28, 2.1, 11, 0xcdb68c, 0, 1.05, -2);
    // Five open storeys on pillars.
    for (let i = 0; i < 5; i++) {
      const w = 13 - i * 1.7;
      const y = 2.1 + i * 2;
      k.box(w - 1, 1.7, 5.4 - i * 0.5, 0x8f7a5c, -3, y + 0.85, 0);
      k.box(w + 0.5, 0.34, 7 - i * 0.55, stone, -3, y + 1.86, 0);
      const n = Math.floor(w / 1.3);
      for (let p = 0; p <= n; p++) k.box(0.34, 1.7, 0.34, stone, -3 - w / 2 + 0.2 + (p / n) * (w - 0.4), y + 0.85, 3.2 - i * 0.26);
    }
    for (let i = 0; i < 4; i++) k.tower(2.1 - i * 0.5, 1.8 - i * 0.5, 0.62, i % 2 ? cap : stone, -3, 12.1 + i * 0.6, 0, 12);
    k.ball(0.28, 0xf5b301, -3, 14.8, 0);
    // The spire, and the great flag that is changed five times a day.
    k.box(6.4, 4, 6, stone, 5.4, 4.1, -2.4);
    shikhara(k, stone, cap, 5.4, 6, -2.4, 2.9, 10.6);
    for (const [x, z, r, h] of [[2.9, -0.6, 1, 5], [7.9, -0.6, 1, 5], [5.4, 0, 1.3, 6.4]]) shikhara(k, stone, cap, x, 6, z, r, h, LIGHT);
    k.post(0.1, 5, 0x7a5a3a, 5.4, 18.4, -2.4);
    const cloth = [0xd9382f, 0xf5c531, 0x2f8a4a, 0xff8a1a, 0xe0447a, 0xd9382f];
    for (let i = 0; i < 6; i++) k.box(0.97, 2.5 - i * 0.36, 0.05, cloth[i], 5.95 + i * 0.95, 19.4 - i * 0.1, -2.4, 0, k.glow);
    for (const s of [-1, 1]) shikhara(k, stone, cap, s * 12, 2.1, -1, 1.5, 6.6, LIGHT);
    for (const [x, z, t] of [[-19, -14, 0.8], [15, -18, 2]]) boat(k, x, z, t, 1.4, 0x3f86b8);
  },

  /** The blue-tiled palace of Man Singh in the fort of Gwalior. */
  Gwalior(k) {
    const stone = 0xdcae74;
    const line = 0xb98650;
    const blue = 0x2f86b0;
    const rock = [0xa8825c, 0x967350, 0xb58e66];
    for (let i = -6; i <= 6; i++) {
      const h = 5 - Math.abs(i) * 0.24 + ((i + 9) % 3) * 0.3;
      k.add(k.lit, new CylinderGeometry(2.6, 3.4, h, 6), rock[(i + 9) % 3], i * 2.7, h / 2, -2 + (i % 2) * 0.5, i);
    }
    k.box(32, 9, 6, stone, 0, 8.7, -5);
    for (const y of [5.4, 8.4, 11.4]) k.box(32.2, 0.24, 6.2, line, 0, y, -5);
    // Bands of tiles: a line of blue, and small yellow ducks.
    k.box(32.1, 0.8, 6.12, blue, 0, 12.3, -5);
    for (let i = -15; i <= 15; i++) k.box(0.42, 0.34, 0.06, 0xf5c531, i * 1.02, 12.3, -1.9);
    for (let i = -7; i <= 7; i++) k.box(1, 1.5, 0.08, i % 2 ? blue : 0x3f9a7a, i * 2.1, 9.8, -1.97);
    for (let i = -16; i <= 16; i++) k.box(0.5, 0.6, 0.5, stone, i * 0.96, 13.5, -2.3);
    for (const x of [-15, -9, -3, 3, 9, 15]) {
      k.tower(1.8, 1.55, 11.4, stone, x, 3.4, -1.8, 14);
      for (const y of [6.8, 9.6, 14.4]) k.tower(1.76, 1.76, 0.24, line, x, y, -1.8, 14);
      k.tower(1.7, 1.66, 0.9, blue, x, 11.8, -1.8, 14);
      for (const y of [7.6, 10]) opening(k, 0.34, 0.8, line, 0x5a3a26, x, y, -0.12);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        k.post(0.12, 1.3, stone, x + Math.sin(a) * 1.25, 15.4, -1.8 + Math.cos(a) * 1.25);
      }
      k.tower(1.7, 1.7, 0.2, line, x, 16, -1.8, 14);
      k.dome(1.4, 0xe9c48c, x, 16.2, -1.8);
      k.post(0.06, 0.8, 0xf5b301, x, 17.9, -1.8);
    }
    // The ramp and the elephant gate.
    archway(k, 5.4, 7.4, 1.6, 1.6, 3.2, stone, 0, 0, 2.6);
    k.box(3.4, 5.4, 0.1, 0x5a3a26, 0, 2.7, 1.9);
    k.box(5.8, 0.3, 2, blue, 0, 7.4, 2.6);
    for (const s of [-1, 1]) {
      k.tower(1.2, 1, 7.4, stone, s * 3.4, 0, 2.6, 12);
      chhatri(k, 0.9, stone, 0xe9c48c, s * 3.4, 7.4, 2.6);
    }
  },

  /** Rajwada, the seven-storeyed palace of the Holkars in Indore. */
  Indore(k) {
    const stone = 0xd9c3a0;
    const wood = 0x8f4f34;
    const dark = 0x5f3222;
    const pale = 0xf3e3c4;
    k.box(30, 0.5, 9, 0xc9b08c, 0, 0.25, -1);
    for (const s of [-1, 1]) {
      k.box(9, 6.4, 5, stone, s * 11.4, 3.5, -3);
      k.box(9.4, 0.3, 5.6, wood, s * 11.4, 6.8, -3);
      prism(k, 6, 1.3, 9.6, dark, s * 11.4, 6.9, -3, Math.PI / 2);
      for (let i = -2; i <= 2; i++) for (const y of [0.8, 3.8]) opening(k, 0.52, 1.3, pale, y > 2 ? 0xffc774 : 0x6a4a36, s * 11.4 + i * 1.7, y, -0.47);
      bastion(k, 1.8, 8.4, stone, pale, s * 7, 0.4, -0.6);
    }
    k.box(12.4, 6.4, 5, stone, 0, 3.6, -2);
    archway(k, 5.6, 6.2, 0.9, 1.65, 3.2, pale, 0, 0.5, 0.8);
    k.box(3.5, 5.2, 0.12, dark, 0, 3.1, 0.42);
    for (let y = 1.2; y < 5; y += 0.9) for (const x of [-1.1, -0.4, 0.4, 1.1]) k.ball(0.09, 0xd9a520, x, y, 0.52);
    k.box(13, 0.36, 5.8, pale, 0, 6.8, -2);
    // Four storeys of wood above three of stone.
    for (let f = 0; f < 4; f++) {
      const w = 12.4 - f * 1.1;
      const y = 7 + f * 2.2;
      k.box(w, 2, 4.6 - f * 0.3, wood, 0, y + 1, -2);
      k.box(w + 1.2, 0.2, 5.8 - f * 0.3, dark, 0, y + 2.08, -2);
      const n = 7 - Math.floor(f / 2) * 2;
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * (w / n);
        opening(k, 0.46, 0.95, 0xc98a5a, (i + f) % 3 ? dark : 0xffc774, x, y + 0.4, 0.32 - f * 0.15);
        k.box(0.18, 1.9, 0.18, 0xc98a5a, x + w / n / 2, y + 1, 0.6 - f * 0.15);
      }
      k.box(w + 0.6, 0.5, 0.14, 0xb9714a, 0, y + 0.3, 0.8 - f * 0.15);
    }
    prism(k, 5.6, 1.9, 9.8, dark, 0, 15.9, -2, Math.PI / 2);
    for (const x of [-4.4, 4.4]) chhatri(k, 0.7, wood, dark, x, 15.9, -0.6);
    k.post(0.07, 2.4, pale, 0, 18.6, -2);
    pennant(k, 0, 19.2, -2, 2, 1.2, 0xff7a1a);
  },

  /** Mahakaleshwar at Ujjain, beside the Shipra. */
  Ujjain(k) {
    const stone = 0xf0d6a8;
    const red = 0xc7553d;
    const gold = 0xf0b32e;
    mound(k, 26, 5, 12, 0x7a9a55, -30, -34);
    k.box(28, 1.6, 15, 0xd9b98c, 0, 0.8, -3);
    k.box(28.4, 0.24, 15.4, red, 0, 1.6, -3);
    for (let i = 0; i < 5; i++) k.box(7, 0.32, 0.6, 0xf3e0be, 0, 1.44 - i * 0.32, 5 + i * 0.6);
    // Halls in three storeys, then the spire crowded with little ones.
    k.box(17, 3.4, 8, stone, 0, 3.3, -3);
    k.box(17.6, 0.36, 8.6, red, 0, 5.1, -3);
    k.box(12, 2.8, 7, stone, 0, 6.6, -3.4);
    k.box(12.5, 0.32, 7.5, red, 0, 8.1, -3.4);
    for (let i = -4; i <= 4; i++) opening(k, 0.6, 1.5, red, i ? 0x7a4430 : 0x5a2a20, i * 1.8, 1.8, 1.04);
    for (let i = -3; i <= 3; i++) opening(k, 0.48, 1, red, i % 2 ? 0x7a4430 : 0xffc774, i * 1.6, 5.6, 0.14);
    shikhara(k, stone, red, 0, 8.2, -4, 2.7, 9.6);
    for (const [x, z, y, r, h] of [[-2.6, -2.2, 8.2, 1.1, 5.2], [2.6, -2.2, 8.2, 1.1, 5.2], [0, -1.4, 8.2, 1.3, 6.2], [-4.6, -3, 8.2, 0.9, 3.6], [4.6, -3, 8.2, 0.9, 3.6], [-7.2, -2, 5.2, 1, 4], [7.2, -2, 5.2, 1, 4]]) shikhara(k, stone, red, x, y, z, r, h, LIGHT);
    for (const s of [-1, 1]) {
      k.box(4.4, 3, 4.4, 0xe3895a, s * 11.4, 3.1, -1);
      shikhara(k, 0xe3895a, gold, s * 11.4, 4.6, -1, 1.7, 6.6, LIGHT);
      opening(k, 0.6, 1.4, gold, 0x5a2a20, s * 11.4, 1.8, 1.24);
      k.tower(0.44, 0.3, 5.6, 0x8a7f74, s * 5.6, 0, 7.4, 8);
      for (let i = 0; i < 4; i++) for (const u of [-0.5, 0.5]) k.ball(0.14, 0xffc05a, s * 5.6 + u, 1.8 + i * 1.1, 7.6, k.glow);
    }
    k.post(0.07, 2.4, 0x7a5a3a, 0, 19, -4);
    pennant(k, 0, 19.6, -4, 2.3, 1.3, 0xff7a1a);
    for (const [x, z, t] of [[-20, 7, 0.4], [-18, -2, 1.2]]) boat(k, x, z, t, 1.1, 0xd9603c);
  },
};
