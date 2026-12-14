import { createHash } from "node:crypto";
import held from "../scripts/curated-hold.json";
import { hasHeldMarker } from "../scripts/curated-fingerprint.mjs";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseSeedArgs, localSeedUrl } from "../scripts/curated-seed-plan";

const userId = "00000000-0000-4000-8000-000000000001";
const target = [
  "--target=local",
  "--deck=essential-600",
  "--user-id=" + userId,
];

describe("offline curated deck checks", () => {
  it("requires an explicit local target and account; no implicit write, no ambiguity", () => {
    expect(parseSeedArgs(target)).toEqual({
      deckId: "essential-600",
      userId,
      apply: false,
    });
    expect(parseSeedArgs([...target, "--dry-run"])?.apply).toBe(false);
    expect(parseSeedArgs([...target, "--apply"])?.apply).toBe(true);
    for (const args of [
      [],
      target.slice(1),
      target.slice(0, 2),
      [...target, "--target=local"],
      [...target, "--apply", "--dry-run"],
      [...target, "--email=unused"],
    ])
      expect(parseSeedArgs(args)).toBeNull();
    expect(localSeedUrl("http://127.0.0.1:54321/")).toBe(
      "http://127.0.0.1:54321"
    );
    for (const raw of [
      undefined,
      "https://example.invalid",
      "http://localhost.invalid:1234",
      "http://127.0.0.1:1234/path",
      "http://localhost:65536",
    ])
      expect(localSeedUrl(raw)).toBeNull();
  });
  it("held CLI exits nonzero before reading credentials; no identifying details in logs", () => {
    const res = spawnSync(
      process.execPath,
      [
        "--import",
        "tsx",
        "scripts/seed-curated-decks.ts",
        ...target,
        "--apply",
      ],
      {
        env: { NODE_ENV: "test", PATH: process.env.PATH },
        encoding: "utf8",
        timeout: 10000,
      }
    );
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("không nằm trong danh mục đã duyệt");
    expect(res.stderr + res.stdout).not.toContain(userId);
  }, 15000);
  it("recognizes an inlined canary without exposing the held example", () => {
    const sample = Buffer.from("Synthetic source example for offline verifier tests only.");
    const part = sample.subarray(0, 32);
    const sha = createHash("sha256").update(part).digest("hex");
    const fp = part.reduce((acc, byte) => (Math.imul(acc, 31) + byte) >>> 0, 0);
    const markers = new Map([[fp, new Set([sha])]]);
    const joined = Buffer.concat([Buffer.from("prefix:"), sample, Buffer.from(":suffix")]);
    expect(hasHeldMarker(joined, markers)).toBe(true);
    expect(hasHeldMarker(part, markers)).toBe(true);
    expect(hasHeldMarker(part.subarray(0, 31), markers)).toBe(false);
    expect(hasHeldMarker(joined, new Map([[fp, new Set(["other"])]]))).toBe(false);
  });

  it("builds without originals but rejects held files across source and output", () => {
    const dir = mkdtempSync(join(tmpdir(), "curated-test-"));
    try {
      for (const sub of [
        "src/data/curated-decks", "tests", "public", "docs",
        ".next/static", ".next/server", ".next/standalone",
      ]) mkdirSync(join(dir, sub), { recursive: true });

      const check = () =>
        spawnSync(
          process.execPath,
          [resolve("scripts/check-curated-release.mjs"), "--built"],
          { cwd: dir, encoding: "utf8" }
        );
      expect(check().status).toBe(0);
      const filename = held[0].filename;
      const cases = [
        ...held.map(({filename}) => ["src/data/curated-decks/" + filename, "[]"]),
        ["src/data/curated-decks/renamed.json", "[]"],
        ["src/runtime.ts", 'import deck from "./' + filename + '";'],
        ["tests/fixture.ts", "readFileSync('" + filename + "')"],
        ["public/" + filename, "[]"],
        ["docs/" + filename, "[]"],
        [".next/server/page.js", JSON.stringify(filename)],
        [".next/static/chunk.js", JSON.stringify(filename)],
        [".next/standalone/" + filename, "[]"],
      ];
      for (const [file, content] of cases) {
        const dest = join(dir, file);
        writeFileSync(dest, content);
        const result = check();
        expect(result.status, file).toBe(1);
        expect(result.stderr).toMatch(/(deck file|deck payload or reference)/);
        rmSync(dest);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 15000);
});
