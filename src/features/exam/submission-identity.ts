// Store only an opaque nonce, never answers or identifiers of the learner.
// It survives reload in the same tab until the server acknowledges the result.
export function createSubmissionIdentity(examSetId: string, mode: "reading" | "listening") {
  const key = `toeic:pending-exam:${mode}:${examSetId}`;
  let current: string | null = null;

  function get() {
    if (current) return current;
    try {
      const saved = sessionStorage.getItem(key);
      if (saved && /^[0-9a-f]{32}$/.test(saved)) return (current = saved);
    } catch {
      // Storage can be disabled, including in embedded views.
    }
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    current = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
    try {
      sessionStorage.setItem(key, current);
    } catch {
      // The in-memory nonce still protects repeated requests on this mount.
    }
    return current;
  }

  function clear() {
    try {
      if (current && sessionStorage.getItem(key) === current) sessionStorage.removeItem(key);
    } catch {
      // Storage is unavailable.
    }
    current = null;
  }
  return { get, clear };
}
