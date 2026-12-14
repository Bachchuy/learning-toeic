import { afterEach, describe, expect, it, vi } from "vitest";
import { createSubmissionIdentity } from "./submission-identity";

describe("exam identity lifecycle", () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it("reuses a pending nonce in this tab, then rotates after acknowledgement or retake", () => {
    const items = new Map<string, string>();
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
      removeItem: (key: string) => items.delete(key),
    });
    const first = createSubmissionIdentity("a", "reading");
    const token = first.get();
    expect([...items.values()]).toEqual([token]);
    expect(token).toMatch(/^[0-9a-f]{32}$/);
    const reload = createSubmissionIdentity("a", "reading");
    expect(reload.get()).toBe(token);
    expect(createSubmissionIdentity("b", "reading").get()).not.toBe(token);
    expect(createSubmissionIdentity("a", "listening").get()).not.toBe(token);
    reload.clear();
    const retake = reload.get();
    expect(retake).not.toBe(token);
    first.clear(); // A late delivery from the old request cannot clear the new one.
    expect(createSubmissionIdentity("a", "reading").get()).toBe(retake);
  });

  it("retains a retry key in memory when the browser denies storage", () => {
    vi.stubGlobal("sessionStorage", { getItem() { throw Error("blocked"); } });
    const identity = createSubmissionIdentity("a", "listening");
    const token = identity.get();
    expect(identity.get()).toBe(token);
    identity.clear();
    expect(identity.get()).not.toBe(token);
  });
});
