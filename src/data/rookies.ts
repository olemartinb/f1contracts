// Rookies by season (/rookies), worked out from seasons.json, careers.json, pastDrivers.json and f1data.json.
import { careerOf, data, gridDrivers } from './index';
import { seasons } from './history';
import { pastDrivers } from './past';

/** Year of each driver's first F1 start, where careers.json or pastDrivers.json has it. */
const firstStart = new Map<string, number>();
for (const d of data.drivers) {
  const c = careerOf(d);
  if (c.length) firstStart.set(d.name, Math.min(...c.map((s) => s.from)));
}
for (const p of pastDrivers) if (p.career.length) firstStart.set(p.name, Math.min(...p.career.map((s) => s.from)));

/**
 * Full-time rookies per season, newest first: regular drivers whose first F1 start came that year
 * (one-off stand-in drives in an earlier year count as the debut). Next season comes from f1data.json.
 */
export function rookiesBySeason(): { year: number; names: string[] }[] {
  const seen = new Set<string>();
  const out: { year: number; names: string[] }[] = [];
  seasons.forEach((s, i) => {
    const names = s.teams.flatMap((t) => t.drivers);
    if (i > 0) {
      out.push({
        year: s.year,
        names: names.filter((n) => !seen.has(n) && (firstStart.get(n) ?? s.year) === s.year),
      });
    }
    names.forEach((n) => seen.add(n));
  });
  if (!out.some((r) => r.year === data.nextSeason)) out.push({ year: data.nextSeason, names: gridDrivers.filter((d) => d.rookie).map((d) => d.name) });
  return out.sort((a, b) => b.year - a.year);
}

/** Drivers on next season's grid who were rookies the season before (not a rookie who only stood in that year). */
export const secondSeason = () => gridDrivers.filter((d) => !d.rookie && careerOf(d).length > 0 && Math.min(...careerOf(d).map((s) => s.from)) === data.nextSeason - 1);
export const nextRookies = () => gridDrivers.filter((d) => d.rookie);
