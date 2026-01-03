import { existsSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit", shell: false });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const hasMigrations =
  existsSync("prisma/migrations") &&
  readdirSync("prisma/migrations", { withFileTypes: true }).some((d) => d.isDirectory());

// If you have migrations committed, use migrate deploy (safe for prod).
// Otherwise fall back to db push (schema sync) for this sample.
if (hasMigrations) {
  run("pnpm", ["prisma", "migrate", "deploy"]);
} else {
  run("pnpm", ["prisma", "db", "push"]);
}
