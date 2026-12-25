// A city, as a place of its own: a short road between three boards with its photographs and one with
// its packages, up to the landmark it is known by. It is built when somebody goes there and thrown
// away when they leave, so only one city is ever in memory.
import {
  CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, RepeatWrapping, ShaderMaterial, TorusGeometry, Vector3,
} from "three";
import { createKit, dice } from "./kit.mjs";
import { LANDMARKS } from "./landmarks.mjs";
import { plate, roadPicture } from "./paint.mjs";
import { CITY, CITY_PLACES } from "./plan.mjs";
import { palm, pine } from "./shapes.mjs";

/**
 * What surrounds each city: the hour (air.mjs), the colour of the ground and the paving, the trees,
 * hills as [z, colour, height, spread], where water lies ("around" puts the landmark in a lake),
 * `open` where no house stands before it, and the way people build there.
 */
const SURROUNDINGS = {
  Mumbai: { hour: "sea", ground: 0xc9b08c, paving: 0xb9a183, trees: "palm", water: "ahead", homes: [0xf0d9b0, 0xd9c3a0, 0xc9d3d6], tall: 11 },
  Panaji: { hour: "day", ground: 0xf0dba6, paving: 0xe6c894, trees: "palm", water: "right", homes: [0xf2b632, 0x4a86b8, 0xd9604c, 0xf7f0e0], tall: 5 },
  Alappuzha: { hour: "gold", ground: 0x7fa653, paving: 0xc9a673, trees: "palm", water: "both", homes: [0xf6ead2, 0xd9a06a], tall: 3.6 },
  Kochi: { hour: "sea", ground: 0xd6bd8d, paving: 0xc2a478, trees: "palm", water: "ahead", homes: [0xf4e3bd, 0x8fb7b0, 0xe39a72, 0xf7f0e0], tall: 5 },
  Khajuraho: { hour: "gold", ground: 0x8aa54c, paving: 0xcfa56c, trees: "round", water: "", hills: [[-150, 0x9a8f6a, 9, 22]], homes: [], tall: 0 },
  Bhopal: { hour: "dawn", ground: 0x9aa457, paving: 0xcf9f7c, trees: "round", water: "left", hills: [[-160, 0x8d7fa6, 13, 24]], homes: [0xf3dcc4, 0xd9927a], tall: 5 },
  Agra: { hour: "dawn", ground: 0x6f9a4b, paving: 0xd98f6c, trees: "cypress", water: "", homes: [], tall: 0 },
  Jaipur: { hour: "gold", ground: 0xd6a877, paving: 0xcb8a68, trees: "", water: "", hills: [[-150, 0xb98a62, 17, 24]], homes: [0xd9735a, 0xc75f4c, 0xe08a62], tall: 6.5 },
  Darjeeling: { hour: "mist", ground: 0x5f9448, paving: 0xa9a08c, trees: "pine", water: "", hills: [[-190, 0x93a3b8, 44, 34], [-130, 0x4f8a4c, 17, 20]], homes: [0xf4efe2, 0x5f9ea0, 0xc9553d], tall: 4 },
  Puri: { hour: "sea", ground: 0xecd49b, paving: 0xdcbd84, trees: "palm", water: "right", homes: [0xf2d9a8, 0xe58f5a, 0x86b9c9], tall: 4.6 },
  Shillong: { hour: "mist", ground: 0x57894a, paving: 0x9a9c86, trees: "pine", water: "", hills: [[-170, 0x8aa3a0, 30, 30], [-115, 0x4a7a4c, 15, 18]], homes: [], tall: 0 },
  Gangtok: { hour: "day", ground: 0x64934f, paving: 0xb3aa98, trees: "pine", water: "", hills: [[-190, 0x8fa4c2, 48, 34], [-125, 0x4d8250, 18, 19]], homes: [0xf4efe2, 0x3f8f7a, 0xd9604c, 0xe8b64c], tall: 5.5 },
  // North
  Delhi: { hour: "dawn", ground: 0x7fa353, paving: 0xd3946c, trees: "round", water: "", homes: [], tall: 0 },
  Varanasi: { hour: "dawn", ground: 0xcdb487, paving: 0xc9a274, trees: "", water: "right", open: true, homes: [0xe0a868, 0xd98468, 0xf0d9a8], tall: 6 },
  Udaipur: { hour: "gold", ground: 0xc9b483, paving: 0xe0c79c, trees: "", water: "around", hills: [[-190, 0x9a8a78, 20, 30]], homes: [0xfaf0da, 0xf3dcb4, 0xfdf8ec], tall: 5.4 },
  Manali: { hour: "mist", ground: 0x5d8f4a, paving: 0xa39a88, trees: "pine", water: "", hills: [[-190, 0x8698b2, 46, 34], [-125, 0x4a7a4c, 18, 20]], homes: [0xa9774a, 0xf0e4cc, 0x8a5c3a], tall: 4 },
  Shimla: { hour: "day", ground: 0x5f934c, paving: 0xb5aa98, trees: "pine", water: "", hills: [[-190, 0x92a6c0, 42, 34], [-130, 0x4f8250, 18, 20]], homes: [0xf3e6c8, 0xc9705a, 0x7fa8a0], tall: 4.6 },
  Leh: { hour: "day", ground: 0xc7b08c, paving: 0xb9a688, trees: "", water: "", hills: [[-190, 0x9c8874, 44, 34], [-125, 0xab947a, 15, 22]], homes: [0xfaf3e4, 0xe9dcc4], tall: 4.4 },
  Dehradun: { hour: "day", ground: 0x6aa04c, paving: 0xc49a7c, trees: "round", water: "", hills: [[-170, 0x7f9a92, 26, 28]], homes: [], tall: 0 },
  Mussoorie: { hour: "mist", ground: 0x5a904a, paving: 0xa9a08e, trees: "pine", water: "", hills: [[-190, 0x8ea2ba, 44, 34], [-130, 0x4d8050, 18, 20]], homes: [0xf6efe0, 0xe3b27a, 0x7fa8a0], tall: 4.4 },
  Chakrata: { hour: "mist", ground: 0x4f8446, paving: 0x969280, trees: "pine", water: "", hills: [[-150, 0x47764a, 24, 22]], homes: [], tall: 0 },
  Rishikesh: { hour: "day", ground: 0x74a052, paving: 0xc9ac86, trees: "", water: "ahead", hills: [[-170, 0x6f9a7a, 32, 28]], homes: [0xf6e2bc, 0xe9a070, 0xfaf3e2], tall: 5 },
  Haridwar: { hour: "gold", ground: 0xb9a878, paving: 0xd3ad84, trees: "", water: "ahead", hills: [[-170, 0x7f9a72, 24, 28]], homes: [0xf6e2bc, 0xe39a6a, 0xd97a5c], tall: 5.6 },
  Srinagar: { hour: "day", ground: 0x6a9a50, paving: 0xb3a48c, trees: "round", water: "around", hills: [[-190, 0x8a9cb8, 44, 34]], homes: [], tall: 0 },
  Jammu: { hour: "gold", ground: 0xa3a562, paving: 0xc9a07a, trees: "round", water: "", hills: [[-160, 0x8a9a80, 20, 26]], homes: [0xf3d9ac, 0xd98a66, 0xfaeed6], tall: 5 },
  Amritsar: { hour: "gold", ground: 0xe0d3b8, paving: 0xf0e6d2, trees: "", water: "around", homes: [0xfaf3e2, 0xc9705a, 0xf0d9ac], tall: 5.6 },
  Chandigarh: { hour: "day", ground: 0x6fa64f, paving: 0xc4b59c, trees: "round", water: "", hills: [[-190, 0x8fa8b0, 16, 30]], homes: [], tall: 0 },
  Jaisalmer: { hour: "gold", ground: 0xe3c184, paving: 0xd9b074, trees: "", water: "", hills: [[-140, 0xe0b878, 7, 26]], homes: [0xecc27a, 0xe0b066, 0xf3d294], tall: 5 },
  Jodhpur: { hour: "day", ground: 0xcfae80, paving: 0xbfa07c, trees: "", water: "", hills: [[-150, 0xb08a68, 12, 26]], homes: [0x4a86c4, 0x6aa3d6, 0x86b9e0, 0xe3edf2], tall: 5.4 },
  Pushkar: { hour: "gold", ground: 0xdcbd88, paving: 0xe3c9a0, trees: "", water: "around", hills: [[-170, 0xb39468, 16, 28]], homes: [0xfbf5e8, 0xa9cfe0, 0xf6e2bc], tall: 5 },
  "Mount Abu": { hour: "gold", ground: 0x7a9a52, paving: 0xbfa584, trees: "palm", water: "around", hills: [[-170, 0x7f9068, 22, 28]], homes: [], tall: 0 },
  Nainital: { hour: "day", ground: 0x5f984c, paving: 0xb5a890, trees: "pine", water: "around", hills: [[-190, 0x7f9c94, 34, 32]], homes: [], tall: 0 },
  Dharamshala: { hour: "day", ground: 0x62984c, paving: 0xb0a690, trees: "pine", water: "", hills: [[-190, 0x8ea2be, 52, 34], [-125, 0x4d8250, 12, 20]], homes: [], tall: 0 },
  Dalhousie: { hour: "day", ground: 0x6fae4e, paving: 0xc0ae8c, trees: "pine", water: "", hills: [[-190, 0x93a7c0, 46, 34], [-130, 0x457a4a, 18, 20]], homes: [], tall: 0 },
  Ayodhya: { hour: "dawn", ground: 0xb3a86c, paving: 0xd9a884, trees: "round", water: "", homes: [0xf0c08a, 0xe9a884, 0xfaeed6], tall: 4.6 },
  Mathura: { hour: "gold", ground: 0xb9aa74, paving: 0xcf9f7a, trees: "", water: "ahead", homes: [0xe9b07a, 0xc9705a, 0xf6e2bc], tall: 5.2 },
  Lucknow: { hour: "gold", ground: 0x8fa65a, paving: 0xd3ab80, trees: "round", water: "", homes: [0xf3dcac, 0xe6c48c], tall: 5 },
  // North East and East
  Guwahati: { hour: "mist", ground: 0x5a9048, paving: 0xb59c80, trees: "palm", water: "right", open: true, hills: [[-150, 0x5a8f60, 15, 24]], homes: [0xf6e6c4, 0xc97a5a, 0x7fb0a0], tall: 4.2 },
  Tawang: { hour: "day", ground: 0x6a9850, paving: 0xb3a890, trees: "pine", water: "", hills: [[-190, 0x8a9ebc, 54, 34]], homes: [], tall: 0 },
  Bhubaneswar: { hour: "dawn", ground: 0x93a558, paving: 0xc99a76, trees: "palm", water: "", homes: [0xf0c89a, 0xd98a66, 0xa9c4b8], tall: 4.4 },
  Kolkata: { hour: "gold", ground: 0x6ba04c, paving: 0xc9ae90, trees: "round", water: "", homes: [], tall: 0 },
  "Sri Vijaya Puram": { hour: "sea", ground: 0x7fb058, paving: 0xe0c89a, trees: "palm", water: "left", homes: [], tall: 0 },
  // South
  Munnar: { hour: "mist", ground: 0x4f9446, paving: 0xa99c82, trees: "round", water: "", hills: [[-170, 0x7fa39a, 32, 30], [-120, 0x4d8f50, 14, 20]], homes: [], tall: 0 },
  Thiruvananthapuram: { hour: "gold", ground: 0x6fa050, paving: 0xd6b88c, trees: "palm", water: "", homes: [0xfaf0da, 0xf0c89a, 0xc9705a], tall: 4 },
  Madurai: { hour: "dawn", ground: 0xc2ab78, paving: 0xc99e7c, trees: "palm", water: "", homes: [0xf2b8a0, 0x9cc4b4, 0xf6dca0, 0xb8a8d0], tall: 5 },
  Kodaikanal: { hour: "mist", ground: 0x5a9048, paving: 0xaca28e, trees: "pine", water: "around", hills: [[-180, 0x86a49e, 30, 32]], homes: [], tall: 0 },
  Ooty: { hour: "day", ground: 0x63a04c, paving: 0xc4ae90, trees: "pine", water: "", hills: [[-180, 0x7f9f98, 30, 32]], homes: [], tall: 0 },
  Mysuru: { hour: "gold", ground: 0x7fa04e, paving: 0xd9b48c, trees: "palm", water: "", hills: [[-190, 0x8a9a70, 14, 34]], homes: [], tall: 0 },
  Bengaluru: { hour: "day", ground: 0x62a04a, paving: 0xc9a684, trees: "round", water: "", homes: [], tall: 0 },
  Hampi: { hour: "gold", ground: 0xb8a566, paving: 0xc79e74, trees: "palm", water: "", hills: [[-150, 0xc09a72, 13, 22]], homes: [], tall: 0 },
  Chennai: { hour: "sea", ground: 0xd3b884, paving: 0xc99c78, trees: "palm", water: "", homes: [0xf6dca0, 0x8fc4c9, 0xf2a88a, 0xfaf0da], tall: 5 },
  Visakhapatnam: { hour: "sea", ground: 0xe3cb94, paving: 0xc9b898, trees: "palm", water: "ahead", homes: [0xfaf0da, 0x9cc4d3, 0xf0c08a], tall: 6.4 },
  // West and Central
  Pune: { hour: "gold", ground: 0x8aa352, paving: 0xb99c7c, trees: "round", water: "", hills: [[-160, 0x8f9a72, 18, 28]], homes: [0xd9a070, 0xf3dcb4, 0xb9785a], tall: 5 },
  Nashik: { hour: "mist", ground: 0x68984a, paving: 0xa39788, trees: "round", water: "", hills: [[-170, 0x7f9f84, 24, 28]], homes: [0xf0d9b0, 0xc98a66, 0xe9c48c], tall: 4.4 },
  "Chhatrapati Sambhajinagar": { hour: "dawn", ground: 0x86a254, paving: 0xd3b896, trees: "cypress", water: "", hills: [[-160, 0xa38f78, 17, 28]], homes: [], tall: 0 },
  Ahmedabad: { hour: "gold", ground: 0xc4ab78, paving: 0xc99e78, trees: "round", water: "", homes: [0xe9bf88, 0xd3966a, 0xf3dcb4], tall: 5.6 },
  Dwarka: { hour: "sea", ground: 0xe0c896, paving: 0xd3b98e, trees: "", water: "ahead", homes: [0xf3e0bc, 0xe0c08c, 0x9cc0c9], tall: 5 },
  Gwalior: { hour: "day", ground: 0xb5a466, paving: 0xc4a27a, trees: "round", water: "", hills: [[-150, 0xa8916a, 12, 26]], homes: [0xf0d0a0, 0xd9a878], tall: 4.4 },
  Indore: { hour: "dawn", ground: 0xb3a672, paving: 0xc2a284, trees: "round", water: "", homes: [0xe9b88c, 0x9cb8b0, 0xf3dcb4, 0xc9806a], tall: 5.6 },
  Ujjain: { hour: "gold", ground: 0xb0a568, paving: 0xd0a67e, trees: "round", water: "left", open: true, homes: [0xf3dcb0, 0xe09a6a], tall: 4.8 },
};
/** Cities with a view of their own. */
export const hasView = (name) => Object.hasOwn(SURROUNDINGS, name) && Object.hasOwn(LANDMARKS, name);

const RIPPLES = {
  vertexShader: `varying vec3 vAt; void main(){ vec4 at=modelMatrix*vec4(position,1.0); vAt=at.xyz; gl_Position=projectionMatrix*viewMatrix*at; }`,
  fragmentShader: `
    uniform float uTime; uniform vec3 uHaze; varying vec3 vAt;
    void main(){
      float far=length(vAt-cameraPosition);
      float w=sin(vAt.x*0.9+uTime*0.8+sin(vAt.z*0.55+uTime*0.5)*1.4)*sin(vAt.z*1.5-uTime*0.7+sin(vAt.x*0.3)*1.7);
      vec3 c=mix(vec3(0.05,0.26,0.34), vec3(0.10,0.42,0.48), 0.5+0.5*w);
      c=mix(c, uHaze, 0.22+0.68*smoothstep(12.0,150.0,far));
      c+=vec3(1.0,0.9,0.72)*smoothstep(0.86,1.0,w)*0.32*(1.0-smoothstep(20.0,90.0,far));
      gl_FragColor=vec4(c,1.0);
      #include <colorspace_fragment>
    }`,
};

/** `pictures` are the painted signs: spot0..2, packages, back and on. */
export function buildCity({ name, fonts, pictures, haze }) {
  const place = SURROUNDINGS[name];
  const group = new Group();
  const kit = createKit(group);
  const { lit, glow, add, box, post, ball, dome, cone, leaf, lay, tower } = kit;
  let seed = 7;
  for (const letter of name) seed = seed * 31 + letter.charCodeAt(0);
  const random = dice((seed % 100000) + 11);
  const targets = [];
  const faces = {};
  const loose = [];

  /* ---- Ground, water and road ---- */
  lay(600, 460, place.ground, -170);
  lay(11.5, 46, place.paving, -11, 0.006);
  for (let z = 10; z > -33; z -= 1.3) for (const x of [-4.9, -3.6, 3.6, 4.9]) if (random() > 0.45) lay(1.2, 1.2, random() > 0.5 ? 0xffffff : 0x5a4632, z, 0.007 + random() * 0.002, x);
  // The tiles above only tint the paving, so they are thinned to a hint of its own colour.
  for (const g of lit.slice(2)) {
    const colour = g.getAttribute("color");
    const base = lit[1].getAttribute("color");
    for (let i = 0; i < colour.count; i++) colour.setXYZ(i, ...["X", "Y", "Z"].map((axis) => base[`get${axis}`](0) * 0.9 + colour[`get${axis}`](i) * 0.1));
  }
  const roadMap = roadPicture();
  roadMap.wrapS = roadMap.wrapT = RepeatWrapping;
  roadMap.repeat.set(1, 10);
  const road = new Mesh(new PlaneGeometry(4.4, 46).rotateX(-Math.PI / 2), new MeshLambertMaterial({ map: roadMap }));
  road.position.set(0, 0.016, -11);
  group.add(road);
  add(lit, new CircleGeometry(6.4, 36).rotateX(-Math.PI / 2), place.paving, 0, 0.012, -35);

  const water = new ShaderMaterial({ ...RIPPLES, uniforms: { uTime: { value: 0 }, uHaze: { value: haze } } });
  const pour = (x, z, w, d) => {
    const sheet = new Mesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), water);
    sheet.position.set(x, 0.02, z);
    group.add(sheet);
  };
  // `wet` says where no tree or house can stand.
  let wet = () => false;
  if (place.water === "ahead") {
    pour(0, -40 - 130, 600, 260);
    wet = (x, z) => z < -39;
    lay(30, 17, place.paving, -47, 0.05); // the quay the landmark stands on
    box(30.4, 0.5, 0.5, 0xb9a58a, 0, 0.1, -38.8);
  } else if (place.water === "left" || place.water === "right") {
    const s = place.water === "left" ? -1 : 1;
    pour(s * (15 + 140), -120, 280, 420);
    wet = (x) => x * s > 13.6;
    box(0.5, 0.35, 160, 0xf4ead2, s * 14.8, 0.12, -70);
  } else if (place.water === "both") {
    for (const s of [-1, 1]) pour(s * (8.4 + 140), -120, 280, 420);
    pour(0, -180, 40, 250);
    wet = (x, z) => Math.abs(x) > 7.6 || z < -52;
    for (const s of [-1, 1]) box(0.4, 0.3, 90, 0x8a6a45, s * 8.3, 0.12, -35);
  }

  else if (place.water === "around") {
    pour(0, -77, 150, 80);
    wet = (x, z) => z < -36;
    box(150, 0.4, 0.6, 0xd9c9ac, 0, 0.12, -37);
  }

  /* ---- Homes, trees and hills ---- */
  const TRIM = 0xfff1d6;
  if (place.homes.length) {
    for (const side of [-1, 1]) {
      for (let z = 9; z > -36; ) {
        const length = 3.4 + random() * 2.4;
        const at = z - length / 2;
        const x = side * (9.6 + random() * 0.6);
        if (!wet(side * (place.open ? 16 : 12), at)) {
          const h = place.tall * (0.65 + random() * 0.5);
          const color = place.homes[Math.floor(random() * place.homes.length)];
          const facing = -side * (Math.PI / 2);
          box(3.4, h, length - 0.3, color, x, h / 2, at);
          box(3.8, 0.2, length - 0.1, TRIM, x, h, at);
          if (place.trees === "pine" || place.trees === "palm") kit.within(x, h + 0.1, at, 0, 1, () => cone(2.9, 1.3, place.trees === "pine" ? 0x3f8f7a : 0xb5533a, 0, 0, 0, 4, Math.PI / 4));
          for (let y = 0.5; y + 1.5 < h; y += 2.1) for (const dz of [-0.24, 0.24]) {
            const front = x - side * 1.72;
            kit.arch(0.42, 0.85, TRIM, front - side * 0.01, y, at + dz * length, facing);
            kit.arch(0.32, 0.8, random() > 0.5 ? 0xffc77a : 0x54606e, front - side * 0.03, y + 0.02, at + dz * length, facing);
          }
        }
        z -= length;
      }
    }
  }
  const plant = (x, z) => {
    if (wet(x, z)) return;
    if (place.trees === "palm") palm(kit, x, z, 5.5 + random() * 3, (random() - 0.5) * 0.7);
    else if (place.trees === "pine") pine(kit, x, z, 5 + random() * 4, random() > 0.5 ? 0x2f5d43 : 0x3a6d4c);
    else if (place.trees === "cypress") {
      post(0.1, 0.8, 0x6b4426, x, 0.4, z);
      kit.within(x, 0.5, z, 0, 1, () => tower(0.62, 0.05, 4.4, 0x2f5a34, 0, 0, 0, 9));
    } else if (place.trees === "round") {
      const size = 0.9 + random() * 0.6;
      post(0.13 * size, 1.7 * size, 0x6b4426, x, 0.85 * size, z);
      leaf(1.1 * size, 0x4f8a3e, x, 2.2 * size, z);
      leaf(0.7 * size, 0x6aa84a, x + 0.4, 2.9 * size, z);
    }
  };
  if (place.trees === "cypress") {
    // A garden in four parts, as at the Taj: straight rows of cypress beside long pools.
    for (let z = -21; z > -42; z -= 2.6) for (const x of [-8.2, 8.2]) plant(x, z);
    for (const s of [-1, 1]) {
      box(2.6, 0.24, 17, 0xf3e6d2, s * 5.6, 0.12, -32);
      pour(s * 5.6, -32, 2.1, 16.4);
      group.children.at(-1).position.y = 0.25;
      for (let z = 6; z > -20; z -= 4.2) plant(s * 9.4, z);
      box(6, 2.2, 0.5, 0xc4674c, s * 14.5, 1.1, -42);
    }
  } else if (place.trees) {
    for (let z = 8; z > -40; z -= place.homes.length ? 7.4 : 4.4) for (const s of [-1, 1]) plant(s * (6.9 + random() * 0.8 - (place.water === "both" ? 0.5 : 0)), z - random() * 2);
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1;
      const x = s * (17 + random() * 26);
      const z = -16 - random() * 62;
      plant(x, z);
    }
  }
  for (const [z, color, height, spread] of place.hills ?? []) {
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * spread + (random() - 0.5) * spread * 0.7;
      const h = height * (0.6 + random() * 0.55);
      const far = z + (random() - 0.5) * 8;
      cone(spread * 0.95, h, color, x, -0.4, far, 6, random() * 3);
      if (height > 40) cone(spread * 0.95 * 0.4, h * 0.4, 0xf6f5f4, x, h * 0.6 - 0.35, far, 6, 0);
    }
  }
  // The approach to the landmark.
  if (place.water !== "around") lay(9, 13, place.paving, -41, 0.01);
  kit.within(0, 0, CITY.landmark, 0, 1, () => LANDMARKS[name](kit));

  /* ---- Boards and milestones ---- */
  const flat = (map, w, h) => {
    const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, toneMapped: false }));
    group.add(mesh);
    return mesh;
  };
  for (const [id, p] of Object.entries(CITY_PLACES)) {
    if (!pictures[id]) continue;
    const c = Math.cos(p.turn);
    const s = Math.sin(p.turn);
    const at = (u, v, w) => [p.x + u * c + w * s, v, p.z - u * s + w * c];
    if (id === "back" || id === "on") {
      box(p.width + 0.18, 1.5, 0.3, 0xe9e4d6, ...at(0, 0.75, -0.17), p.turn);
      kit.within(...at(0, 1.5, -0.17), p.turn, 1, () => add(lit, new TorusGeometry((p.width + 0.18) / 4, (p.width + 0.18) / 4, 8, 20, Math.PI).scale(1, 1, 0.36), 0xf5b301));
      box(p.width + 0.6, 0.12, 0.7, 0xb8ad94, ...at(0, 0.06, 0), p.turn);
    } else {
      box(p.width + 0.3, p.height + 0.3, 0.14, 0x4a2512, ...at(0, p.y, -0.09), p.turn);
      for (const u of [-1, 1]) box(0.14, p.y - p.height / 2, 0.14, 0x4a2512, ...at(u * (p.width / 2), (p.y - p.height / 2) / 2, -0.09), p.turn);
      // Marigolds along the top.
      for (let i = 0; i <= 20; i++) {
        const u = -p.width / 2 - 0.12 + (i / 20) * (p.width + 0.24);
        const dip = Math.sin(((i % 5) / 5) * Math.PI) * 0.17;
        add(lit, new CircleGeometry(0.12, 7), [0xffa31a, 0xff7a1a, 0xffc21a][i % 3], ...at(u, p.y + p.height / 2 + 0.2 - dip, 0.08), p.turn);
      }
    }
    const face = flat(pictures[id], p.width, p.height);
    face.position.set(...at(0, p.y, 0.001));
    face.rotation.y = p.turn;
    face.userData = { counter: p.counter, place: id };
    targets.push(face);
    faces[id] = face;
  }

  /* ---- The arch behind, and lamps ---- */
  const gz = CITY.back + 1.6;
  for (const x of [-3.6, 3.6]) {
    box(0.8, 4.2, 0.8, 0xc75f4c, x, 2.1, gz);
    dome(0.5, 0xd9735a, x, 4.2, gz);
    ball(0.09, 0xf5b301, x, 4.8, gz);
  }
  box(8, 0.5, 0.7, 0xc75f4c, 0, 4.2, gz);
  const back = flat(plate(`‹ ${pictures.behind}`, fonts, { width: 768, height: 150, paper: "#172554", ink: "#fcd34d" }), 4.2, 0.82);
  back.position.set(0, 3.6, gz - 0.45);
  back.rotation.y = Math.PI;
  for (const z of [1.5, -20.5, -28]) for (const x of [-3.3, 3.3]) {
    post(0.05, 3.1, 0x2b1a10, x, 1.55, z);
    ball(0.13, 0xffd98a, x, 3.2, z, glow);
    cone(0.22, 0.18, 0x2b1a10, x, 3.32, z);
  }
  kit.finish();

  /* ---- A few birds, so it is never quite still ---- */
  const wing = new PlaneGeometry(0.9, 0.16).rotateX(-Math.PI / 2);
  const feathers = new MeshBasicMaterial({ color: 0x3b2a3a, side: 2 });
  for (let i = 0; i < 7; i++) {
    const bird = new Group();
    for (const s of [-1, 1]) {
      const half = new Mesh(wing, feathers);
      half.position.x = s * 0.42;
      const joint = new Group();
      joint.add(half);
      bird.add(joint);
    }
    bird.userData = { home: new Vector3(-26 + i * 3.4 + random() * 2, 15 + random() * 5, -52 - random() * 12), phase: random() * 6 };
    group.add(bird);
    loose.push(bird);
  }

  return {
    group,
    targets,
    faces,
    hour: place.hour,
    update(time) {
      water.uniforms.uTime.value = time;
      for (const bird of loose) {
        const { home, phase } = bird.userData;
        bird.position.set(((home.x + time * 1.4 + 45) % 90) - 45, home.y + Math.sin(time * 0.7 + phase) * 0.6, home.z);
        const beat = Math.sin(time * 6 + phase) * 0.6;
        bird.children[0].rotation.z = -beat;
        bird.children[1].rotation.z = beat;
      }
    },
  };
}
/** The hour each city is seen at. */
export const hourOf = (name) => SURROUNDINGS[name].hour;
