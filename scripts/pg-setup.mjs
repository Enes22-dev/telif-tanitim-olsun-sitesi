// One-time local database setup: init cluster, start it, create databases.
// No Docker, no Windows service, no admin rights.
//   npm run db:setup   (then: npm run db:deploy && npm run db:seed)
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const PORT = process.env.PGPORT ?? "5432";

const binCandidates = [
  process.env.PG_BIN,
  "C:/Program Files/PostgreSQL/17/bin",
  "C:/Program Files/PostgreSQL/18/bin",
  "C:/Program Files/PostgreSQL/16/bin",
  "/usr/lib/postgresql/17/bin",
  "/opt/homebrew/opt/postgresql@17/bin",
].filter(Boolean);

const exe = process.platform === "win32" ? "pg_ctl.exe" : "pg_ctl";
const binDir = binCandidates.find((d) => existsSync(path.join(d, exe)));
if (!binDir) {
  console.error(
    `PostgreSQL binaries not found. Install PostgreSQL 16–18, or set PG_BIN.\nTried:\n  ${binCandidates.join("\n  ")}`,
  );
  process.exit(1);
}

const bin = (name) => path.join(binDir, name);
const dataDir = path.resolve(".pgdata/cluster");
const logFile = path.resolve(".pgdata/postgres.log");

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { stdio: "inherit", ...opts });
  return res.status ?? 0;
}

// 1. initdb (only if the cluster does not exist yet)
if (!existsSync(dataDir)) {
  console.log("→ Initializing cluster in .pgdata/cluster");
  const code = run(bin("initdb"), [
    "-D",
    dataDir,
    "-U",
    "postgres",
    "--auth=trust",
    "--encoding=UTF8",
    "--locale=C",
  ]);
  if (code !== 0) process.exit(code);
} else {
  console.log("→ Cluster already exists, skipping initdb");
}

// 2. start (idempotent — pg_ctl exits non-zero if already running, that's fine)
console.log("→ Starting PostgreSQL");
run(bin("pg_ctl"), [
  "-D",
  dataDir,
  "-l",
  logFile,
  "-o",
  `-p ${PORT}`,
  "-w",
  "-t",
  "30",
  "start",
]);

// 3. create databases
const env = { ...process.env, PGHOST: "localhost", PGPORT: PORT, PGUSER: "postgres" };
for (const db of ["telif-tanitim", "telif-tanitim_shadow"]) {
  const code = run(bin("createdb"), [db], { env, stdio: "pipe" });
  console.log(code === 0 ? `→ Created database "${db}"` : `→ Database "${db}" already exists`);
}

console.log("\n✔ Database ready. Next:\n  npm run db:deploy && npm run db:seed\n");
