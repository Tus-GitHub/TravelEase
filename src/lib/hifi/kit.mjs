// Building blocks shared by the street and the city views. Everything added here is merged into two
// meshes at the end (lit and glowing), so a phone can draw a whole place in a few steps.
import {
  BoxGeometry, Color, ConeGeometry, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Shape, ShapeGeometry, SphereGeometry, Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** A repeatable scatter, so a place is the same on every visit and in the arrival picture. */
export function dice(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** The pointed arch of a haveli window. */
export function archShape(w, h) {
  const s = new Shape();
  s.moveTo(-w, 0);
  s.lineTo(-w, h);
  s.quadraticCurveTo(-w * 0.9, h + w * 0.9, 0, h + w * 1.45);
  s.quadraticCurveTo(w * 0.9, h + w * 0.9, w, h);
  s.lineTo(w, 0);
  return s;
}

export function createKit(group) {
  const lit = [];
  const glow = [];
  let frame = null;

  function add(list, geometry, color, x = 0, y = 0, z = 0, turn = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    g.deleteAttribute("uv");
    if (turn) g.rotateY(turn);
    g.translate(x, y, z);
    if (frame) g.applyMatrix4(frame);
    const c = new Color(color);
    const n = g.getAttribute("position").count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    list.push(g);
  }
  return {
    lit,
    glow,
    add,
    box: (w, h, d, color, x, y, z, turn = 0, list = lit) => add(list, new BoxGeometry(w, h, d), color, x, y, z, turn),
    post: (r, h, color, x, y, z, list = lit) => add(list, new CylinderGeometry(r, r, h, 8), color, x, y, z),
    /** A round tower that may narrow towards the top. */
    tower: (bottom, top, h, color, x, y, z, sides = 10) => add(lit, new CylinderGeometry(top, bottom, h, sides), color, x, y + h / 2, z),
    ball: (r, color, x, y, z, list = lit) => add(list, new SphereGeometry(r, 10, 8), color, x, y, z),
    dome: (r, color, x, y, z) => add(lit, new SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), color, x, y, z),
    cone: (r, h, color, x, y, z, sides = 8, turn = 0) => add(lit, new ConeGeometry(r, h, sides), color, x, y + h / 2, z, turn),
    /** A flat arch facing +z before it is turned. */
    arch: (w, h, color, x, y, z, turn = 0, list = glow) => add(list, new ShapeGeometry(archShape(w, h), 6), color, x, y, z, turn),
    lay: (w, d, color, z, y = 0, x = 0) => add(lit, new PlaneGeometry(w, d).rotateX(-Math.PI / 2), color, x, y, z),
    leaf: (r, color, x, y, z) => add(lit, new IcosahedronGeometry(r, 1), color, x, y, z),
    /** Builds something around its own origin, then sets it down here. */
    within(x, y, z, turn, scale, build) {
      const before = frame;
      const here = new Matrix4().makeRotationY(turn).setPosition(x, y, z).scale(new Vector3(scale, scale, scale));
      frame = before ? before.clone().multiply(here) : here;
      build();
      frame = before;
    },
    finish() {
      for (const [list, material] of [
        [lit, new MeshLambertMaterial({ vertexColors: true })],
        [glow, new MeshBasicMaterial({ vertexColors: true, toneMapped: false })],
      ]) {
        if (!list.length) continue;
        group.add(new Mesh(mergeGeometries(list), material));
        for (const g of list) g.dispose();
      }
    },
  };
}

/** Frees everything a group holds on the graphics card. */
export function clear(group) {
  group.traverse((o) => {
    o.geometry?.dispose();
    for (const material of [o.material].flat().filter(Boolean)) {
      material.map?.dispose();
      material.dispose();
    }
  });
}
