// The rules of the walk-in street that need no browser: where you can walk, where the signs are,
// how TS Labs hands a visitor over. Run: npm run test:hifi
import assert from "node:assert/strict";
import { test } from "node:test";

import { hasView } from "../../src/lib/hifi/cities.mjs";
import { createKit } from "../../src/lib/hifi/kit.mjs";
import { whereTo } from "../../src/lib/hifi/stay.mjs";
import { LANDMARKS } from "../../src/lib/hifi/landmarks.mjs";
import { findCities, packagesFor } from "../../src/lib/hifi/guide.mjs";
import {
  ARRIVAL, CHOWK, CITY, CITY_PLACES, cityLeft, CROSSROADS, gateCrossed, GATE_Z, HALF_STREET, keepIn, keepInCity, labAddress, LAB_HOME, neighbours,
  onRoad, PLACES, readArrival, ROADS, roadSign, roadTaken, viewOf, walkingFov,
} from "../../src/lib/hifi/plan.mjs";

test("the visitor stays on the street and the road", () => {
  for (const [x, z] of [[40, 40], [-40, -30], [0, 0]]) {
    const at = keepIn(x, z);
    assert.ok(Math.abs(at.x) <= HALF_STREET);
    assert.ok(at.z <= GATE_Z + 1.2);
  }
  assert.deepEqual(keepIn(ARRIVAL.x, ARRIVAL.z), { x: ARRIVAL.x, z: ARRIVAL.z });
});

test("every counter has a sign, seen from the street side", () => {
  for (const id of ["packages", "weekend", "vehicles", "plan", "bookings", "help"]) {
    const place = PLACES[id];
    assert.equal(place.counter, id);
    const { at, target } = viewOf(id, Math.tan(0.54), 1.6);
    assert.ok([at.x, at.y, at.z, target.x, target.y, target.z].every(Number.isFinite));
    assert.ok(at.z > place.z, `${id}: the camera stands in front of the sign`);
  }
});

test("nobody walks through the flower bed or off the crossroads", () => {
  for (let i = 0; i < 400; i++) {
    const x = ((i * 37) % 61) - 30;
    const z = CHOWK.z + ((i * 53) % 61) - 40;
    const at = keepIn(x, z);
    const far = Math.hypot(at.x - CHOWK.x, at.z - CHOWK.z);
    assert.ok(far >= CHOWK.island - 1e-6, `${x},${z}: in the flower bed`);
    assert.ok(far <= 16 || at.z > CHOWK.z, `${x},${z}: beyond the roads`);
    const again = keepIn(at.x, at.z);
    assert.ok(Math.hypot(again.x - at.x, again.z - at.z) < 1e-6, `${x},${z}: does not settle`);
  }
  assert.deepEqual(keepIn(CROSSROADS.spot.x, CROSSROADS.spot.z), CROSSROADS.spot);
});

test("each road can be walked, and leads to its own region", () => {
  for (const road of ROADS) {
    const at = onRoad(road, 14.5);
    const kept = keepIn(at.x, at.z);
    assert.ok(Math.hypot(kept.x - at.x, kept.z - at.z) < 1e-6, `${road.id}: the road is open`);
    assert.equal(roadTaken(at)?.id, road.id);
    const sign = roadSign(road);
    assert.ok(Math.sin(sign.turn) * (CHOWK.x - sign.x) + Math.cos(sign.turn) * (CHOWK.z - sign.z) > 0, `${road.id}: the sign faces the crossroads`);
  }
  assert.equal(roadTaken(CROSSROADS.spot), null);
  assert.equal(roadTaken({ x: 0, z: 0 }), null);
});

test("every city on a road has a view of its own", () => {
  const names = ROADS.flatMap((road) => road.cities);
  assert.equal(new Set(names).size, names.length);
  for (const name of names) assert.ok(hasView(name), name);
  assert.equal(hasView("Atlantis"), false);
});

test("every landmark can be built, stands up and stays light enough for a phone", () => {
  const names = ROADS.flatMap((road) => road.cities);
  assert.deepEqual(Object.keys(LANDMARKS).sort(), [...names].sort());
  for (const name of names) {
    const meshes = [];
    const kit = createKit({ add: (mesh) => meshes.push(mesh) });
    LANDMARKS[name](kit);
    kit.finish();
    let triangles = 0;
    let height = 0;
    for (const { geometry } of meshes) {
      const { array, count } = geometry.getAttribute("position");
      triangles += count / 3;
      assert.ok(array.every(Number.isFinite), `${name}: a point is missing`);
      for (let i = 1; i < array.length; i += 3) height = Math.max(height, array[i]);
    }
    assert.ok(triangles < 16000, `${name}: ${triangles} triangles`);
    assert.ok(height > 10 && height < 34, `${name}: ${height} high`);
  }
});

test("a city ends at both ends of its road and its boards can be read", () => {
  assert.equal(cityLeft({ z: CITY.start }), "");
  assert.equal(cityLeft(keepInCity(0, -99)), "on");
  assert.equal(cityLeft(keepInCity(0, 99)), "back");
  for (const id of ["spot0", "spot1", "spot2", "packages"]) {
    const { at } = viewOf(CITY_PLACES[id], Math.tan(0.54), 1.6);
    assert.ok(at.z > CITY_PLACES[id].z, id);
  }
});

test("cities follow each other along a road", () => {
  const roads = [{ id: "a", cities: [{ key: "1" }, { key: "2" }] }, { id: "b", cities: [] }];
  assert.equal(neighbours(roads, "1").before, null);
  assert.equal(neighbours(roads, "1").after.key, "2");
  assert.equal(neighbours(roads, "2").after, null);
  assert.equal(neighbours(roads, "3"), null);
});

test("packages are matched to a city by stop, name or highlight", () => {
  const city = { name: "Kochi", regionId: "4", regionName: "South", spots: [{ id: "7" }] };
  const packages = [
    { name: "By stop", region: "South", regionId: 4, destinationIds: [7] },
    { name: "Backwaters", region: "South", regionId: 4, highlights: ["Kochi Fort walk"] },
    { name: "Temples", region: "South", regionId: 4 },
    { name: "Hills", region: "North", regionId: 1, highlights: ["Kochipur"] },
  ];
  const { here, nearby } = packagesFor(city, packages);
  assert.deepEqual(here.map((p) => p.name), ["By stop", "Backwaters"]);
  assert.deepEqual(nearby.map((p) => p.name), ["Temples"]);
});

test("the search finds a city by its name, state or a place in it", () => {
  const cities = [
    { name: "Jaipur", state: "Rajasthan", regionName: "North", spots: [{ name: "Hawa Mahal" }] },
    { name: "Agra", state: "Uttar Pradesh", regionName: "North", spots: [{ name: "Taj Mahal" }, { name: "Agra Fort" }] },
  ];
  const names = (text) => findCities(cities, text).map((city) => city.name);
  assert.deepEqual(names("  "), ["Jaipur", "Agra"]);
  assert.deepEqual(names("taj"), ["Agra"]);
  assert.deepEqual(names("RAJ"), ["Jaipur"]);
  assert.deepEqual(names("mahal"), ["Jaipur", "Agra"]);
  assert.deepEqual(names("goa"), []);
});

test("walking back through the arch leaves for TS Labs", () => {
  assert.equal(gateCrossed({ x: 0, z: GATE_Z - 0.5 }, { x: 0, z: GATE_Z + 0.5 }), true);
  assert.equal(gateCrossed({ x: 0, z: 0 }, { x: 0, z: -1 }), false);
});

test("arriving from TS Labs is read from the address", () => {
  assert.equal(readArrival("?from=tslabs").fromLab, true);
  assert.equal(readArrival("?from=tslabs&sound=off").quiet, true);
  assert.equal(readArrival("").fromLab, false);
});

test("the way back goes only to a TS Labs address", () => {
  assert.equal(labAddress("https://somewhere-else.example/", "travelease-rouge.vercel.app"), LAB_HOME);
  assert.equal(labAddress("", "travelease-rouge.vercel.app"), LAB_HOME);
  assert.match(labAddress("https://enter-tslabs.vercel.app/", "travelease-rouge.vercel.app"), /^https:\/\/enter-tslabs\.vercel\.app\//);
});

test("a tall screen sees more from top to bottom", () => {
  assert.equal(walkingFov(1.6), ARRIVAL.fov);
  assert.ok(walkingFov(0.46) > ARRIVAL.fov);
});

test("every link has a place that keeps the visitor in the street", () => {
  const origin = "https://travelease-rouge.vercel.app";
  const kind = (href) => whereTo(href, origin).kind;
  for (const href of ["/vehicles", "/vehicles/3", "/packages/x#book-package", "/booking?vehicle=2&mode=custom", "/login?redirect=/walk", "/profile/bookings", "/terms", `${origin}/hotels`]) assert.equal(kind(href), "page", href);
  for (const href of ["/", "/hifi", "/walk", "/walk?page=%2Fvehicles", "/#packages"]) assert.equal(kind(href), "street", href);
  assert.equal(kind("/#build-package"), "plan");
  assert.equal(kind("/api/auth/google?next=/login"), "signin");
  for (const href of ["/admin", "/admin/pages", "/drive"]) assert.equal(kind(href), "staff", href);
  for (const href of ["https://evil.example/", "//evil.example/x", "/\\evil.example"]) assert.equal(kind(href), "away", href);
  for (const href of ["tel:+911234567890", "mailto:a@b.c", "javascript:alert(1)", "/api/bookings"]) assert.equal(kind(href), "other", href);
  assert.equal(whereTo(`${origin}/vehicles/3?a=1#b`, origin).at, "/vehicles/3?a=1#b");
  assert.equal(readArrival("?page=%2Fvehicles%2F3").page, "/vehicles/3");
});
