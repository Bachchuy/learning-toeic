import { describe, expect, it, vi } from "vitest";
import { finishSessionAction } from "./actions";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc }) }));
vi.mock("@/shared/auth", () => ({ getOptionalUser: vi.fn() }));

describe("Part 5 requires a server acknowledgement before leaving", () => {
  it("treats both an RPC error and an empty reply as retryable", async () => {
    rpc.mockResolvedValueOnce({ error: { message: "unavailable" } })
      .mockResolvedValueOnce({ data: null, error: null });
    expect((await finishSessionAction("session")).success).toBe(false);
    expect((await finishSessionAction("session")).success).toBe(false);
    expect(rpc).toHaveBeenCalledWith("finish_session", { p_session_id: "session" });
  });
  it.each([false, true])("accepts completed_at including a duplicate acknowledgement: %s", async (already) => {
    rpc.mockResolvedValueOnce({ data: { already_completed: already, completed_at: "2026-12-14T00:01:00Z" } });
    expect((await finishSessionAction("session")).success).toBe(true);
  });
});
