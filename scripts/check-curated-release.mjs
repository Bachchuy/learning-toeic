/**
 * Pre/post build guard. No Git history, original deck files, network or credentials.
 * The release inventory is pinned so dropping one HOLD cannot weaken the check.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { hasHeldMarker } from "./curated-fingerprint.mjs";
import { fileURLToPath } from "node:url";

const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const inventoryPath = fileURLToPath(new URL("./curated-hold.json", import.meta.url));
const inventory = JSON.parse(readFileSync(inventoryPath, "utf8"));
if (hash(JSON.stringify(inventory)) !== "b3bd1b4cfa5c7375e483ad55e0a0757c90ee56ced5e3a5a5151fcd2082fcd5e0")
  throw new Error("Unexpected curated HOLD inventory; review all entries before repinning");

function inspect(root, built) {
  const names = inventory.map((row) => row.filename);
  const digests = new Set(inventory.map((row) => row.sha256));
  const markers = new Map();
  for (const { samples } of inventory) {
    for (const { fingerprint, sha256 } of samples) {
      if (!markers.has(fingerprint)) markers.set(fingerprint, new Set());
      markers.get(fingerprint).add(sha256);
    }
  }

  const register = join(root, "docs", "CONTENT_RIGHTS_REGISTER.md");
  const catalog = join(root, "src", "data", "curated-decks");
  const excluded = new Set([".git", ".next", "node_modules", ".turbo", "coverage",
    "playwright-report", "test-results", "blob-report"]);
  function scan(dir) {
    if (!lstatSync(dir).isDirectory()) throw new Error("Expected directory: " + dir);
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, item.name);
      if (dir === root && (excluded.has(item.name) || /^\.env(?:\.|$)/.test(item.name)))
        continue;
      if (item.isDirectory()) {
        scan(path);
        continue;
      }
      if (!item.isFile()) throw new Error("Unexpected link or special file: " + path);
      if (path === inventoryPath) continue;
      if (names.includes(item.name.toLowerCase()) ||
          (dir === catalog && item.name.toLowerCase().endsWith(".json")))
        throw new Error("Withheld or unreviewed deck file: " + path);
      const bytes = readFileSync(path);
      if (
        digests.has(hash(bytes)) ||
        (path !== register && names.some((name) => bytes.includes(name))) ||
        hasHeldMarker(bytes, markers)
      ) throw new Error("Held deck payload or reference: " + path);
    }
  }
  for (const directory of [catalog, join(root, "public")]) {
    if (!lstatSync(directory).isDirectory())
      throw new Error("Expected release directory: " + directory);
  }
  scan(root);
  if (built) {
    scan(join(root, ".next", "static"));
    scan(join(root, ".next", "server"));
    const standalone = join(root, ".next", "standalone");
    if (lstatSync(standalone, { throwIfNoEntry: false })) scan(standalone);
  }
}

inspect(process.cwd(), process.argv.includes("--built"));
console.log("Curated release guard passed (" + inventory.length + " HOLD entries, originals not required).");
