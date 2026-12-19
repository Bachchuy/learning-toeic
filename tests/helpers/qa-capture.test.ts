import { afterEach, describe, expect, it, vi } from "vitest";
import { captureQaEnabled } from "./qa-capture";

describe("QA screenshot opt-in", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is disabled by default and unless explicitly enabled", () => {
    vi.stubEnv("CAPTURE_QA_SCREENSHOTS", "");
    expect(captureQaEnabled()).toBe(false);

    vi.stubEnv("CAPTURE_QA_SCREENSHOTS", "true");
    expect(captureQaEnabled()).toBe(false);

    vi.stubEnv("CAPTURE_QA_SCREENSHOTS", "1");
    expect(captureQaEnabled()).toBe(true);
  });
});
