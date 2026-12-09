// Teammate pairs for the coming season (/compare and /compare/<a>-vs-<b>), worked out from f1data.json and careers.json.
import { careerOf, data, gridDrivers, type Driver, type Team } from './index';

export interface Pair {
  a: Driver;
  b: Driver;
  team: Team;
}

/** One pair per team with exactly two drivers for next season, in team order. */
export const pairs: Pair[] = data.teams.flatMap((team) => {
  const ds = gridDrivers.filter((d) => d.team === team.id);
  return ds.length === 2 ? [{ a: ds[0], b: ds[1], team }] : [];
});

export const pairPath = (p: Pair) => `/compare/${p.a.id}-vs-${p.b.id}`;
export const pairOf = (d: Driver) => pairs.find((p) => p.a.id === d.id || p.b.id === d.id);
export const mateIn = (p: Pair, d: Driver) => (p.a.id === d.id ? p.b : p.a);

/** The season after next, the one the "who is safer" question is about. */
export const safeSeason = data.nextSeason + 1;

const teamsIn = (d: Driver, y: number) =>
  careerOf(d)
    .filter((s) => !s.standIn && s.from <= y && s.to >= y)
    .map((s) => s.team);

/** First season of their current, unbroken spell as teammates (next season if they have not raced together yet). */
export function teammatesSince(p: Pair): number {
  let since = data.nextSeason;
  for (let y = data.currentSeason; y > 1950; y--) {
    const bTeams = teamsIn(p.b, y);
    if (!teamsIn(p.a, y).some((t) => bTeams.includes(t))) break;
    since = y;
  }
  return since;
}

/** Year of the first F1 race start, stand-in drives included. */
export const debutOf = (d: Driver): number | undefined => {
  const c = careerOf(d);
  return c.length ? Math.min(...c.map((s) => s.from)) : undefined;
};

/** Number of seasons raced up to the current one, not counting one-off stand-in drives. */
export const seasonsOf = (d: Driver): number => {
  const years = new Set<number>();
  for (const s of careerOf(d)) if (!s.standIn) for (let y = s.from; y <= s.to; y++) years.add(y);
  return years.size;
};

export const coveredFor = (d: Driver, y = safeSeason) => d.contractEnd >= y;

export type Verdict = { kind: 'none' } | { kind: 'same' } | { kind: 'one' | 'both'; safe: Driver; other: Driver };

/** Who has the safer seat for the season after next, judged by contract end (an open-ended option breaks a tie). */
export function verdict(p: Pair): Verdict {
  const { a, b } = p;
  const ca = coveredFor(a);
  const cb = coveredFor(b);
  if (!ca && !cb) return { kind: 'none' };
  if (ca !== cb) return ca ? { kind: 'one', safe: a, other: b } : { kind: 'one', safe: b, other: a };
  const score = (d: Driver) => d.contractEnd + (d.optionBeyond ? 0.5 : 0);
  if (score(a) === score(b)) return { kind: 'same' };
  return score(a) > score(b) ? { kind: 'both', safe: a, other: b } : { kind: 'both', safe: b, other: a };
}
