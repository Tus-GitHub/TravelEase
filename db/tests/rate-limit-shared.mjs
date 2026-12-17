// Exercises the shared limiter against the Neon DEVELOPMENT database: node --experimental-strip-types --import ./db/tests/_register.mjs --env-file=.env.local db/tests/rate-limit-shared.mjs
import { checkRateLimit } from "../../src/lib/server/rate-limit.ts";
import { getPool } from "../../src/lib/server/db.ts";
import assert from "node:assert/strict";
const key = `test:${Date.now()}:${Math.random()}`;
const results = [];
for (let i = 0; i < 6; i++) results.push((await checkRateLimit(key, 5, 86_400_000)).ok);
assert.deepEqual(results, [true, true, true, true, true, false], "6th call within the window is blocked");
const blocked = await checkRateLimit(key, 5, 86_400_000);
assert.equal(blocked.ok, false); assert.ok(blocked.retryAfterSec >= 1 && blocked.retryAfterSec <= 86_400); assert.equal(blocked.response.status, 429);
const other = await checkRateLimit(key + ":other", 5, 86_400_000); assert.equal(other.ok, true, "separate keys are independent");
const burst = await Promise.all(Array.from({ length: 20 }, () => checkRateLimit(key + ":burst", 5, 86_400_000)));
assert.equal(burst.filter((r) => r.ok).length, 5, "concurrent calls are counted atomically");
const rows = await getPool().query("SELECT bucket_key FROM rate_limit_counters WHERE bucket_key LIKE $1 OR bucket_key = $2", ["%test:%", "x"]);
assert.ok(rows.rows.every((r) => /^[0-9a-f]{64}$/.test(r.bucket_key)), "only hashes are stored");
await getPool().query("DELETE FROM rate_limit_counters WHERE window_start >= now() - interval '2 minutes'");
await getPool().end();
console.log("rate-limit-shared: ok");
