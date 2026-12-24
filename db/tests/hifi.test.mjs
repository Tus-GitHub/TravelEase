// The rules of the Hi-Fi street that need no browser: where you can walk, where the signs are,
// how TS Labs hands a visitor over. Run: npm run test:hifi
import assert from "node:assert/strict";
import { test } from "node:test";

import { ARRIVAL, gateCrossed, GATE_Z, HALF_STREET, keepIn, labAddress, LAB_HOME, PLACES, readArrival, ROAD_END, viewOf, walkingFov } from "../../src/lib/hifi/plan.mjs";

test("the visitor stays on the street and the road", () => {
  for (const [x, z] of [[40, 40], [-40, -400], [0, 0]]) {
    const at = keepIn(x, z);
    assert.ok(Math.abs(at.x) <= HALF_STREET);
    assert.ok(at.z >= ROAD_END);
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
