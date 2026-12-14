import { createHash } from "node:crypto";

// Scan fixed 32-byte excerpts without embedding any source text. A cheap rolling
// fingerprint selects candidates; only SHA-256 confirms matches. Not a license check.
const width = 32;
const base = 31;
let power = 1;
for (let i = 1; i < width; i++) power = Math.imul(power, base);

export function hasHeldMarker(bytes, markers) {
  let rolling = 0;
  for (let i = 0; i < bytes.length; i++) {
    if (i >= width) rolling -= Math.imul(bytes[i - width], power);
    rolling = (Math.imul(rolling, base) + bytes[i]) >>> 0;
    if (i < width - 1 || !markers.has(rolling)) continue;
    const digest = createHash("sha256").update(bytes.subarray(i + 1 - width, i + 1)).digest("hex");
    if (markers.get(rolling).has(digest)) return true;
  }
  return false;
}
