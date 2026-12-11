/** URL is the source of truth for lesson navigation. Part numbers are one-based. */
export function parseLessonPart(search: string, moduleCount: number): number {
  const value = new URLSearchParams(search).get("part");
  if (!value || !/^\d+$/.test(value)) return 0;
  const part = Number(value);
  return Number.isSafeInteger(part) && part >= 1 && part <= moduleCount ? part - 1 : 0;
}

export function buildLessonPartUrl(currentUrl: string, moduleIndex: number): string {
  const url = new URL(currentUrl);
  url.searchParams.set("part", String(moduleIndex + 1));
  url.searchParams.delete("step");
  url.hash = "";
  return url.pathname + url.search;
}

/** Only simple explicit concatenation; preserve ambiguous alternatives and prose verbatim. */
export function splitGrammarFormula(formula: string): string[] | null {
  if (!formula.includes(" + ") || /[→⇒=:;\n]/.test(formula) || /\s\/\s/.test(formula)) return null;
  const parts = formula.split(" + ").map(part => part.trim());
  if (parts.length < 2 || parts.length > 8 || parts.some(part => !part || part.length > 40 || /[À-ỹ]/.test(part))) return null;
  return parts;
}
