import { describe, expect, it } from "vitest";
import { readBoundedAudio } from "@/lib/audio-upstream";

describe("audio upstream boundary", () => {
  it("accepts bounded audio", async () => {
    const body = new Uint8Array([1, 2, 3]);
    expect(new Uint8Array((await readBoundedAudio(new Response(body, { headers: { "content-type": "audio/mpeg" } }), 3))!)).toEqual(body);
  });
  it("rejects non-audio, unsuccessful and empty responses", async () => {
    expect(await readBoundedAudio(new Response("<html/>", { headers: { "content-type": "text/html" } }))).toBeNull();
    expect(await readBoundedAudio(new Response("error", { status: 503, headers: { "content-type": "audio/mpeg" } }))).toBeNull();
    expect(await readBoundedAudio(new Response(null, { headers: { "content-type": "audio/mpeg" } }))).toBeNull();
  });
  it("rejects declared oversize before buffering", async () => {
    expect(await readBoundedAudio(new Response("a", { headers: { "content-type": "audio/mpeg", "content-length": "99" } }), 3)).toBeNull();
  });
  it("rejects oversized streaming data even without length", async () => {
    const body = new ReadableStream<Uint8Array>({ start(controller) { controller.enqueue(new Uint8Array(2)); controller.enqueue(new Uint8Array(2)); controller.close(); } });
    expect(await readBoundedAudio(new Response(body, { headers: { "content-type": "audio/mpeg" } }), 3)).toBeNull();
  });
});
