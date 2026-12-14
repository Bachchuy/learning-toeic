import { describe, it, expect, vi, afterEach } from "vitest";
import {
  applyExerciseResultToStore,
  inspectScopedProgress,
  learnProgressStorageKey,
  readRecovery,
  replaceScopedProgress,
  updateScopedProgress,
  clearExerciseResultFromStore,
  parseLearnProgressStore,
  resetTopicProgressInStore,
  setTopicRecallModeInStore,
  type LearnProgressStore,
} from "./learn-progress-storage";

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
      setItem: vi.fn((key: string, data: string) => { map.set(key, data); }),
    };
    vi.stubGlobal("window", { localStorage: storage, dispatchEvent: vi.fn() });
    return { storage, map };
  }
  afterEach(() => { vi.unstubAllGlobals(); });

  it("an unused device can restore without enabling a blank upload", () => {
    const { map } = fakeStorage();
    expect(inspectScopedProgress(scope)).toEqual({ ok: true, raw: null, snapshot: {} });
    expect(replaceScopedProgress(scope, null, saved)).toBe(true);
    expect(map.get(scope)).toBe(JSON.stringify(saved));
  });

  it("never treats denied reads as a missing key, even for normal lesson writes", () => {
    const { storage, map } = fakeStorage(JSON.stringify(prior));
    storage.getItem.mockImplementation(() => { throw new Error("blocked"); });
    expect(inspectScopedProgress(scope)).toEqual({ ok: false, reason: "unavailable" });
    expect(replaceScopedProgress(scope, null, saved)).toBe(false);
    expect(updateScopedProgress(scope, () => saved)).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(map.get(scope)).toBe(JSON.stringify(prior));
  });

  it.each(["", "{", "[]", "null", '{"tenses":{"solved":{"bad":{"isCorrect":false}}}}',
    '{"tenses":{"solved":{},"recallMode":false,"position":{"part":-1,"step":"old"}}}'])
  ("does not rewrite a corrupt or partially discarded local snapshot: %s", raw => {
    const { map, storage } = fakeStorage(raw);
    expect(inspectScopedProgress(scope)).toEqual({ ok: false, reason: "invalid" });
    expect(updateScopedProgress(scope, () => saved)).toBe(false);
    expect(replaceScopedProgress(scope, raw, saved)).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(map.get(scope)).toBe(raw);
  });

  it("accepts older progress without recallMode and preserves previous answers", () => {
    fakeStorage(JSON.stringify({ tenses: { solved: prior.tenses.solved } }));
    expect(updateScopedProgress(scope, current =>
      applyExerciseResultToStore(current, "tenses", "t2", saved.tenses.solved.t2))).toBe(true);
    expect(inspectScopedProgress(scope)).toMatchObject({ ok: true, snapshot: {
      tenses: { recallMode: false, solved: { ...prior.tenses.solved, ...saved.tenses.solved } },
    } });
  });

  it("blocks an empty cloud restore, a changed local copy and a failed checkpoint", () => {
    const raw = JSON.stringify(prior);
    const { storage, map } = fakeStorage(raw);
    expect(replaceScopedProgress(scope, raw, {})).toBe(false);
    expect(replaceScopedProgress(scope, null, saved)).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    storage.setItem.mockImplementation(() => { throw new Error("quota"); });
    expect(replaceScopedProgress(scope, raw, saved)).toBe(false);
    expect(map.get(scope)).toBe(raw);
  });

  it("rechecks local progress even if another tab writes while backing up", () => {
    const raw = JSON.stringify(prior);
    const { storage, map } = fakeStorage(raw);
    storage.setItem.mockImplementationOnce((key, data) => {
      map.set(key, data);
      map.set(scope, "newer");
    });
    expect(replaceScopedProgress(scope, raw, saved)).toBe(false);
    expect(map.get(scope)).toBe("newer");
  });

  it("keeps an isolated previous copy and can recover it without clearing the other version", () => {
    const { map } = fakeStorage(JSON.stringify(prior));
    expect(replaceScopedProgress(scope, JSON.stringify(prior), saved)).toBe(true);
    expect(readRecovery(learnProgressStorageKey("b"))).toBeNull();
    const previous = readRecovery(scope);
    expect(previous?.snapshot).toEqual(prior);
    expect(replaceScopedProgress(scope, JSON.stringify(saved), previous!.snapshot)).toBe(true);
    expect(map.get(scope)).toBe(JSON.stringify(prior));
    expect(readRecovery(scope)?.snapshot).toEqual(saved);
  });
});
