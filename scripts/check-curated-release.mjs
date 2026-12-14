/**
 * Build guard for offline curated snapshots. No credentials, network or writes.
 * Names catch direct imports and tracing; content markers catch inlined JSON.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const review = "src/data/curated-decks";
const held = readdirSync(review).filter((name) => name.endsWith(".json"));
if (!held.length) throw new Error("Missing offline review inventory");
const markers = held.flatMap((name) => {
  const rows = JSON.parse(readFileSync(join(review, name), "utf8"));
  const texts = rows
    .map((row) => row.example)
    .filter((s) => typeof s === "string" && s.length > 55);
  if (!texts.length) throw new Error("No release marker for " + name);
  return [texts[0], texts[Math.floor(texts.length / 2)], texts.at(-1)];
});
function checkTree(root, source = false) {
  if (!existsSync(root)) throw new Error("Missing release directory: " + root);
  for (const item of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, item.name);
    if (item.isDirectory()) {
      checkTree(path, source);
      continue;
    }
    if (
      source &&
      (!/\.[cm]?[jt]sx?$/.test(path) || /\.(test|spec)\.[jt]sx?$/.test(path))
    )
      continue;
    if (!source && held.includes(item.name))
      throw new Error("Held deck file in " + path);
    if (!source && !/\.(js|mjs|cjs|json|map|txt|html|rsc|csv)$/i.test(path))
      continue;
    const text = readFileSync(path, "utf8");
    if (
      held.some((name) => text.includes(name)) ||
      markers.some((marker) => text.includes(marker))
    ) {
      throw new Error("Offline deck data or reference in " + path);
    }
  }
}
checkTree("src", true);
checkTree("public");
if (process.argv.includes("--built")) {
  checkTree(".next/static");
  checkTree(".next/server");
  if (existsSync(".next/standalone")) checkTree(".next/standalone");
}
console.log(
  "Curated deck release check passed (" + held.length + " offline snapshots)."
);
