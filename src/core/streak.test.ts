import { describe, expect, it } from "vitest";
import { calculateLearningStreak } from "./streak";

describe("Learning streak (OQ-6)", () => {
  const now = new Date("2026-12-10T14:00:00Z");
  const today = "2026-12-10T09:00:00Z";
  const yesterday = "2026-12-09T09:00:00Z";
  const twoDaysAgo = "2026-12-08T09:00:00Z";

  it("counts FSRS-only activity today", () => {
    expect(calculateLearningStreak([], [today], now)).toEqual({
      streakDays: 1, hasStudiedToday: true,
    });
  });

  it("counts practice-only activity today", () => {
    expect(calculateLearningStreak([today], [], now)).toEqual({
      streakDays: 1, hasStudiedToday: true,
    });
  });

  it("combines both sources without counting the same day twice", () => {
    expect(calculateLearningStreak([today, twoDaysAgo], [today, yesterday], now)).toEqual({
      streakDays: 3, hasStudiedToday: true,
    });
  });

  it("preserves yesterday's streak until the end of today", () => {
    expect(calculateLearningStreak([twoDaysAgo], [yesterday], now)).toEqual({
      streakDays: 2, hasStudiedToday: false,
    });
  });

  it("breaks a streak after an inactive day", () => {
    expect(calculateLearningStreak([twoDaysAgo], [], now)).toEqual({
      streakDays: 0, hasStudiedToday: false,
    });
  });

  it("returns zero for no activity", () => {
    expect(calculateLearningStreak([], [], now)).toEqual({
      streakDays: 0, hasStudiedToday: false,
    });
  });

  it("uses Vietnam midnight rather than UTC midnight", () => {
    const midnight = new Date("2026-12-10T17:00:00Z");
    expect(calculateLearningStreak(["2026-12-10T16:59:59Z"], ["2026-12-10T17:00:00Z"], midnight)).toEqual({
      streakDays: 2, hasStudiedToday: true,
    });
  });

  it("ignores invalid and future timestamps", () => {
    expect(calculateLearningStreak(["invalid", "2026-12-10T15:00:00Z"], [], now)).toEqual({
      streakDays: 0, hasStudiedToday: false,
    });
  });
});
