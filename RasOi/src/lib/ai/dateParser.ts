/**
 * Phase D.4 — OCR date extraction (date substring → ISO). Spike branch, UNVERIFIED, pure logic.
 *
 * Conditions to build this (per spec — none of them waivable):
 *  1. D.1 spike passes. 2. OCR against REAL packaged-food photos from the demo phone (not
 *     synthetic labels — ours returned "super" on a synthetic label on 4 Dec 2026).
 *  3. OCR returns a recognizable date on ≥ 3 of 5 packages → proceed. Otherwise D.4 is
 *     skipped ENTIRELY: no mention in demo or Devpost, this file stays inert branch-only.
 *
 * Semantics (spec-faithful):
 *  - Indian date convention DD/MM/YYYY for numeric dates.
 *  - Past dates rejected; >3 years in the future rejected (misread guard).
 *  - Month-name patterns ("Jan 2027", "15 Jan 2027"); MM/YYYY expands to the 1st of the month.
 *  - Context patterns (best before / use by / expiry) with day-first dates.
 *  - Output ISO YYYY-MM-DD, deduplicated. Garbage in (e.g. "super") → [] out. Never throws,
 *    never invents a date.
 *
 * Safety rule (binding): OCR dates are informational. UI copy must always say
 * "Expiry date read from package. Verify on the actual label." — the app never vouches.
 */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export function extractDates(ocrTexts: string[]): string[] {
  const found = new Set<string>();
  const tryAdd = (d: Date | null) => {
    if (d && isFutureDate(d)) found.add(iso(d));
  };

  for (const text of ocrTexts ?? []) {
    if (!text) continue;
    const t = text.toLowerCase();

    // DD/MM/YYYY or DD-MM-YYYY (Indian convention — day first)
    for (const m of t.matchAll(/(?<![\d\/\-])(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?![\d])/g)) {
      tryAdd(makeDate(+m[3], +m[2] - 1, +m[1]));
    }
    // MM/YYYY or MM-YYYY → first of month
    for (const m of t.matchAll(/(?<![\d\/\-])(\d{1,2})[\/\-](\d{4})(?![\d])/g)) {
      tryAdd(makeDate(+m[2], +m[1] - 1, 1));
    }
    // "Best before:" / "Use by:" / "Expiry" + day-first date
    for (const m of t.matchAll(/(?<![\d\/\-])(?:best\s*before|use\s*by|exp(?:iry|ires)?)\s*:?\s*(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})(?![\d])/g)) {
      const yy = +m[3];
      tryAdd(makeDate(yy < 100 ? 2000 + yy : yy, +m[2] - 1, +m[1]));
    }
    // "Jan 2027" / "15 Jan 2027" / "15th January 2027"
    for (const m of t.matchAll(/(\d{1,2})?(?:st|nd|rd|th)?\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{4})/g)) {
      const month = MONTHS.indexOf(m[2]);
      tryAdd(makeDate(+m[3], month, m[1] ? +m[1] : 1));
    }
  }
  return [...found];
}

function makeDate(year: number, monthIdx: number, day: number): Date | null {
  if (Number.isNaN(year) || Number.isNaN(monthIdx) || Number.isNaN(day)) return null;
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(year, monthIdx, day));
  // Reject overflow dates like 31/02 (Date silently rolls into March)
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== monthIdx || d.getUTCDate() !== day) return null;
  return d;
}

const iso = (d: Date) => d.toISOString().split('T')[0];

export function isFutureDate(d: Date, now: Date = new Date()): boolean {
  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const t = d.getTime();
  if (t < startOfToday) return false;
  // Misread guard: >3 years in the future is almost never right
  const threeYears = Date.UTC(now.getUTCFullYear() + 3, now.getUTCMonth(), now.getUTCDate());
  return t <= threeYears;
}
