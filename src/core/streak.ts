export interface LearningStreak {
  streakDays: number;
  hasStudiedToday: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function vietnamDate(date: Date): string {
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
}

/** OQ-6: practice attempts and FSRS reviews both count, once per Vietnam calendar day. */
export function calculateLearningStreak(
  attempts: readonly string[],
  reviews: readonly string[],
  now: Date = new Date()
): LearningStreak {
  const activeDates = new Set<string>();
  for (const timestamp of [...attempts, ...reviews]) {
    const date = new Date(timestamp);
    if (Number.isFinite(date.getTime()) && date.getTime() <= now.getTime()) {
      activeDates.add(vietnamDate(date));
    }
  }

  const hasStudiedToday = activeDates.has(vietnamDate(now));
  let checkTime = now.getTime() - (hasStudiedToday ? 0 : DAY_MS);
  let streakDays = 0;
  while (activeDates.has(vietnamDate(new Date(checkTime)))) {
    streakDays++;
    checkTime -= DAY_MS;
  }

  return { streakDays, hasStudiedToday };
}
