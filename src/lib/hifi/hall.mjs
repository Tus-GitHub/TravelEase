// Runs the walk-in view: builds the street, walks the visitor along it, brings them up to a sign when
// a counter opens, and carries them out again. The counters themselves are ordinary HTML
// (app/walk/Counters.tsx); this file only moves the camera for them. From the crossroads it also carries
// the visitor to a city and back: one place is shown at a time, and cities are built on the way there.
import { Matrix4, PerspectiveCamera, Quaternion, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import {
  ARRIVAL, arrivalFov, CITY, CITY_PLACES, cityLeft, clamp, CROSSROADS, damp, gateCrossed, GATE_Z, keepIn, keepInCity, neighbours, PLACES, ROADS,
  roadTaken, smooth, viewOf, walkingFov,
} from "./plan.mjs";
import { buildAir } from "./air.mjs";
import { buildCity } from "./cities.mjs";
import { clear } from "./kit.mjs";
import { Controls } from "./controls.mjs";
import { Walker } from "./walker.mjs";
import { Sound } from "./sound.mjs";
import { buildScene } from "./scene.mjs";
import { boardPicture, roadSignPicture, signPicture, stonePicture } from "./paint.mjs";

const PLACE = "jagdamba:hifi-place:v1";
const SOUND = "jagdamba:hifi-sound:v1";

const read = (store, key) => {
  try {
    return window[store].getItem(key);
  } catch {
    return null;
  }
};
const write = (store, key, value) => {
  try {
    window[store].setItem(key, value);
  } catch {
    /* Private windows may refuse storage; nothing here depends on it. */
  }
};

const SIGNS = [
  { id: "packages", title: "Packages", tint: "#1e3a8a" },
  { id: "weekend", title: "Weekend trips", tint: "#0f766e" },
  { id: "vehicles", title: "Our vehicles", tint: "#9a3412" },
  { id: "plan", title: "Plan my trip", tint: "#6d28d9" },
];

/**
 * The arrival picture is kept and shown for weeks (here and inside the TS Labs gate), so its signs
 * carry no prices or dates that could go stale.
 */
const EVERGREEN = {
  lines: { packages: "Ready-made getaways", weekend: "Friday group departures", vehicles: "Cars to coaches", plan: "Your route, your dates" },
  rows: [
    ["Ready-made packages", "Any day", ""],
    ["Weekend group trips", "Fridays", ""],
    ["Pickups and drops", "Any day", ""],
    ["Your own route", "Your dates", ""],
  ],
};

/** Photographs come through the site's own image service, so the canvas may draw them. */
function photograph(url) {
  return new Promise((done) => {
    if (!url) return done(null);
    const image = new Image();
    const own = /^https:\/\/(images\.unsplash\.com|res\.cloudinary\.com)\//.test(url);
    image.crossOrigin = "anonymous";
    image.onload = () => done(image);
    image.onerror = () => done(null);
    image.src = own ? `/_next/image?url=${encodeURIComponent(url)}&w=828&q=75` : url;
  });
}

/**
 * `news` is what the signs say: {lines, photos, rows}. `roads` are the six regions with the cities that
 * have a view (app/walk/page.tsx). `tell` receives everything the page around the
 * view should show; `go` is called once the visitor has left.
 */
export async function openHall({ canvas, pad, arrival, still, news, roads, tell, go }) {
  const small = window.matchMedia("(pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let disposed = false;
  const said = arrival.picture ? { ...news, ...EVERGREEN } : news;

  const style = getComputedStyle(canvas);
  const fonts = {
    display: style.getPropertyValue("--font-poppins").trim() || "system-ui, sans-serif",
    sans: style.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif",
  };
  const lettering = Promise.all([document.fonts.load(`700 60px ${fonts.display}`), document.fonts.load(`600 40px ${fonts.sans}`)]).catch(() => undefined);
  await Promise.race([lettering, new Promise((done) => setTimeout(done, 3000))]);

  const signs = Object.fromEntries(SIGNS.map((s) => [s.id, signPicture({ ...s, line: said.lines[s.id] }, fonts, null)]));
  const board = boardPicture(said.rows, fonts);
  const stones = {
    bookings: stonePicture("My trips", "Bookings, saved plans and your account", fonts),
    help: stonePicture("Help", "Call, WhatsApp or write to us", fonts),
  };
  const roadSigns = Object.fromEntries(
    ROADS.map((road) => {
      const known = roads.find((r) => r.id === road.id);
      return [road.id, roadSignPicture({ title: known?.name ?? road.region, line: known?.line || "Ask us", tint: road.tint }, fonts)];
    }),
  );
  const scene = new Scene();
  const air = buildAir(scene);
  air.set("dawn");
  const view = buildScene({ fonts, signs, board, stones, roads: roadSigns });
  scene.add(view.group);

  /** Photographs arrive after the signs have been painted, one by one. */
  const hung = SIGNS.map(async (s) => {
    const image = await photograph(news.photos[s.id]);
    if (!image || disposed) return;
    const material = view.faces[s.id].material;
    material.map.dispose();
    material.map = signPicture({ ...s, line: said.lines[s.id] }, fonts, image);
  });

  const camera = new PerspectiveCamera(ARRIVAL.fov, 1, 0.1, 900);
  const sound = new Sound(!arrival.quiet && read("localStorage", SOUND) !== "off");
  const walker = new Walker({ step: () => sound.step(), land: () => undefined });
  const upright = () => window.innerWidth < window.innerHeight * 0.9;
  walker.steady = still;

  let state = "load"; // load, live, near, travel, leave
  /** The city the visitor is in, {key, view}, or null on the street. */
  let city = null;
  let fov = ARRIVAL.fov;
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  function fit() {
    renderer.setPixelRatio(ratio);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    fov = walkingFov(camera.aspect);
    if (state === "near") aim(near.place);
  }
  let slow = 0;
  let counted = 0;
  function watchSpeed(ms) {
    if (ms > 24) slow++;
    if (++counted < 60) return;
    if (slow > 40 && ratio > 0.75) {
      ratio = Math.max(0.75, ratio - 0.25);
      fit();
    }
    slow = counted = 0;
  }

  /** Scrolling walks: down the page is on down the street, as in the other walk-in worlds. */
  let glide = 0;
  let moved = false;
  let woke = false;
  const controls = new Controls(canvas, pad, {
    look(dx, dy) {
      if (state === "live") walker.look(dx, dy);
    },
    about: () => state === "live" && walker.turn(Math.PI),
    wheel(e) {
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1;
      glide = clamp(glide + e.deltaY * unit * 0.006, -1.6, 1.6);
    },
    click(at) {
      if (state !== "live") return;
      const { counter, place, road } = aimAt(at)?.userData ?? {};
      if (place === "on" || place === "back") goOn(place);
      else if (counter) {
        picked = place ?? null;
        tell({ picked: counter, pickedRoad: road, pickedSpot: place?.startsWith("spot") ? Number(place.slice(4)) : undefined });
      }
    },
    lock: () => undefined,
    mode: (touch) => tell({ touch }),
    find: () => tell({ picked: "cities" }),
    awake() {
      // Browsers only allow sound after a click or a key press.
      if (woke) return;
      woke = true;
      sound.start();
    },
  });
  tell({ touch: controls.touch, sound: sound.enabled });

  const ray = new Raycaster();
  const point = new Vector2();
  function aimAt(at) {
    // With the mouse captured the middle of the screen does the pointing.
    ray.setFromCamera(at ? point.set(at.x, at.y) : point.set(0, 0), camera);
    const [hit] = ray.intersectObjects((city?.view ?? view).targets, false);
    return hit && hit.distance < 34 ? hit.object : null;
  }

  /* ---- Coming close ---- */
  /** 0 is the visitor's own eyes, 1 is in front of the sign. */
  let closeness = 0;
  const near = { place: null, at: new Vector3(), turn: new Quaternion() };
  const look = new Matrix4();
  const up = new Vector3(0, 1, 0);
  /** The board that was clicked, until its counter opens. */
  let picked = null;
  /** What to stand in front of for a counter: null stays where the visitor is. */
  function placeFor(counter) {
    if (city) return CITY_PLACES[picked] ?? (counter === "packages" ? CITY_PLACES.packages : counter === "city" ? CITY_PLACES.spot0 : null);
    return counter === "cities" ? CROSSROADS.place : (PLACES[counter] ?? null);
  }
  function aim(place) {
    near.place = place;
    if (!place) return;
    const panel = place === PLACES.plan ? 0.6 : 0.4;
    const { at, target } = viewOf(place, Math.tan((fov * Math.PI) / 360), camera.aspect, panel > 0.5 ? 0.66 : panel);
    near.at.set(at.x, at.y, at.z);
    near.turn.setFromRotationMatrix(look.lookAt(near.at, new Vector3(target.x, target.y, target.z), up));
  }
  /** The counter to open once the visitor has arrived somewhere. */
  let waiting = "";
  function open(counter) {
    if (state === "travel") waiting = counter;
    if (state !== "live" && state !== "near") return;
    aim(placeFor(counter));
    picked = null;
    if (!moved) tell({ moved: (moved = true) });
    if (state === "near") return;
    state = "near";
    controls.active = false;
    controls.free();
    glide = 0;
    sound.lift(true);
  }
  function close() {
    waiting = "";
    if (state !== "near") return;
    state = "live";
    controls.active = true;
    sound.lift(false);
    const { place } = near;
    if (!place) return;
    if (place === CROSSROADS.place) {
      walker.place(CROSSROADS.spot.x, CROSSROADS.spot.z, 0, ARRIVAL.pitch);
      return;
    }
    // Step back onto the road in front of the sign, facing it, rather than jumping back to the start.
    const back = (city ? keepInCity : keepIn)(place.x + Math.sin(place.turn) * 7, place.z + Math.cos(place.turn) * 7);
    walker.place(back.x, back.z, Math.atan2(back.x - place.x, back.z - place.z), ARRIVAL.pitch);
  }

  /* ---- To a city and back ---- */
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  function raise(key) {
    const here = neighbours(roads, key);
    if (!here) return null;
    const { road, before, after } = here;
    const { name, spots, packages } = here.city;
    const behind = before?.name ?? "Crossroads";
    const tint = ROADS.find((r) => r.id === road.id).tint;
    const spotSign = (spot, photo) => signPicture({ id: "spot", title: spot.name, line: spot.tag || "Place to see", tint }, fonts, photo);
    const packageSign = (photo) => signPicture({ id: "packages", title: "Packages", line: packages.line, tint: "#1e3a8a" }, fonts, photo);
    const pictures = {
      ...Object.fromEntries(spots.slice(0, 3).map((spot, i) => [`spot${i}`, spotSign(spot, null)])),
      packages: packageSign(null),
      back: stonePicture(behind, "Back this way", fonts),
      on: stonePicture(after?.name ?? "Crossroads", after ? "Next city on this road" : "Choose another road", fonts),
      behind,
    };
    const built = buildCity({ name, fonts, pictures, haze: scene.fog.color });
    const hang = async (id, url, paint) => {
      const image = await photograph(url);
      if (!image || disposed || city?.view !== built || !built.faces[id]) return;
      const { material } = built.faces[id];
      material.map.dispose();
      material.map = paint(image);
    };
    return {
      key,
      view: built,
      hang: () => Promise.all([...spots.slice(0, 3).map((spot, i) => hang(`spot${i}`, spot.image, (image) => spotSign(spot, image))), hang("packages", packages.image, packageSign)]),
    };
  }
  /** Shows a city, or the street when there is none, and frees the one before. */
  function show(next) {
    if (city) {
      scene.remove(city.view.group);
      clear(city.view.group);
    }
    city = next;
    air.set(next?.view.hour ?? "dawn");
    view.group.visible = !next;
    if (next) scene.add(next.view.group);
  }
  /** `key` is a city, or "" for the crossroads. Fades out, changes the place and fades in again. */
  async function travel(key) {
    if (state === "near") close();
    if (state !== "live" || (key && !neighbours(roads, key))) return;
    state = "travel";
    settling = 1;
    controls.active = false;
    controls.free();
    glide = 0;
    if (!moved) tell({ moved: (moved = true) });
    tell({ travelling: true });
    sound.chime();
    await pause(still ? 60 : 420);
    if (disposed) return;
    try {
      show(key ? raise(key) : null);
      if (key) {
        walker.place(0, CITY.start, 0, 0.07);
        await Promise.race([city.hang(), pause(1500)]);
      } else walker.place(CROSSROADS.spot.x, CROSSROADS.spot.z, 0, 0.09);
      await renderer.compileAsync(scene, camera);
    } catch (error) {
      console.error(error);
      show(null);
      walker.place(CROSSROADS.spot.x, CROSSROADS.spot.z, 0, 0.09);
    }
    if (disposed) return;
    slow = counted = 0;
    closeness = 0;
    state = "live";
    controls.active = true;
    tell({ travelling: false, city: city?.key ?? "" });
    if (waiting) open(waiting);
    waiting = "";
  }
  /** On along the road, or back towards the crossroads. */
  function goOn(way) {
    const here = neighbours(roads, city?.key);
    void travel((way === "on" ? here?.after : here?.before)?.key ?? "");
  }

  /* ---- Leaving ---- */
  let leaving = null;
  function remember() {
    const { feet, yaw, pitch } = walker;
    write("sessionStorage", PLACE, JSON.stringify({ x: feet.x, z: feet.z, yaw, pitch, city: city?.key ?? "", when: Date.now() }));
  }
  /** Fades out. `to` is an address of this site or "lab". */
  function leave({ to }) {
    if (state === "leave" || state === "travel") return;
    close();
    state = "leave";
    remember();
    controls.active = false;
    controls.free();
    sound.chime();
    tell({ leaving: to === "lab" ? "lab" : "normal" });
    leaving = { to, t: 0, seconds: still ? 0.15 : 0.8 };
  }
  function comeBack() {
    leaving = null;
    if (!city && walker.feet.z > GATE_Z - 2) walker.place(0, GATE_Z - 5, 0, ARRIVAL.pitch);
    state = "live";
    controls.active = true;
    tell({ leaving: "" });
  }

  /* ---- Drawing ---- */
  /** 0 is the arrival picture, 1 is walking. */
  let settling = arrival.fromLab && !still ? 0 : 1;
  let time = 5;
  let last = 0;
  let frame = 0;
  let lost = false;
  /** When the street comes to rest under a page. The camera arrives at its sign first. */
  let restFrom = Infinity;
  let drawn = 0;
  let cursor = "";

  function tick(now) {
    if (disposed || lost) return;
    frame = requestAnimationFrame(tick);
    const ms = now - last;
    last = now;
    // A page of the site covers the street: one picture a second is enough, and the phone keeps its strength for the page.
    if (now > restFrom && now - drawn < 1000) return;
    drawn = now;
    const dt = clamp(ms / 1000, 0.0001, 0.05);
    // The flowers start with the visitor, so the first live frame matches the arrival picture.
    if (state !== "load" && !arrival.picture && !still) time += dt;

    const [side, ahead] = controls.walk;
    const forward = clamp(ahead + glide, -1, 1);
    glide = Math.abs(glide) < 0.02 ? 0 : damp(glide, 0, 2.6, dt);
    const input = { walk: [side, forward], turning: controls.turning, running: controls.running, lifting: false };
    walker.update(dt, state === "live" ? input : null, city ? keepInCity : keepIn);
    if (settling < 1 && state === "live") {
      // Carried on a little from the way in, until the visitor takes over.
      settling = Math.min(1, settling + dt / 2);
      // A tall screen steps back instead, so the shops on both sides fit.
      const pace = (upright() ? 1.7 : -1.2) * (1 - smooth(0.25, 1, settling));
      if (!side && !forward) walker.velocity.z = pace;
    }
    if (!moved && (side || forward || controls.turning || controls.dragging)) {
      moved = true;
      tell({ moved });
    }
    walker.aim(camera, fov);
    if (settling < 1) camera.fov += (arrivalFov(camera.aspect) - fov) * (1 - smooth(0, 1, settling));
    if (state === "live") {
      const way = city ? cityLeft(walker.feet) : "";
      if (way) goOn(way);
      else if (!city && gateCrossed(walker.before, walker.feet)) leave({ to: "lab" });
      else if (!city) {
        const road = roads.find((r) => r.id === roadTaken(walker.feet)?.id);
        if (road?.cities.length) void travel(road.cities[0].key);
      }
    }

    const wanted = state === "near" && near.place ? 1 : 0;
    closeness = still ? wanted : damp(closeness, wanted, 4, dt);
    if (closeness > 0.001) {
      const e = smooth(0, 1, closeness);
      camera.position.lerp(near.at, e);
      camera.quaternion.slerp(near.turn, e);
    }
    if (state === "leave") {
      leaving.t += dt / leaving.seconds;
      if (leaving.t >= 1 && !leaving.gone) {
        leaving.gone = true;
        go(leaving.to);
      }
    }
    camera.updateProjectionMatrix();

    const gazed = state === "live" && controls.pointer ? aimAt(controls.pointer) : null;
    const hand = controls.dragging ? "grabbing" : gazed ? "pointer" : "grab";
    if (hand !== cursor) canvas.style.cursor = cursor = hand;

    // Before drawing: a change of sharpness empties the canvas.
    if (state === "live" && settling >= 1) watchSpeed(ms);
    air.update(time);
    (city?.view ?? view).update(time);
    renderer.render(scene, camera);
  }

  /* ---- First light ---- */
  let kept = null;
  try {
    kept = JSON.parse(read("sessionStorage", PLACE));
  } catch {
    /* Nothing worth keeping. */
  }
  if (kept && !arrival.fromLab && !arrival.picture && Date.now() - kept.when < 30 * 60_000 && [kept.x, kept.z, kept.yaw, kept.pitch].every(Number.isFinite)) {
    // Back from a booking or another page: the same spot.
    if (kept.city && neighbours(roads, kept.city)) {
      show(raise(kept.city));
      void city.hang();
      tell({ city: city.key });
    }
    const spot = city ? keepInCity(kept.x, clamp(kept.z, CITY.on + 1, CITY.back - 1)) : keepIn(kept.x, Math.min(kept.z, GATE_Z - 2));
    walker.place(spot.x, spot.z, kept.yaw, clamp(kept.pitch, -1, 1));
    tell({ moved: (moved = true) }); // They know their way around; no need to greet them again.
  } else {
    // The picture is taken from the arrival spot; a tall screen otherwise starts a few steps back.
    const back = upright() && !arrival.picture && settling >= 1;
    walker.place(ARRIVAL.x, back ? 2.4 : ARRIVAL.z, ARRIVAL.yaw, ARRIVAL.pitch);
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  window.addEventListener("resize", fit, { signal });
  window.addEventListener("pagehide", () => state !== "load" && remember(), { signal });
  window.addEventListener("pageshow", (e) => e.persisted && leaving && comeBack(), { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      slow = counted = 0;
      if (document.hidden) {
        controls.release();
        sound.rest();
      } else sound.wake();
    },
    { signal },
  );
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      if (disposed) return;
      lost = true;
      controls.active = false;
      controls.free();
      sound.rest();
      tell({ status: "flat", travelling: false });
    },
    { signal },
  );

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (state !== "load" && state !== "leave") remember();
    cancelAnimationFrame(frame);
    listeners.abort();
    controls.dispose();
    sound.dispose();
    clear(scene);
    view.kept.forEach((texture) => texture.dispose());
    renderer.dispose();
  }

  const hall = {
    /** The photographs, or a few seconds on a slow line, whichever comes first. */
    ready: Promise.race([Promise.all(hung), new Promise((done) => setTimeout(done, 3500))]),
    begin() {
      if (state !== "load" || disposed) return;
      state = "live";
      controls.active = !arrival.picture;
    },
    open,
    close,
    visit: travel,
    goOn,
    leave,
    comeBack,
    rest(on) {
      restFrom = on ? performance.now() + 1500 : Infinity;
    },
    setSound(on) {
      woke = true;
      sound.toggle(on);
      write("localStorage", SOUND, on ? "on" : "off");
      tell({ sound: on });
    },
    dispose,
  };
  if (process.env.NODE_ENV === "development") window.__hall = { ...hall, walker, camera, controls, view, get state() { return state; }, get city() { return city; }, renderer };

  fit();
  walker.aim(camera, fov);
  await renderer.compileAsync(scene, camera);
  if (disposed) return hall;
  last = performance.now();
  frame = requestAnimationFrame(tick);
  return hall;
}
