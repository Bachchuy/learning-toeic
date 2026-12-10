/** Bound untrusted upstream audio in memory. Caller supplies a fetch timeout signal. */
export const MAX_UPSTREAM_AUDIO_BYTES = 5 * 1024 * 1024;

export async function readBoundedAudio(response: Response, maxBytes = MAX_UPSTREAM_AUDIO_BYTES): Promise<ArrayBuffer | null> {
  const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const length = Number(response.headers.get("content-length") ?? 0);
  if (!response.ok || !type?.startsWith("audio/") || length > maxBytes || !response.body) {
    await response.body?.cancel().catch(() => {});
    return null;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
    if (!total) return null;
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return bytes.buffer;
  } finally {
    reader.releaseLock();
  }
}
