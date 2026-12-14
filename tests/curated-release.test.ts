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
  it("build guard rejects direct imports, copied files and inline payload markers", () => {
    const dir = mkdtempSync(join(tmpdir(), "curated-test-"));
    try {
      for (const sub of [
        "src/data/curated-decks",
        "public",
        ".next/static",
        ".next/server",
      ])
        mkdirSync(join(dir, sub), { recursive: true });
      const sample =
        "Synthetic example for this isolated check with no real deck records.";
      writeFileSync(
        join(dir, "src/data/curated-decks/fixture.json"),
        JSON.stringify([{ example: sample }])
      );
      const check = () =>
        spawnSync(
          process.execPath,
          [resolve("scripts/check-curated-release.mjs"), "--built"],
          { cwd: dir, encoding: "utf8" }
        ).status;
      expect(check()).toBe(0);
      for (const [file, content] of [
        [
          "src/runtime.ts",
          'import data from "./data/curated-decks/fixture.json";',
        ],
        ["public/fixture.json", "[]"],
        [".next/server/page.js", JSON.stringify(sample)],
        [".next/static/chunk.js", JSON.stringify(sample)],
      ]) {
        const dest = join(dir, file);
        writeFileSync(dest, content);
        expect(check()).toBe(1);
        rmSync(dest);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 15000);
});
