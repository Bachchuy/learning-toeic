import { describe, it, expect, vi, afterEach } from "vitest";
import {
  applyExerciseResultToStore,
  clearExerciseResultFromStore,
  parseLearnProgressStore,
  resetTopicProgressInStore,
  setTopicRecallModeInStore,
  type LearnProgressStore,
} from "./learn-progress-storage";

import {
  LEARN_PROGRESS_STORAGE_KEY, LEARN_PROGRESS_WRITE_LOCK, importLegacyProgress, keepRecovery,
  inspectScopedProgress,
  learnProgressStorageKey,
  readRecovery,
  replaceScopedProgress,
  updateScopedProgress,
} from "./learn-progress-writes";

describe("learn-progress-storage pure helpers", () => {
  it("trả về object rỗng khi chuỗi JSON rỗng hoặc hỏng", () => {
    expect(parseLearnProgressStore("")).toEqual({});
    expect(parseLearnProgressStore("{}")).toEqual({});
    expect(parseLearnProgressStore("not-json")).toEqual({});
    expect(parseLearnProgressStore("[]")).toEqual({});
  });

  it("lọc bỏ dữ liệu attempt không hợp lệ và giữ lại bản ghi hợp lệ", () => {
    const raw = JSON.stringify({
      tenses: {
        recallMode: true,
        solved: {
          "tenses-ex-1": { isCorrect: true, selectedIndex: 1 },
          "tenses-ex-x1": { isCorrect: true, typedAnswer: "is attending" },
          corrupt: { isCorrect: "yes", selectedIndex: 99 },
          negative: { isCorrect: false, selectedIndex: -1 },
          emptyTyped: { isCorrect: true, typedAnswer: "   " },
        },
      },
      invalidTag: "broken",
    });

    expect(parseLearnProgressStore(raw)).toEqual({
      tenses: {
        recallMode: true,
        solved: {
          "tenses-ex-1": { isCorrect: true, selectedIndex: 1 },
          "tenses-ex-x1": { isCorrect: true, typedAnswer: "is attending" },
        },
      },
    });
  });

  it("cập nhật, xóa từng câu, bật Ẩn dịch và đặt lại tiến độ chủ điểm chính xác", () => {
    let store: LearnProgressStore = {};
    store = applyExerciseResultToStore(store, "tenses", "tenses-ex-1", {
      isCorrect: true,
      selectedIndex: 1,
    });
    store = applyExerciseResultToStore(store, "tenses", "tenses-ex-2", {
      isCorrect: false,
      typedAnswer: "attend",
    });
    store = setTopicRecallModeInStore(store, "tenses", true);

    expect(store).toEqual({
      tenses: {
        recallMode: true,
        solved: {
          "tenses-ex-1": { isCorrect: true, selectedIndex: 1 },
          "tenses-ex-2": { isCorrect: false, typedAnswer: "attend" },
        },
      },
    });

    store = clearExerciseResultFromStore(store, "tenses", "tenses-ex-2");
    expect(store.tenses.solved).toEqual({
      "tenses-ex-1": { isCorrect: true, selectedIndex: 1 },
    });

    store = resetTopicProgressInStore(store, "tenses");
    expect(store.tenses).toEqual({
      recallMode: true,
      solved: {},
    });
  });
});

describe("manual sync guards with fake localStorage", () => {
  const scope = learnProgressStorageKey("a");
  const prior = { tenses: { solved: { t1: { isCorrect: true, selectedIndex: 1 } }, recallMode: true } };
  const saved = { tenses: { solved: { t2: { isCorrect: false, selectedIndex: 0 } }, recallMode: false } };

  function fakeStorage(raw: string | null = null) {
    const map = new Map<string, string>();
    if (raw !== null) map.set(scope, raw);
    const storage = {
      getItem: vi.fn((key: string) => map.get(key) ?? null),
      removeItem: vi.fn((key: string) => { map.delete(key); }),
      setItem: vi.fn((key: string, data: string) => { map.set(key, data); }),
    };
    const request = vi.fn(async (_name: string, _options: LockOptions, work: () => void) => {
      work();
    });
    const dispatchEvent = vi.fn();
    vi.stubGlobal("window", { localStorage: storage, dispatchEvent, navigator: { locks: { request } } });
    return { storage, map, request, dispatchEvent };
  }
  afterEach(() => { vi.unstubAllGlobals(); });

  it("an unused device can restore without enabling a blank upload", async () => {
    const { map } = fakeStorage();
    expect(inspectScopedProgress(scope)).toEqual({ ok: true, raw: null, snapshot: {} });
    expect((await replaceScopedProgress(scope, null, saved)).ok).toBe(true);
    expect(map.get(scope)).toBe(JSON.stringify(saved));
  });

  it("never treats denied reads as a missing key, even for normal lesson writes", async () => {
    const { storage, map } = fakeStorage(JSON.stringify(prior));
    storage.getItem.mockImplementation(() => { throw new Error("blocked"); });
    expect(inspectScopedProgress(scope)).toEqual({ ok: false, reason: "unavailable" });
    expect((await replaceScopedProgress(scope, null, saved)).ok).toBe(false);
    expect((await updateScopedProgress(scope, () => saved)).ok).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(map.get(scope)).toBe(JSON.stringify(prior));
  });

  it.each(["", "{", "[]", "null", '{"tenses":{"solved":{"bad":{"isCorrect":false}}}}',
    '{"tenses":{"solved":{},"recallMode":false,"position":{"part":-1,"step":"old"}}}'])
  ("does not rewrite a corrupt or partially discarded local snapshot: %s", async raw => {
    const { map, storage } = fakeStorage(raw);
    expect(inspectScopedProgress(scope)).toEqual({ ok: false, reason: "invalid" });
    expect((await updateScopedProgress(scope, () => saved)).ok).toBe(false);
    expect((await replaceScopedProgress(scope, raw, saved)).ok).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(map.get(scope)).toBe(raw);
  });

  it("accepts older progress without recallMode and preserves previous answers", async () => {
    fakeStorage(JSON.stringify({ tenses: { solved: prior.tenses.solved } }));
    expect((await updateScopedProgress(scope, current =>
      applyExerciseResultToStore(current, "tenses", "t2", saved.tenses.solved.t2))).ok).toBe(true);
    expect(inspectScopedProgress(scope)).toMatchObject({ ok: true, snapshot: {
      tenses: { recallMode: false, solved: { ...prior.tenses.solved, ...saved.tenses.solved } },
    } });
  });

  it("blocks an empty cloud restore, a changed local copy and a failed checkpoint", async () => {
    const raw = JSON.stringify(prior);
    const { storage, map } = fakeStorage(raw);
    expect((await replaceScopedProgress(scope, raw, {})).ok).toBe(false);
    expect((await replaceScopedProgress(scope, null, saved)).ok).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    storage.setItem.mockImplementation(() => { throw new Error("quota"); });
    expect((await replaceScopedProgress(scope, raw, saved)).ok).toBe(false);
    expect(map.get(scope)).toBe(raw);
  });

  it("rechecks local progress even if another tab writes while backing up", async () => {
    const raw = JSON.stringify(prior);
    const { storage, map } = fakeStorage(raw);
    storage.setItem.mockImplementationOnce((key, data) => {
      map.set(key, data);
      map.set(scope, "newer");
    });
    expect((await replaceScopedProgress(scope, raw, saved)).ok).toBe(false);
    expect(map.get(scope)).toBe("newer");
  });

  it("keeps an isolated previous copy and can recover it without clearing the other version", async () => {
    const { map } = fakeStorage(JSON.stringify(prior));
    expect((await replaceScopedProgress(scope, JSON.stringify(prior), saved)).ok).toBe(true);
    expect(readRecovery(learnProgressStorageKey("b"))).toBeNull();
    const previous = readRecovery(scope);
    expect(previous?.snapshot).toEqual(prior);
    expect((await replaceScopedProgress(scope, JSON.stringify(saved), previous!.snapshot)).ok).toBe(true);
    expect(map.get(scope)).toBe(JSON.stringify(prior));
    expect(readRecovery(scope)?.snapshot).toEqual(saved);
  });

  it("fails closed without Web Locks or when denied; no mutator or unlocked write", async () => {
    const { storage, request } = fakeStorage();
    const update = vi.fn(() => saved);
    request.mockRejectedValueOnce(new Error("denied"));
    expect(await updateScopedProgress(scope, update)).toMatchObject({ ok: false, reason: "unavailable" });
    vi.stubGlobal("window", { localStorage: storage, navigator: {} });
    for (const result of await Promise.all([
      updateScopedProgress(scope, update),
      replaceScopedProgress(scope, null, saved),
      keepRecovery(scope, saved, null),
      importLegacyProgress(scope),
    ])) expect(result).toEqual({ ok: false, reason: "unavailable" });
    expect(update).not.toHaveBeenCalled();
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.removeItem).not.toHaveBeenCalled();
  });

  it("waits for the lock before reading, then applies a delta to the newest value", async () => {
    const { storage, map, request } = fakeStorage();
    let enter!: () => void;
    const gate = new Promise<void>(resolve => { enter = resolve; });
    request.mockImplementationOnce(async (_, __, work) => { await gate; work(); });
    const pending = updateScopedProgress(scope, current =>
      applyExerciseResultToStore(current, "tenses", "t2", saved.tenses.solved.t2));
    expect(storage.getItem).not.toHaveBeenCalled();
    map.set(scope, JSON.stringify(prior));
    enter();
    expect(await pending).toEqual({ ok: true });
    expect(request).toHaveBeenCalledWith(LEARN_PROGRESS_WRITE_LOCK, { mode: "exclusive" }, expect.any(Function));
    expect(inspectScopedProgress(scope)).toMatchObject({
      snapshot: { tenses: { solved: { ...prior.tenses.solved, ...saved.tenses.solved } } },
    });
  });

  it("distinguishes a rejected write from an unknown outcome and refuses stale retries", async () => {
    const raw = JSON.stringify(prior);
    const { storage, map } = fakeStorage(raw);
    const update = vi.fn(() => saved);
    storage.setItem.mockImplementationOnce(() => { throw Error("quota"); });
    const failure = await updateScopedProgress(scope, update);
    expect(failure).toEqual({ ok: false, reason: "failed", raw });
    map.set(scope, "{}");
    expect(await updateScopedProgress(scope, update, raw)).toMatchObject({ ok: false, reason: "conflict" });
    expect(update).toHaveBeenCalledTimes(1);
    expect(map.get(scope)).toBe("{}");
  });

  it("only verifies after a commit followed by an unreadable snapshot, even when verification fails", async () => {
    const { storage, map, request } = fakeStorage();
    const update = vi.fn(() => saved);
    storage.setItem.mockImplementationOnce((key, data) => {
      map.set(key, data);
      storage.getItem.mockImplementationOnce(() => { throw Error("read denied"); });
    });
    const result = await updateScopedProgress(scope, update);
    if (result.ok || result.reason !== "unconfirmed") throw Error("expected an unconfirmed write");
    request.mockRejectedValueOnce(new Error("lock not available"));
    expect(await result.verify()).toMatchObject({ ok: false, reason: "unconfirmed" });
    expect(await result.verify()).toEqual({ ok: true });
    map.set(scope, JSON.stringify(prior));
    expect(await result.verify()).toMatchObject({ ok: false, reason: "unconfirmed" });
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("does not misreport a completed operation as retryable on listener or late lock errors", async () => {
    const { storage, request, dispatchEvent } = fakeStorage();
    request.mockImplementationOnce(async (_, __, work) => { work(); throw Error("late rejection"); });
    dispatchEvent.mockImplementationOnce(() => { throw Error("event"); });
    expect(await updateScopedProgress(scope, () => saved)).toEqual({ ok: true });
    expect(storage.setItem).toHaveBeenCalledTimes(1);
  });

  it("rechecks pending activity and both snapshots inside the lock", async () => {
    const raw = JSON.stringify(prior);
    const { storage, map, request } = fakeStorage(raw);
    const canCommit = vi.fn(() => false);
    map.set(scope + ":recovery", raw);
    const blocked = await Promise.all([
      replaceScopedProgress(scope, raw, saved, undefined, canCommit),
      keepRecovery(scope, saved, raw, canCommit),
      importLegacyProgress(scope, canCommit),
      replaceScopedProgress(scope, raw, saved, JSON.stringify(saved)),
      keepRecovery(scope, saved, null),
    ]);
    for (const result of blocked) expect(result).toMatchObject({ ok: false, reason: "conflict" });
    expect(canCommit).toHaveBeenCalledTimes(3);
    expect(request.mock.calls.map(([name]) => name)).toEqual(Array(5).fill(LEARN_PROGRESS_WRITE_LOCK));
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.removeItem).not.toHaveBeenCalled();
  });

  it("does not consume the undo copy when the main write is rejected", async () => {
    const raw = JSON.stringify(prior);
    const { storage, map } = fakeStorage(raw);
    const backup = JSON.stringify(saved);
    map.set(scope + ":recovery", backup);
    storage.setItem.mockImplementation((key, value) => {
      if (key === scope) throw Error("quota");
      map.set(key, value);
    });
    expect(await replaceScopedProgress(scope, raw, saved, backup)).toMatchObject({ ok: false });
    expect(map.get(scope)).toBe(raw);
    expect(map.get(scope + ":recovery")).toBe(backup);
  });

  it("does not remove legacy progress when verification of the new copy fails", async () => {
    const { storage, map } = fakeStorage();
    map.set(LEARN_PROGRESS_STORAGE_KEY, JSON.stringify(prior));
    storage.setItem.mockImplementation((key, data) => {
      map.set(key, data);
      if (key === scope) storage.getItem.mockImplementationOnce(() => { throw Error("denied"); });
    });
    expect((await importLegacyProgress(learnProgressStorageKey(null))).ok).toBe(false);
    expect(await importLegacyProgress(scope)).toMatchObject({ ok: false, reason: "unconfirmed" });
    expect(map.get(LEARN_PROGRESS_STORAGE_KEY)).toBe(JSON.stringify(prior));
    expect(storage.removeItem).not.toHaveBeenCalled();
    expect(map.get(scope)).toBe(JSON.stringify(prior));
    const other = learnProgressStorageKey("other");
    expect(await importLegacyProgress(other)).toEqual({ ok: false, reason: "conflict" });
    expect(map.has(other)).toBe(false);
  });

  it("does not allow a second account to adopt the source after interrupted cleanup", async () => {
    const { storage, map } = fakeStorage();
    const other = learnProgressStorageKey("other");
    map.set(LEARN_PROGRESS_STORAGE_KEY, JSON.stringify(prior));
    storage.removeItem.mockImplementationOnce(() => { throw Error("cleanup denied"); });
    expect(await importLegacyProgress(scope)).toMatchObject({ ok: false, reason: "unconfirmed" });
    expect(await importLegacyProgress(other)).toEqual({ ok: false, reason: "conflict" });
    expect(map.has(other)).toBe(false);
    expect(map.get(scope)).toBe(JSON.stringify(prior));
    expect(map.get(LEARN_PROGRESS_STORAGE_KEY)).toBe(JSON.stringify(prior));
  });
});
