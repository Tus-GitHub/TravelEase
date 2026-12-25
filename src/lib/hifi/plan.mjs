// Map of the walk-in view: a Jaipur street at first light. Walking forward (towards -z) passes four
// shopfronts, goes under the departures board and past the milestones to a crossroads, where six roads
// leave for the regions of India. Each city on a road is a place of its own, with its own coordinates.
// The way back to TS Labs is the arch behind.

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
/** The crossroads at the end of the street: its middle, and how far the open square reaches. */
export const CHOWK = { x: 0, z: -68, r: 8.2, island: 2.3 };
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

/* ---- The crossroads ------------------------------------------------------------------------- */

/**
 * One road per region, left to right roughly as on the map. `angle` is in degrees from straight on.
 * `cities` have a view of their own (cities.mjs), in the order they are met; names are as in the
 * catalogue. A city the catalogue no longer lists is left out.
 */
export const ROADS = [
  { id: "west", region: "West", angle: -56, tint: "#0f6e56", cities: ["Mumbai", "Panaji", "Pune", "Nashik", "Chhatrapati Sambhajinagar", "Ahmedabad", "Dwarka"] },
  { id: "south", region: "South", angle: -34, tint: "#185fa5", cities: [
    "Alappuzha", "Kochi", "Munnar", "Thiruvananthapuram", "Madurai", "Kodaikanal", "Ooty", "Mysuru", "Bengaluru", "Hampi", "Chennai", "Visakhapatnam",
  ] },
  { id: "central", region: "Central", angle: -12, tint: "#993c1d", cities: ["Khajuraho", "Gwalior", "Bhopal", "Indore", "Ujjain"] },
  { id: "north", region: "North", angle: 12, tint: "#993556", cities: [
    // From the Taj through Rajasthan, up through Punjab to the high mountains, and down the Ganga.
    "Agra", "Mathura", "Jaipur", "Pushkar", "Jodhpur", "Jaisalmer", "Mount Abu", "Udaipur",
    "Delhi", "Chandigarh", "Amritsar", "Dharamshala", "Dalhousie", "Jammu", "Srinagar", "Leh", "Manali", "Shimla",
    "Chakrata", "Mussoorie", "Dehradun", "Rishikesh", "Haridwar", "Nainital", "Lucknow", "Ayodhya", "Varanasi",
  ] },
  { id: "east", region: "East", angle: 34, tint: "#3b6d11", cities: ["Darjeeling", "Kolkata", "Bhubaneswar", "Puri", "Sri Vijaya Puram"] },
  { id: "north-east", region: "North East", angle: 56, tint: "#534ab7", cities: ["Shillong", "Guwahati", "Gangtok", "Tawang"] },
];
const SIGN_AT = 11;
const LEAVES_AT = 14;
/** The point `along` a road from the middle of the crossroads. */
export function onRoad(road, along) {
  return { x: CHOWK.x + Math.sin(road.angle * DEG) * along, z: CHOWK.z - Math.cos(road.angle * DEG) * along };
}
/** The sign over the start of a road, in the same form as PLACES. */
export const roadSign = (road) => ({ counter: "cities", ...onRoad(road, SIGN_AT), y: 5.35, turn: -road.angle * DEG, width: 3.8, height: 1.75 });
/** Where the visitor stands to choose a road: `place` for the camera, `spot` for the feet. */
export const CROSSROADS = {
  place: { counter: "cities", x: 0, y: 4, z: CHOWK.z - 9, turn: 0, width: 15, height: 6, far: 17 },
  spot: { x: 0, z: CHOWK.z + 10.5 },
};

/** The nearest point of a strip that runs from `a` to `b`, `half` wide on each side. */
function onStrip(x, z, a, b, half) {
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const ux = (b.x - a.x) / length;
  const uz = (b.z - a.z) / length;
  const along = clamp((x - a.x) * ux + (z - a.z) * uz, 0, length);
  const aside = clamp((x - a.x) * -uz + (z - a.z) * ux, -half, half);
  return { x: a.x + ux * along - uz * aside, z: a.z + uz * along + ux * aside };
}

/** Keeps a visitor on the street, the crossroads and the first steps of each road. */
export function keepIn(x, z) {
  // The back shops stand a little further into the street, so it eases narrower beside them.
  const half = 2.4 + (HALF_STREET - 2.4) * clamp((Math.abs(z - PLACES.vehicles.z) - 1.2) / 1.6, 0, 1);
  const spots = [{ x: clamp(x, -half, half), z: clamp(z, CHOWK.z + 5, GATE_Z + 1.2) }];
  if (z < CHOWK.z + 12) {
    const far = Math.hypot(x - CHOWK.x, z - CHOWK.z) || 1;
    // Around the flower bed in the middle, not through it.
    const r = clamp(far, CHOWK.island, CHOWK.r);
    spots.push(far > 0.01 && r !== far ? { x: CHOWK.x + ((x - CHOWK.x) / far) * r, z: CHOWK.z + ((z - CHOWK.z) / far) * r } : { x, z });
    for (const road of ROADS) spots.push(onStrip(x, z, onRoad(road, CHOWK.r - 1.5), onRoad(road, LEAVES_AT + 1.5), 1.35));
  }
  const away = (p) => Math.hypot(p.x - x, p.z - z);
  return spots.reduce((best, p) => (away(p) < away(best) ? p : best));
}

/** The road somebody has set off along, or null. */
export function roadTaken(at) {
  if (Math.hypot(at.x - CHOWK.x, at.z - CHOWK.z) < LEAVES_AT || at.z > CHOWK.z) return null;
  const heading = Math.atan2(at.x - CHOWK.x, CHOWK.z - at.z) / DEG;
  return ROADS.reduce((best, road) => (Math.abs(road.angle - heading) < Math.abs(best.angle - heading) ? road : best));
}

/* ---- A city --------------------------------------------------------------------------------- */

export const CITY = { start: 4, back: 8, on: -28.5, half: 2.9, landmark: -47 };
/** The city's boards: three places to see, then its packages; and the two milestones further on. */
export const CITY_PLACES = {
  spot0: { counter: "city", x: -4.6, y: 2.75, z: -7, turn: FACING, width: 3.5, height: 3.4 },
  spot1: { counter: "city", x: 4.6, y: 2.75, z: -7, turn: -FACING, width: 3.5, height: 3.4 },
  spot2: { counter: "city", x: -4, y: 2.75, z: -16.5, turn: FACING, width: 3.5, height: 3.4 },
  packages: { counter: "packages", x: 4, y: 2.75, z: -16.5, turn: -FACING, width: 3.5, height: 3.4 },
  back: { counter: "", x: -3.7, y: 0.95, z: -24, turn: 0.4, width: 1.5, height: 1.9 },
  on: { counter: "", x: 3.7, y: 0.95, z: -24, turn: -0.4, width: 1.5, height: 1.9 },
};
export function keepInCity(x, z) {
  const half = 2.45 + (CITY.half - 2.45) * clamp((Math.abs(z - CITY_PLACES.spot2.z) - 1.2) / 1.6, 0, 1);
  return { x: clamp(x, -half, half), z: clamp(z, CITY.on - 1, CITY.back + 1) };
}
/** "on" past the far end of a city, "back" past the near end. */
export const cityLeft = (at) => (at.z < CITY.on ? "on" : at.z > CITY.back ? "back" : "");

/** The cities before and after this one on its road; null is the crossroads. */
export function neighbours(roads, key) {
  for (const road of roads) {
    const at = road.cities.findIndex((city) => city.key === key);
    if (at >= 0) return { road, at, city: road.cities[at], before: road.cities[at - 1] ?? null, after: road.cities[at + 1] ?? null };
  }
  return null;
}

export const gateCrossed = (from, to) => from.z < GATE_Z && to.z >= GATE_Z && Math.abs(to.x) < HALF_STREET;

/**
 * Where to stand to read a place (its name, or the place itself). `tan` is the tangent of half the vertical field of view. On a wide
 * screen the panel covers the right side (`side` of the width), on a tall one the bottom.
 */
export function viewOf(id, tan, aspect, side = 0.4) {
  const place = typeof id === "string" ? PLACES[id] : id;
  const tall = aspect < 1;
  const from = { x: Math.sin(place.turn), z: Math.cos(place.turn) };
  const free = tall ? 1 : 1 - side;
  const distance = clamp(
    Math.max((place.width * 0.58) / (tan * aspect * free), (place.height * (tall ? 1.7 : 0.62)) / tan),
    3,
    place.far ?? (tall ? 24 : 13),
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

export const HALL_PATH = "/walk";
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
    page: params.get("page") ?? "",
  };
}
