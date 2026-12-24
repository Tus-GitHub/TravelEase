// Runs the Hi-Fi view: builds the street, walks the visitor along it, brings them up to a sign when
// a counter opens, and carries them out again. The counters themselves are ordinary HTML
// (app/hifi/Counters.tsx); this file only moves the camera for them.
import { Fog, Matrix4, PerspectiveCamera, Quaternion, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { ARRIVAL, arrivalFov, clamp, damp, gateCrossed, GATE_Z, keepIn, PLACES, smooth, viewOf, walkingFov } from "./plan.mjs";
import { Controls } from "./controls.mjs";
import { Walker } from "./walker.mjs";
import { Sound } from "./sound.mjs";
import { buildScene, HAZE } from "./scene.mjs";
import { boardPicture, signPicture, stonePicture } from "./paint.mjs";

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
 * `news` is what the signs say: {lines, photos, rows}. `tell` receives everything the page around the
 * view should show; `go` is called once the visitor has left.
 */
export async function openHall({ canvas, pad, arrival, still, news, tell, go }) {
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
  const scene = new Scene();
  scene.fog = new Fog(HAZE, 42, 240);
  const view = buildScene({ fonts, signs, board, stones });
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

  let state = "load"; // load, live, near, leave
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

  /** Scrolling walks: down the page is on down the street, as in the other Hi-Fi worlds. */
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
      const hit = aimAt(at);
      if (hit) tell({ picked: hit.userData.counter });
    },
    lock: () => undefined,
    mode: (touch) => tell({ touch }),
    find: () => tell({ picked: "packages" }),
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
    const [hit] = ray.intersectObjects(view.targets, false);
    return hit && hit.distance < 34 ? hit.object : null;
  }

  /* ---- Coming close ---- */
  /** 0 is the visitor's own eyes, 1 is in front of the sign. */
  let closeness = 0;
  const near = { place: null, at: new Vector3(), turn: new Quaternion() };
  const look = new Matrix4();
  const up = new Vector3(0, 1, 0);
  function aim(place) {
    const panel = place === "plan" ? 0.6 : 0.4;
    const { at, target } = viewOf(place, Math.tan((fov * Math.PI) / 360), camera.aspect, panel > 0.5 ? 0.66 : panel);
    near.at.set(at.x, at.y, at.z);
    near.turn.setFromRotationMatrix(look.lookAt(near.at, new Vector3(target.x, target.y, target.z), up));
    near.place = place;
  }
  /** Every counter has a sign of the same name to stand in front of. */
  function open(counter) {
    if (state !== "live" && state !== "near") return;
    if (!PLACES[counter]) return;
    aim(counter);
    if (!moved) tell({ moved: (moved = true) });
    if (state === "near") return;
    state = "near";
    controls.active = false;
    controls.free();
    glide = 0;
    sound.lift(true);
  }
  function close() {
    if (state !== "near") return;
    state = "live";
    controls.active = true;
    sound.lift(false);
    // Step back onto the street in front of the sign, facing it, rather than jumping back to the start.
    const place = PLACES[near.place];
    const back = keepIn(place.x + Math.sin(place.turn) * 7, place.z + Math.cos(place.turn) * 7);
    walker.place(back.x, back.z, Math.atan2(back.x - place.x, back.z - place.z), ARRIVAL.pitch);
  }

  /* ---- Leaving ---- */
  let leaving = null;
  function remember() {
    const { feet, yaw, pitch } = walker;
    write("sessionStorage", PLACE, JSON.stringify({ x: feet.x, z: feet.z, yaw, pitch, when: Date.now() }));
  }
  /** Fades out. `to` is an address of this site or "lab". */
  function leave({ to }) {
    if (state === "leave") return;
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
    if (walker.feet.z > GATE_Z - 2) walker.place(0, GATE_Z - 5, 0, ARRIVAL.pitch);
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
  let cursor = "";

  function tick(now) {
    if (disposed || lost) return;
    frame = requestAnimationFrame(tick);
    const ms = now - last;
    last = now;
    const dt = clamp(ms / 1000, 0.0001, 0.05);
    // The flowers start with the visitor, so the first live frame matches the arrival picture.
    if (state !== "load" && !arrival.picture && !still) time += dt;

    const [side, ahead] = controls.walk;
    const forward = clamp(ahead + glide, -1, 1);
    glide = Math.abs(glide) < 0.02 ? 0 : damp(glide, 0, 2.6, dt);
    const input = { walk: [side, forward], turning: controls.turning, running: controls.running, lifting: false };
    walker.update(dt, state === "live" ? input : null, keepIn);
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
    if (state === "live" && gateCrossed(walker.before, walker.feet)) leave({ to: "lab" });

    const wanted = state === "near" ? 1 : 0;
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

    view.update(time);
    renderer.render(scene, camera);
    if (state === "live" && settling >= 1) watchSpeed(ms);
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
    const spot = keepIn(kept.x, Math.min(kept.z, GATE_Z - 2));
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
      tell({ status: "flat" });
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
    scene.traverse((o) => {
      o.geometry?.dispose();
      for (const material of [o.material].flat().filter(Boolean)) {
        material.map?.dispose();
        material.dispose();
      }
    });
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
    leave,
    comeBack,
    setSound(on) {
      woke = true;
      sound.toggle(on);
      write("localStorage", SOUND, on ? "on" : "off");
      tell({ sound: on });
    },
    dispose,
  };
  if (process.env.NODE_ENV === "development") window.__hall = { ...hall, walker, camera, controls, view, get state() { return state; } };

  fit();
  walker.aim(camera, fov);
  await renderer.compileAsync(scene, camera);
  if (disposed) return hall;
  last = performance.now();
  frame = requestAnimationFrame(tick);
  return hall;
}
