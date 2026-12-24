// Map of the Hi-Fi view: a Jaipur street at first light. Walking forward (towards -z) passes four
// shopfronts, goes under the departures board and out onto the open road with its milestones. The
// way back to TS Labs is the arch behind.

const DEG = Math.PI / 180;

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const damp = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const HALF_STREET = 3.05;
/** The arch back to TS Labs, behind where the visitor starts. */
export const GATE_Z = 7;
/** The far end of the road. */
export const ROAD_END = -66;
export const BOARD_Z = -30;
export const ARRIVAL = { x: 0, z: 0, yaw: 0, pitch: 0.055, fov: 62, aspect: 1.6 };

/** How far the shop signs are turned towards someone coming up the street. */
const FACING = 0.62;

/**
 * Every place that opens something: where its sign is, which way it faces (0 is straight back down
 * the street) and how wide it is. `counter` is the panel it opens.
 */
export const PLACES = {
  packages: { counter: "packages", x: -4.55, y: 2.75, z: -9, turn: FACING, width: 3.5, height: 3.4 },
  weekend: { counter: "weekend", x: 4.55, y: 2.75, z: -9, turn: -FACING, width: 3.5, height: 3.4 },
  vehicles: { counter: "vehicles", x: -3.95, y: 2.75, z: -19, turn: FACING, width: 3.5, height: 3.4 },
  plan: { counter: "plan", x: 3.95, y: 2.75, z: -19, turn: -FACING, width: 3.5, height: 3.4 },
  departures: { counter: "weekend", x: 0, y: 4.55, z: BOARD_Z, turn: 0, width: 7.4, height: 3 },
  bookings: { counter: "bookings", x: -2.9, y: 0.95, z: -40, turn: 0.45, width: 1.5, height: 1.9 },
  help: { counter: "help", x: 2.9, y: 0.95, z: -50, turn: -0.45, width: 1.5, height: 1.9 },
};

/** Keeps a visitor on the street and the road. */
export function keepIn(x, z) {
  // The back shops stand a little further into the street, so it eases narrower beside them.
  const half = 2.4 + (HALF_STREET - 2.4) * clamp((Math.abs(z - PLACES.vehicles.z) - 1.2) / 1.6, 0, 1);
  return { x: clamp(x, -half, half), z: clamp(z, ROAD_END, GATE_Z + 1.2) };
}

export const gateCrossed = (from, to) => from.z < GATE_Z && to.z >= GATE_Z && Math.abs(to.x) < HALF_STREET;

/**
 * Where to stand to read a place. `tan` is the tangent of half the vertical field of view. On a wide
 * screen the panel covers the right side (`side` of the width), on a tall one the bottom.
 */
export function viewOf(id, tan, aspect, side = 0.4) {
  const place = PLACES[id];
  const tall = aspect < 1;
  const from = { x: Math.sin(place.turn), z: Math.cos(place.turn) };
  const free = tall ? 1 : 1 - side;
  const distance = clamp(
    Math.max((place.width * 0.58) / (tan * aspect * free), (place.height * (tall ? 1.7 : 0.62)) / tan),
    3,
    tall ? 24 : 13,
  );
  const target = { x: place.x, y: place.y, z: place.z };
  const at = { x: place.x + from.x * distance, y: place.y - (place.y > 4 ? 2 : 0.35), z: place.z + from.z * distance };
  // Slide both, so the sign sits in the part of the screen the panel leaves free.
  const right = { x: from.z, z: -from.x };
  const aside = tall ? 0 : distance * tan * aspect * side;
  const below = tall ? distance * tan * 0.55 : 0;
  target.x += right.x * aside;
  target.z += right.z * aside;
  at.x += right.x * aside;
  at.z += right.z * aside;
  target.y -= below;
  at.y = Math.max(0.6, at.y - below);
  return { at, target };
}

/** Vertical field of view that frames the scene as `object-fit: cover` frames the arrival picture. */
export function arrivalFov(aspect) {
  if (aspect <= ARRIVAL.aspect) return ARRIVAL.fov;
  return (2 * Math.atan((Math.tan((ARRIVAL.fov * DEG) / 2) * ARRIVAL.aspect) / aspect)) / DEG;
}
/** Tall screens get a taller view, or the shops beside the street would be cut off. */
export const walkingFov = (aspect) => (aspect >= 1.2 ? ARRIVAL.fov : clamp((2 * Math.atan(0.62 / aspect)) / DEG, ARRIVAL.fov, 88));

/* ---- The way in from TS Labs and back ------------------------------------------------------- */

export const HALL_PATH = "/hifi";
/** Where the lab lives. (tslabs.vercel.app is somebody else's site.) */
export const LAB_HOME = "https://enter-tslabs.vercel.app/";
const LABS = ["https://enter-tslabs.vercel.app", "https://tslabs.dpdns.org", "https://www.tslabs.dpdns.org"];
/** The TS Labs address to go back to: the one the visitor came from, or the one that matches this site. */
export function labAddress(referrer, hostname) {
  const local = /^(localhost|127\.0\.0\.1)$/.test(hostname);
  try {
    const { origin } = new URL(referrer);
    if (LABS.includes(origin)) return origin + "/";
    if (local && /^http:\/\/(localhost|127\.0\.0\.1):(5190|4173)$/.test(origin)) return origin + "/";
  } catch {
    /* Opened directly, or the browser keeps the referrer to itself. */
  }
  if (local) return "http://localhost:5190/";
  return hostname.endsWith(".tslabs.dpdns.org") ? "https://tslabs.dpdns.org/" : LAB_HOME;
}
/** What the address says about how the visitor arrived. */
export function readArrival(search) {
  const params = new URLSearchParams(search);
  return {
    fromLab: params.get("from") === "tslabs",
    quiet: params.get("sound") === "off",
    picture: params.has("picture"),
  };
}
