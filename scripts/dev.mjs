// Runs the AI service, the API, the portal and the website together. Ctrl+C stops all of them.
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

// The API needs its tables, so a new migration never has to be run by hand.
const migrated = spawnSync("npm", ["run", "--silent", "api:migrate"], { cwd: root, stdio: "inherit" });
if (migrated.status !== 0) {
  console.error("\nCould not migrate the database. Is PostgreSQL running, and does shieldbot_dev exist?");
  process.exit(1);
}

// An activated virtual environment from elsewhere only makes uv print a warning.
const { VIRTUAL_ENV: _unused, ...env } = process.env;

const children = ["ai", "api", "portal", "web"].map((name) => {
  // detached gives each one its own process group, so stopping it also stops what it started.
  const child = spawn("npm", ["run", "--silent", `dev:${name}`], { cwd: root, detached: true, env });
  for (const stream of [child.stdout, child.stderr]) {
    let rest = "";
    stream.setEncoding("utf8").on("data", (chunk) => {
      const lines = (rest + chunk).split("\n");
      rest = lines.pop();
      for (const line of lines) console.log(`${name.padEnd(6)} | ${line}`);
    });
  }
  child.on("exit", (code) => {
    if (!stopping) console.error(`\n${name} stopped (exit ${code}), so the others are stopping too.`);
    stop(1);
  });
  return child;
});

let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      // Already gone.
    }
  }
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
