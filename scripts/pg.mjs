// Start/stop the local, user-owned PostgreSQL cluster in ./.pgdata
// No Docker, no Windows service, no admin rights.
//   node scripts/pg.mjs start | stop | status
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const action = process.argv[2] ?? "status";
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
    `pg_ctl not found. Install PostgreSQL or set PG_BIN to its bin directory.\nTried:\n  ${binCandidates.join("\n  ")}`,
  );
  process.exit(1);
}

const pgCtl = path.join(binDir, "pg_ctl");
const dataDir = path.resolve(".pgdata/cluster");
const logFile = path.resolve(".pgdata/postgres.log");

if (!existsSync(dataDir)) {
  console.error(
    `No cluster at ${dataDir}. Create it once with:\n  "${path.join(binDir, "initdb")}" -D .pgdata/cluster -U postgres --auth=trust --encoding=UTF8 --locale=C`,
  );
  process.exit(1);
}

const argsByAction = {
  start: ["-D", dataDir, "-l", logFile, "-o", `-p ${PORT}`, "-w", "-t", "30", "start"],
  stop: ["-D", dataDir, "-m", "fast", "stop"],
  status: ["-D", dataDir, "status"],
  restart: ["-D", dataDir, "-l", logFile, "-o", `-p ${PORT}`, "-w", "-t", "30", "restart"],
};

const args = argsByAction[action];
if (!args) {
  console.error(`Unknown action "${action}". Use: start | stop | status | restart`);
  process.exit(1);
}

const res = spawnSync(pgCtl, args, { stdio: "inherit" });
process.exit(res.status ?? 0);
