const DAY_MS = 24 * 60 * 60 * 1000;
export const toISODate = (d: Date): string => d.toISOString().slice(0, 10);
export const addDays = (iso: string, days: number): string => {
  const d = new Date(iso + 'T00:00:00.000Z');
  return toISODate(new Date(d.getTime() + days * DAY_MS));
};
export const daysBetween = (fromIso: string, toIso: string): number => {
  const a = new Date(fromIso + 'T00:00:00.000Z').getTime();
  const b = new Date(toIso + 'T00:00:00.000Z').getTime();
  return Math.round((b - a) / DAY_MS);
};
export const todayISO = (): string => toISODate(new Date());
export const humanDaysLeft = (daysLeft: number): string =>
  daysLeft < 0 ? `past estimate by ${-daysLeft}d — when in doubt, discard`
  : daysLeft === 0 ? 'today (est.)'
  : daysLeft === 1 ? '1 day (est.)'
  : `${daysLeft} days (est.)`;
