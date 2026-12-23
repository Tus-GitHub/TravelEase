/**
 * Marigold petals thrown outwards, as a Lottie animation written by hand (one second, 120 x 120).
 * Decoration only: it plays around a confirmation tick that is already on screen.
 */
const PETALS = 12;
const COLOURS = [[0.96, 0.62, 0.04, 1], [0.92, 0.35, 0.05, 1], [0.99, 0.75, 0.18, 1]];

const still = (k: unknown) => ({ a: 0, k });
const moving = (from: number[], to: number[], start: number, end: number) => {
  const all = (v: number) => from.map(() => v);
  return { a: 1, k: [{ t: start, s: from, i: { x: all(0.2), y: all(1) }, o: { x: all(0.2), y: all(0.6) } }, { t: end, s: to }] };
};

const petal = (i: number) => {
  const angle = (i / PETALS) * Math.PI * 2;
  const reach = 46 + (i % 3) * 5;
  const start = (i % 4) * 2;
  const at = (r: number) => [60 + Math.cos(angle) * r, 60 + Math.sin(angle) * r, 0];
  return {
    ddd: 0, ind: i + 1, ty: 4, nm: `Petal ${i + 1}`, sr: 1, ao: 0, ip: start, op: 60, st: 0, bm: 0,
    ks: {
      o: moving([100], [0], 26 + start, 54),
      r: moving([(angle * 180) / Math.PI], [(angle * 180) / Math.PI + 70], start, 54),
      p: moving(at(22), at(reach), start, 46),
      a: still([0, 0, 0]),
      s: moving([40, 40, 100], [100, 100, 100], start, 24),
    },
    shapes: [{
      ty: "gr",
      it: [
        { ty: "el", d: 1, p: still([0, 0]), s: still([9, 5]) },
        { ty: "fl", c: still(COLOURS[i % COLOURS.length]), o: still(100), r: 1 },
        { ty: "tr", p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
      ],
    }],
  };
};

/** Copied through JSON because Lottie rewrites the lists it is given. */
export const petals = (): unknown =>
  JSON.parse(JSON.stringify({
    v: "5.13.0", fr: 60, ip: 0, op: 60, w: 120, h: 120, nm: "Petals", ddd: 0, assets: [],
    layers: Array.from({ length: PETALS }, (_, i) => petal(i)),
  }));
