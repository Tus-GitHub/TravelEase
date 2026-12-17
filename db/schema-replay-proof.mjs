// Schema-only replay proof for pending migrations, WITHOUT copying production data.
//   1. Reads (read-only) the production and development schemas.
//   2. Replays the migrations that production has applied into an empty local Postgres (REPLAY_PG_URL) and
//      requires the result to equal production — proving the local replay is faithful.
//   3. Applies the pending migrations and requires the result to equal development exactly.
//   4. Writes db/cms-release-replay.json (cleanupComplete:false). Run with --finalize after the throwaway
//      database has been destroyed to flip cleanupComplete to true.
// Never writes to production or development. Usage (see DEPLOY.md):
//   node --experimental-strip-types --env-file=.env.local db/schema-replay-proof.mjs [--finalize]
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import snapshots from "./schema-snapshot.js";
import checks from "./check-dev.js";
import proofTools from "./release-replay-proof.js";
import { runtimeDatabaseConfig } from "../src/lib/server/db-config.ts";

assert(!process.env.VERCEL, "Development-only command");
const here = path.dirname(fileURLToPath(import.meta.url));
const proofPath = path.join(here, "cms-release-replay.json");

if (process.argv.includes("--finalize")) {
  const proof = JSON.parse(fs.readFileSync(proofPath, "utf8"));
  assert(proof.verified === true && proof.cleanupComplete === false, "Nothing to finalize");
  proof.cleanupComplete = true; proof.cleanupVerifiedAt = new Date().toISOString();
  fs.writeFileSync(proofPath, JSON.stringify(proof, null, 2) + "\n");
  console.log("Proof finalized: cleanupComplete = true");
  process.exit(0);
}

const replayUrl = process.env.REPLAY_PG_URL;
assert(replayUrl && /^postgres(ql)?:\/\/[^@]*@(127\.0\.0\.1|localhost)[:/]/.test(replayUrl), "REPLAY_PG_URL must be a local throwaway Postgres");
const dir = path.join(here, "pg-migrations");
const files = fs.readdirSync(dir).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
const hashes = checks.migrationHashes();

async function observe(url) {
  const db = new pg.Client(runtimeDatabaseConfig(url)); await db.connect();
  try { await db.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY"); const s = await snapshots.schemaSnapshot(db); await db.query("ROLLBACK"); return s; }
  finally { await db.end(); }
}
const [development, production] = await Promise.all([observe(process.env.DATABASE_URL), observe(process.env.DATABASE_URL_PRODUCTION)]);
const pending = development.migrations.filter((m) => !production.migrations.includes(m));
assert(pending.length > 0, "No pending migrations");
assert.deepEqual(production.migrations, files.filter((f) => !pending.includes(f)), "Production ledger must be exactly the non-pending local files");

const admin = new pg.Client({ connectionString: replayUrl.replace(/\/[^/]*$/, "/postgres") }); await admin.connect();
const dbName = "replay_" + Date.now();
await admin.query(`CREATE DATABASE ${dbName}`);
const db = new pg.Client({ connectionString: replayUrl.replace(/\/[^/]*$/, "/" + dbName) }); await db.connect();
async function apply(file) {
  await db.query("BEGIN");
  try {
    await db.query(fs.readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n")); // checksums are CRLF-normalised too
    await db.query("CREATE TABLE IF NOT EXISTS schema_migrations (migration_id VARCHAR(255) PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())");
    await db.query("INSERT INTO schema_migrations (migration_id) VALUES ($1)", [file]); await db.query("COMMIT");
  } catch (e) { await db.query("ROLLBACK"); throw new Error(`${file}: ${e.message}`); }
}
async function snap() { await db.query("BEGIN READ ONLY"); const s = await snapshots.schemaSnapshot(db); await db.query("ROLLBACK"); return s; }
let replayed;
try {
  for (const f of files.filter((f) => !pending.includes(f))) await apply(f);
  const base = await snap();
  const baseDiff = snapshots.compareSnapshots(production, base, { includeGrants: false });
  assert.deepEqual(baseDiff, [], "Local replay of production's applied migrations does not equal production; proof is not trustworthy");
  for (const f of pending) await apply(f);
  replayed = await snap();
  const diff = snapshots.compareSnapshots(development, replayed, { includeGrants: false });
  assert.deepEqual(diff, [], "Production schema + pending migrations must exactly equal development");
} finally {
  await db.end(); await admin.query(`DROP DATABASE IF EXISTS ${dbName} WITH (FORCE)`); await admin.end();
}
const report = {
  format: 1, kind: "schema-only-migration-replay", verified: true, cleanupComplete: false, verifiedAt: new Date().toISOString(),
  productionEndpoint: proofTools.endpointDigest(process.env.DATABASE_URL_PRODUCTION), developmentEndpoint: proofTools.endpointDigest(process.env.DATABASE_URL),
  productionSchema: proofTools.schemaDigest(production), developmentSchema: proofTools.schemaDigest(development), replayedSchema: proofTools.schemaDigest(replayed),
  pending, migrationHashes: hashes,
  note: "Production's applied migrations were replayed into an empty local PostgreSQL (equal to production), then the pending migrations were applied (equal to development). No production data was copied; no Neon branch was created.",
};
fs.writeFileSync(proofPath, JSON.stringify(report, null, 2) + "\n");
console.log("PASS: replay equals production, replay + pending equals development. Pending:", pending.join(", "));
