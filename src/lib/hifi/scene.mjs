// What stands in the Hi-Fi view. Everything still is merged into two meshes (lit and glowing) so a
// phone can draw it; only the signs, flowers, kites, birds and petals are separate.
import {
  AdditiveBlending, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CircleGeometry, Color,
  ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, HemisphereLight,
  IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry,
  Points, PointsMaterial, Quaternion, RepeatWrapping, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry,
  Sprite, SpriteMaterial, TorusGeometry, Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { canvasTexture, plate, roadPicture } from "./paint.mjs";
import { BOARD_Z, GATE_Z, PLACES, ROAD_END } from "./plan.mjs";

export const HAZE = 0xf0a96e;

/** A repeatable scatter, so the street is the same on every visit and in the arrival picture. */
function dice(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function buildScene({ fonts, signs, board, stones }) {
  const group = new Group();
  const random = dice(20260);
  const lit = [];
  const glow = [];
  const kept = []; // textures and materials the caller does not know about

  function add(list, geometry, color, x = 0, y = 0, z = 0, turn = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    g.deleteAttribute("uv");
    if (turn) g.rotateY(turn);
    g.translate(x, y, z);
    const c = new Color(color);
    const n = g.getAttribute("position").count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    list.push(g);
  }
  const box = (w, h, d, color, x, y, z, turn = 0, list = lit) => add(list, new BoxGeometry(w, h, d), color, x, y, z, turn);
  const post = (r, h, color, x, y, z, list = lit) => add(list, new CylinderGeometry(r, r, h, 8), color, x, y, z);
  const ball = (r, color, x, y, z, list = lit) => add(list, new SphereGeometry(r, 10, 8), color, x, y, z);
  const dome = (r, color, x, y, z) => add(lit, new SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), color, x, y, z);

  const flat = (map, w, h, options = {}) => {
    const material = new MeshBasicMaterial({ map, toneMapped: false, ...options });
    const mesh = new Mesh(new PlaneGeometry(w, h), material);
    group.add(mesh);
    return mesh;
  };

  /* ---- Sky and light ---- */
  const sky = new Mesh(
    new SphereGeometry(400, 32, 20),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime; varying vec3 vDir;
        float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
        float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
        void main(){
          vec3 d=normalize(vDir); float y=max(d.y,0.0);
          vec3 c=mix(vec3(1.00,0.68,0.40), vec3(0.93,0.56,0.55), smoothstep(0.0,0.16,y));
          c=mix(c, vec3(0.22,0.42,0.66), smoothstep(0.12,0.5,y));
          c=mix(c, vec3(0.07,0.13,0.33), smoothstep(0.45,1.0,y));
          // Laid on a flat ceiling, so there is no seam and far clouds thin into streaks.
          vec2 q=d.xz/(y+0.2)*vec2(1.7,3.4)+vec2(uTime*0.012,0.0);
          float cloud=noise(q)*0.6+noise(q*2.3)*0.4;
          c=mix(c, vec3(1.0,0.83,0.66), smoothstep(0.56,0.82,cloud)*smoothstep(0.03,0.12,y)*(1.0-smoothstep(0.22,0.46,y))*0.75);
          vec3 sun=normalize(vec3(0.16,0.15,-1.0)); float k=max(dot(d,sun),0.0);
          c+=vec3(0.9,0.42,0.12)*pow(k,28.0)*0.55 + vec3(1.0,0.9,0.66)*smoothstep(0.9989,0.9993,k);
          gl_FragColor=vec4(c,1.0);
        }`,
    }),
  );
  group.add(sky);
  group.add(new HemisphereLight(0xcfdcff, 0x9a5a36, 2.1));
  const dawn = new DirectionalLight(0xffc890, 1.7);
  dawn.position.set(3, 6, 8);
  group.add(dawn);

  /* ---- Ground and road ---- */
  const lay = (w, d, color, z, y = 0, x = 0) => add(lit, new PlaneGeometry(w, d).rotateX(-Math.PI / 2), color, x, y, z);
  lay(400, 60, 0xc98f62, 0);
  lay(400, 300, 0x9a9a4e, -180);
  lay(14.4, 40, 0xd9a67a, -9, 0.004);
  for (let z = 9; z > -28; z -= 1.2) for (const x of [-3.9, -2.9, 2.9, 3.9]) lay(0.94, 1.14, random() > 0.5 ? 0xcf9a70 : 0xc18a62, z, 0.008, x);
  const roadMap = roadPicture();
  roadMap.wrapS = roadMap.wrapT = RepeatWrapping;
  roadMap.repeat.set(1, 24);
  const road = new Mesh(new PlaneGeometry(4.4, 110).rotateX(-Math.PI / 2), new MeshLambertMaterial({ map: roadMap }));
  road.position.set(0, 0.016, -44);
  group.add(road);

  /* ---- Havelis down both sides of the street ---- */
  const PINKS = [0xd9735a, 0xc75f4c, 0xe08a62, 0xcb6a63, 0xd98456];
  const TRIM = 0xffe8cc;
  const arch = (w, h) => {
    const s = new Shape();
    s.moveTo(-w, 0);
    s.lineTo(-w, h);
    s.quadraticCurveTo(-w * 0.9, h + w * 0.9, 0, h + w * 1.45);
    s.quadraticCurveTo(w * 0.9, h + w * 0.9, w, h);
    s.lineTo(w, 0);
    return new ShapeGeometry(s, 6);
  };
  function haveli(side, z, length, height, color) {
    const front = side * 6.6;
    const facing = -side * (Math.PI / 2);
    box(3, height, length - 0.12, color, side * 8.1, height / 2, z);
    for (let y = 2.5; y < height; y += 2.3) box(0.35, 0.16, length, TRIM, front - side * 0.08, y, z);
    box(0.3, 0.28, length, TRIM, front, height + 0.1, z);
    const bays = Math.max(2, Math.floor(length / 1.5));
    for (let i = 0; i < bays; i++) {
      const wz = z - length / 2 + ((i + 0.5) * length) / bays;
      for (let y = 0.25, floor = 0; y + 1.6 < height; y += 2.3, floor++) {
        const warm = random() > (floor ? 0.45 : 0.25);
        add(glow, arch(0.36, 0.95), TRIM, front - side * 0.02, y + 0.33, wz, facing);
        add(glow, arch(0.28, 0.9), warm ? 0xffb95e : 0x6b2f2a, front - side * 0.035, y + 0.35, wz, facing);
        if (floor) {
          box(0.42, 0.09, 0.95, TRIM, front - side * 0.2, y + 0.28, wz);
          for (let k = -2; k <= 2; k++) box(0.05, 0.34, 0.05, TRIM, front - side * 0.38, y + 0.5, wz + k * 0.2);
        }
      }
      if (i % 2 === 0) {
        for (const dz of [-0.34, 0.34]) post(0.05, 0.75, TRIM, front + side * 0.35, height + 0.6, wz + dz);
        dome(0.52, color, front + side * 0.35, height + 0.96, wz);
        ball(0.08, 0xf5b301, front + side * 0.35, height + 1.55, wz);
      } else add(lit, arch(0.45, 0.5), TRIM, front - side * 0.02, height + 0.2, wz, facing);
    }
  }
  for (const side of [-1, 1]) {
    let z = 10;
    let i = side > 0 ? 2 : 0;
    while (z > -27) {
      const length = Math.min(4.6 + random() * 2.6, z + 28);
      haveli(side, z - length / 2, length, 5 + random() * 2.6, PINKS[i++ % PINKS.length]);
      z -= length;
    }
  }

  /* ---- The four shopfronts ---- */
  const AWNING = { packages: 0x1e3a8a, weekend: 0x0f766e, vehicles: 0x9a3412, plan: 0x6d28d9 };
  const targets = [];
  const faces = {};
  for (const id of ["packages", "weekend", "vehicles", "plan"]) {
    const p = PLACES[id];
    const c = Math.cos(p.turn);
    const s = Math.sin(p.turn);
    /** A point beside (`u`), above (`v`) and in front of (`w`) the sign. */
    const at = (u, v, w) => [p.x + u * c + w * s, v, p.z - u * s + w * c];
    box(p.width + 0.3, p.height + 0.3, 0.14, 0x4a2512, ...at(0, p.y, -0.09), p.turn);
    for (const u of [-1, 1]) box(0.14, p.y - p.height / 2, 0.14, 0x4a2512, ...at(u * (p.width / 2), (p.y - p.height / 2) / 2, -0.09), p.turn);
    for (let k = 0; k < 10; k++) {
      const u = -p.width / 2 - 0.18 + (k + 0.5) * ((p.width + 0.36) / 10);
      box((p.width + 0.36) / 10, 0.1, 0.62, k % 2 ? 0xfff1d6 : AWNING[id], ...at(u, p.y + p.height / 2 + 0.24, 0.16), p.turn);
      ball((p.width + 0.36) / 22, k % 2 ? 0xfff1d6 : AWNING[id], ...at(u, p.y + p.height / 2 + 0.17, 0.46));
    }
    const face = flat(signs[id], p.width, p.height);
    face.position.set(...at(0, p.y, 0.001));
    face.rotation.y = p.turn;
    face.userData.counter = p.counter;
    targets.push(face);
    faces[id] = face;

    if (id === "packages") {
      for (const [u, h, color] of [[-0.9, 0.5, 0x1e3a8a], [-0.35, 0.72, 0xf59e0b], [0.95, 0.56, 0x0f766e]]) {
        box(0.44, h, 0.26, color, ...at(u, h / 2, 0.42), p.turn);
        box(0.2, 0.08, 0.06, 0x2b1a10, ...at(u, h + 0.06, 0.42), p.turn);
      }
    } else if (id === "weekend") {
      box(1.9, 0.09, 0.42, 0x8a5a2b, ...at(0, 0.5, 0.45), p.turn);
      for (const u of [-0.8, 0.8]) box(0.09, 0.5, 0.36, 0x2b1a10, ...at(u, 0.25, 0.45), p.turn);
      for (const [u, color] of [[-0.45, 0xdc2626], [0.35, 0x2563eb]]) {
        box(0.34, 0.42, 0.24, color, ...at(u, 0.75, 0.45), p.turn);
        dome(0.17, color, ...at(u, 0.96, 0.45));
      }
    } else if (id === "vehicles") {
      for (let k = 0; k < 3; k++) add(lit, new TorusGeometry(0.27, 0.11, 8, 18).rotateX(Math.PI / 2), 0x1b1a1d, ...at(0.95, 0.12 + k * 0.22, 0.45));
      box(0.34, 0.8, 0.3, 0xdc2626, ...at(-0.95, 0.4, 0.42), p.turn);
      box(0.24, 0.2, 0.02, 0xfff1d6, ...at(-0.95, 0.6, 0.58), p.turn);
    } else {
      box(1.5, 0.1, 0.55, 0x8a5a2b, ...at(0, 0.72, 0.48), p.turn);
      for (const u of [-0.66, 0.66]) box(0.1, 0.72, 0.45, 0x5a3418, ...at(u, 0.36, 0.48), p.turn);
      box(0.7, 0.012, 0.4, 0xf7ecd0, ...at(-0.2, 0.78, 0.48), p.turn);
      ball(0.17, 0x2563eb, ...at(0.45, 1.0, 0.48));
      post(0.03, 0.16, 0xf5b301, ...at(0.45, 0.83, 0.48));
    }
  }

  /* ---- Parked in the street ---- */
  function wheel(x, z, along) {
    const g = new TorusGeometry(0.24, 0.11, 8, 16);
    if (along) g.rotateY(Math.PI / 2);
    add(lit, g, 0x1b1a1d, x, 0.34, z);
  }
  // An auto-rickshaw.
  {
    const x = 5.25;
    const z = -5.1;
    box(1.2, 0.55, 1.9, 0x1f6b4a, x, 0.66, z);
    box(1.26, 0.12, 1.94, 0xf7b32b, x, 0.98, z);
    box(1.28, 0.14, 1.7, 0xf7b32b, x, 1.9, z + 0.1);
    box(1.2, 0.9, 0.1, 0xf7b32b, x, 1.42, z + 0.92);
    for (const dx of [-0.56, 0.56]) for (const dz of [-0.62, 0.28]) box(0.07, 0.9, 0.07, 0x1b1a1d, x + dx, 1.44, z + dz);
    box(0.5, 0.5, 0.4, 0x1f6b4a, x, 0.68, z - 1.05);
    ball(0.09, 0xfff3b0, x, 0.78, z - 1.27, glow);
    wheel(x, z - 1, true);
    for (const dx of [-0.58, 0.58]) wheel(x + dx, z + 0.6, true);
  }
  // A car.
  {
    const x = -4.25;
    const z = -4.6;
    box(1.3, 0.5, 2.7, 0xf8fafc, x, 0.62, z);
    box(1.22, 0.52, 1.5, 0xf8fafc, x, 1.12, z + 0.15);
    box(1.24, 0.34, 1.36, 0x274060, x, 1.15, z + 0.15);
    box(1.26, 0.07, 2.72, 0xf59e0b, x, 0.72, z);
    for (const dx of [-0.66, 0.66]) for (const dz of [-0.9, 0.9]) wheel(x + dx, z + dz, true);
    for (const dx of [-0.4, 0.4]) ball(0.09, 0xfff3b0, x + dx, 0.66, z - 1.36, glow);
  }
  // A tempo traveller, in the company's blue.
  {
    const x = -4.6;
    const z = -23.9;
    box(1.6, 1.5, 3.5, 0x1e3a8a, x, 1.25, z);
    box(1.6, 1.05, 0.7, 0x1d4ed8, x, 1.02, z + 2.05);
    for (let k = 0; k < 4; k++) box(1.64, 0.5, 0.62, 0xbfdbfe, x, 1.55, z - 1.2 + k * 0.82);
    box(1.66, 0.16, 3.55, 0xf59e0b, x, 0.98, z);
    box(1.4, 0.1, 2.8, 0x172554, x, 2.08, z);
    for (const dx of [-0.82, 0.82]) for (const dz of [-1.15, 1.7]) wheel(x + dx, z + dz, true);
    for (const dx of [-0.5, 0.5]) ball(0.1, 0xfff3b0, x + dx, 0.8, z + 2.43, glow);
  }

  /* ---- Lamps ---- */
  const halo = canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, "rgba(255,214,140,0.85)");
    g.addColorStop(1, "rgba(255,170,70,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const haloMaterial = new SpriteMaterial({ map: halo, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
  for (const z of [3, -2.4, -24.5, -36]) {
    for (const x of [-3.35, 3.35]) {
      post(0.05, 3.1, 0x2b1a10, x, 1.55, z);
      box(0.3, 0.05, 0.3, 0x2b1a10, x, 3.12, z);
      ball(0.13, 0xffd98a, x, 3.3, z, glow);
      add(lit, new ConeGeometry(0.22, 0.18, 8), 0x2b1a10, x, 3.5, z);
      const sprite = new Sprite(haloMaterial);
      sprite.position.set(x, 3.3, z);
      sprite.scale.setScalar(1.5);
      group.add(sprite);
    }
  }

  /* ---- The departures board over the road ---- */
  const d = PLACES.departures;
  for (const x of [-4.1, 4.1]) {
    post(0.13, 6.2, 0x52617a, x, 3.1, BOARD_Z);
    ball(0.2, 0xf5b301, x, 6.32, BOARD_Z);
  }
  box(d.width + 0.5, d.height + 0.3, 0.2, 0x1f2b44, 0, d.y, BOARD_Z - 0.12);
  box(8.4, 0.16, 0.16, 0x52617a, 0, d.y + d.height / 2 + 0.22, BOARD_Z - 0.12);
  const departures = flat(board, d.width, d.height);
  departures.position.set(0, d.y, BOARD_Z + 0.001);
  departures.userData.counter = d.counter;
  targets.push(departures);

  /* ---- The open road ---- */
  for (const id of ["bookings", "help"]) {
    const p = PLACES[id];
    const c = Math.cos(p.turn);
    const s = Math.sin(p.turn);
    box(p.width + 0.18, 1.5, 0.3, 0xe9e4d6, p.x - s * 0.17, 0.75, p.z - c * 0.17, p.turn);
    add(lit, new CylinderGeometry((p.width + 0.18) / 2, (p.width + 0.18) / 2, 0.3, 24, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), 0xf5b301, p.x - s * 0.17, 1.5, p.z - c * 0.17, p.turn);
    box(p.width + 0.6, 0.12, 0.7, 0xb8ad94, p.x, 0.06, p.z, p.turn);
    const face = flat(stones[id], p.width, p.height);
    face.position.set(p.x, p.y, p.z);
    face.rotation.y = p.turn;
    face.userData.counter = p.counter;
    targets.push(face);
  }
  // Trees along the verges.
  for (let z = -31; z > -105; z -= 3.6) {
    for (const side of [-1, 1]) {
      if (Math.abs(z - PLACES.bookings.z) < 4 && side < 0) continue;
      if (Math.abs(z - PLACES.help.z) < 4 && side > 0) continue;
      const x = side * (5.2 + random() * 3.5);
      const size = 0.8 + random() * 0.7;
      post(0.11 * size, 1.5 * size, 0x6b4426, x, 0.75 * size, z);
      add(lit, new IcosahedronGeometry(size, 1), random() > 0.5 ? 0x3f7a3a : 0x55913f, x, 1.9 * size, z);
      add(lit, new IcosahedronGeometry(size * 0.62, 1), 0x6aa84a, x + side * 0.3, 2.55 * size, z);
    }
    for (const side of [-1, 1]) box(0.14, 0.45, 0.14, 0xf8f5ec, side * 2.45, 0.22, z - 1.8);
  }
  // Hills, farthest first so each ridge stands against a lighter one, and a fort on the near one.
  const ridge = (z, color, height, spread, count) => {
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * spread + (random() - 0.5) * spread * 0.7;
      const h = height * (0.55 + random() * 0.6) * (Math.abs(x) < 16 ? 0.55 : 1);
      add(lit, new ConeGeometry(spread * 0.95, h, 6), color, x, h / 2 - 0.4, z + (random() - 0.5) * 8, random() * 3);
    }
  };
  ridge(-175, 0x8d7fa6, 34, 26, 13);
  ridge(-135, 0x6f7f74, 22, 20, 13);
  ridge(-105, 0x6d8450, 11, 15, 13);
  {
    const x = -27;
    const z = -96;
    box(16, 4.2, 3, 0xe7a96b, x, 7.4, z);
    for (let k = -3; k <= 3; k++) box(1.1, 0.8, 3, 0xe7a96b, x + k * 2.4, 9.9, z);
    for (const dx of [-8.4, -2.8, 2.8, 8.4]) {
      post(1.25, 6.4, 0xd98f57, x + dx, 8.4, z + 0.4);
      dome(1.45, 0xfff1d6, x + dx, 11.6, z + 0.4);
    }
    add(lit, new ConeGeometry(15, 6, 8), 0x8c7a4a, x, 2.6, z);
  }
  // A board at the end of the road.
  for (const x of [-1.6, 1.6]) post(0.07, 2.6, 0x52617a, x, 1.3, ROAD_END - 4);
  const farewell = plate("Safe journey", fonts, { width: 768, height: 200, paper: "#14532d", ink: "#fefce8" });
  flat(farewell, 3.8, 1).position.set(0, 2.5, ROAD_END - 3.9);

  /* ---- The arch back to TS Labs ---- */
  const gz = GATE_Z + 1.5;
  for (const x of [-3.5, 3.5]) {
    box(0.9, 4.4, 0.8, 0xc75f4c, x, 2.2, gz);
    box(1.1, 0.24, 1, TRIM, x, 4.5, gz);
    dome(0.55, 0xd9735a, x, 4.62, gz);
    ball(0.09, 0xf5b301, x, 5.24, gz);
  }
  add(lit, new TorusGeometry(3.5, 0.3, 8, 36, Math.PI).scale(1, 0.55, 1), 0xc75f4c, 0, 4.4, gz);
  const portal = new Mesh(new PlaneGeometry(6.1, 4.4), new MeshBasicMaterial({ color: 0x03060b, transparent: true, opacity: 0.94, side: DoubleSide, fog: false }));
  portal.position.set(0, 2.2, gz + 0.2);
  group.add(portal);
  const labSign = plate("‹ TS Labs", fonts, { width: 512, height: 140, paper: "#0b1828", ink: "#86f7c4" });
  const lab = flat(labSign, 2.4, 0.66);
  lab.position.set(0, 3.9, gz - 0.45);
  lab.rotation.y = Math.PI;

  /* ---- Marigolds ---- */
  const blooms = [];
  const string = (x1, x2, y, sag, z, count) => {
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      blooms.push([x1 + (x2 - x1) * t, y - sag * 4 * t * (1 - t), z, 0.11 + random() * 0.035]);
    }
  };
  for (const z of [-3.5, -13.5, -23]) {
    string(-6.6, 6.6, 7.3, 1.05, z, 92);
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const x = -6.6 + 13.2 * t;
      const top = 7.3 - 1.05 * 4 * t * (1 - t);
      for (let k = 1; k <= 3; k++) blooms.push([x, top - k * 0.19, z, 0.075]);
    }
  }
  string(-3.4, 3.4, 4.2, 0.5, gz - 0.42, 46);
  const flowers = new InstancedMesh(new IcosahedronGeometry(1, 0), new MeshBasicMaterial({ toneMapped: false }), blooms.length);
  const matrix = new Matrix4();
  const spin = new Quaternion();
  const COLOURS = [new Color(0xffa31a), new Color(0xff7a1a), new Color(0xffc21a), new Color(0xf25c13)];
  blooms.forEach(([x, y, z, r], i) => {
    spin.setFromAxisAngle(new Vector3(random(), random(), random()).normalize(), random() * 6);
    flowers.setMatrixAt(i, matrix.compose(new Vector3(x, y, z), spin, new Vector3(r, r, r)));
    flowers.setColorAt(i, COLOURS[Math.floor(random() * COLOURS.length)]);
  });
  group.add(flowers);

  /* ---- Kites, birds and falling petals ---- */
  const kites = [0xdc2626, 0x2563eb, 0xfacc15, 0x16a34a, 0xdb2777].map((color, i) => {
    const shape = new Shape();
    shape.moveTo(0, 0.6);
    shape.lineTo(0.45, 0);
    shape.lineTo(0, -0.6);
    shape.lineTo(-0.45, 0);
    const kite = new Mesh(new ShapeGeometry(shape), new MeshBasicMaterial({ color, side: DoubleSide }));
    kite.userData.home = new Vector3([-9, 7, -3.5, 11, -14][i], [12, 14, 16, 11, 17][i], [-30, -38, -46, -28, -52][i]);
    kite.position.copy(kite.userData.home);
    group.add(kite);
    return kite;
  });
  const wing = new BufferGeometry();
  wing.setAttribute("position", new Float32BufferAttribute([0, 0, 0, -0.7, 0.18, 0.1, -0.1, -0.06, 0, 0, 0, 0, 0.7, 0.18, 0.1, 0.1, -0.06, 0], 3));
  const birdMaterial = new MeshBasicMaterial({ color: 0x3b2a3a, side: DoubleSide });
  const birds = Array.from({ length: 9 }, (_, i) => {
    const bird = new Mesh(wing, birdMaterial);
    bird.userData = { x: -30 + i * 2.2 + random() * 2, y: 15 + random() * 3, z: -70 - random() * 14, phase: random() * 6 };
    group.add(bird);
    return bird;
  });
  const COUNT = 240;
  const petals = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) petals.set([(random() - 0.5) * 11, random() * 6.5, 6 - random() * 36], i * 3);
  const fall = petals.slice();
  const petalGeometry = new BufferGeometry();
  petalGeometry.setAttribute("position", new Float32BufferAttribute(fall, 3));
  const dot = canvasTexture(64, 64, (c) => {
    c.fillStyle = "#ffa31a";
    c.beginPath();
    c.ellipse(32, 32, 28, 17, 0.6, 0, Math.PI * 2);
    c.fill();
  });
  const drift = new Points(petalGeometry, new PointsMaterial({ map: dot, size: 0.09, transparent: true, alphaTest: 0.4, toneMapped: false }));
  drift.frustumCulled = false;
  group.add(drift);

  // Soft shade where things meet the ground.
  const shadeMap = new CanvasTexture(
    (() => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 64;
      const c = canvas.getContext("2d");
      const g = c.createRadialGradient(32, 32, 4, 32, 32, 31);
      g.addColorStop(0, "rgba(40,18,8,0.55)");
      g.addColorStop(1, "rgba(40,18,8,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
      return canvas;
    })(),
  );
  const shadeMaterial = new MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false });
  const shade = (x, z, w, d) => {
    const mesh = new Mesh(new CircleGeometry(1, 24).rotateX(-Math.PI / 2), shadeMaterial);
    mesh.position.set(x, 0.022, z);
    mesh.scale.set(w, 1, d);
    group.add(mesh);
  };
  for (const id of ["packages", "weekend", "vehicles", "plan"]) shade(PLACES[id].x, PLACES[id].z, 2.2, 1.1);
  shade(5.25, -5.1, 1.1, 1.5);
  shade(-4.25, -4.6, 1.2, 1.9);
  shade(-4.6, -23.9, 1.5, 2.9);

  const solid = new Mesh(mergeGeometries(lit), new MeshLambertMaterial({ vertexColors: true }));
  const bright = new Mesh(mergeGeometries(glow), new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  for (const g of [...lit, ...glow]) g.dispose();
  group.add(solid, bright);
  kept.push(roadMap, halo, farewell, labSign, dot, shadeMap);

  return {
    group,
    targets,
    faces,
    departures,
    kept,
    update(time) {
      sky.material.uniforms.uTime.value = time;
      kites.forEach((kite, i) => {
        const h = kite.userData.home;
        kite.position.set(h.x + Math.sin(time * 0.35 + i) * 1.6, h.y + Math.sin(time * 0.6 + i * 2) * 0.8, h.z);
        kite.rotation.z = Math.sin(time * 0.9 + i) * 0.35;
      });
      birds.forEach((bird) => {
        const u = bird.userData;
        bird.position.set(((u.x + time * 1.3 + 45) % 90) - 45, u.y + Math.sin(time * 0.7 + u.phase) * 0.6, u.z);
        bird.scale.y = Math.sin(time * 5 + u.phase) * 1.4;
      });
      for (let i = 0; i < COUNT; i++) {
        fall[i * 3] = petals[i * 3] + Math.sin(time * 0.7 + i) * 0.4;
        fall[i * 3 + 1] = (((petals[i * 3 + 1] - time * (0.25 + (i % 7) * 0.03)) % 6.5) + 6.5) % 6.5;
      }
      petalGeometry.attributes.position.needsUpdate = true;
    },
  };
}
