// Builds a static export (no API routes) into ./out for previewing the site anywhere.
import { execSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";

const api = "app/api";
const stash = ".api-stash";
if (existsSync(api)) renameSync(api, stash);
try {
  execSync("next build", { stdio: "inherit", env: { ...process.env, STATIC_PREVIEW: "1" } });
} finally {
  if (existsSync(stash)) renameSync(stash, api);
}
