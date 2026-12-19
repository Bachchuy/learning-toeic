/**
 * QA screenshots are opt-in. Tests are verification runs, not evidence
 * generation runs unless the caller sets CAPTURE_QA_SCREENSHOTS=1.
 * CAPTURE_* directory variables remain an additional destination filter.
 */
export function captureQaEnabled(): boolean {
  return process.env.CAPTURE_QA_SCREENSHOTS === "1";
}
