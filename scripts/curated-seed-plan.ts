export type SeedOptions = { userId: string; deckId: string; apply: boolean };

/** No implicit account, environment or write mode. Never echo the argument values. */
export function parseSeedArgs(args: string[]): SeedOptions | null {
  const userId = args.find((arg) => arg.startsWith("--user-id="))?.slice(10);
  const deckId = args.find((arg) => arg.startsWith("--deck="))?.slice(7);
  const apply = args.includes("--apply");
  const keys = args.map((arg) => arg.split("=")[0]);
  if (
    !userId ||
    !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(userId) ||
    !deckId ||
    !/^[a-z0-9-]+$/.test(deckId) ||
    !args.includes("--target=local") ||
    (apply && args.includes("--dry-run")) ||
    new Set(keys).size !== args.length ||
    args.some(
      (arg) =>
        ![
          "--target=local",
          "--apply",
          "--dry-run",
          "--user-id=" + userId,
          "--deck=" + deckId,
        ].includes(arg)
    )
  )
    return null;
  return { userId, deckId, apply };
}

export function localSeedUrl(raw: string | undefined): string | null {
  if (
    !raw ||
    !/^http:\/\/(127\.0\.0\.1|localhost|\[::1\]):[1-9][0-9]{0,4}\/?$/.test(raw)
  )
    return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}
