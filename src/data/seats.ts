// How often drivers keep their seat from one season to the next, from seasons.json and the next grid.
// A team that changed its name (Toro Rosso, AlphaTauri, RB, Racing Bulls) counts as the same team.
import { data, getTeam, gridDrivers } from './index';
import { seasons } from './history';

const SAME: Record<string, string> = {
  Lotus: 'Alpine', Renault: 'Alpine',
  'Toro Rosso': 'Racing Bulls', AlphaTauri: 'Racing Bulls', RB: 'Racing Bulls',
  'Force India': 'Aston Martin', 'Racing Point': 'Aston Martin',
  Sauber: 'Audi', 'Alfa Romeo': 'Audi',
  'Red Bull Racing': 'Red Bull',
};
const teamKey = (name: string) => SAME[name] ?? name;

const grids = new Map(seasons.map((s) => [s.year, new Map(s.teams.flatMap((tm) => tm.drivers.map((d): [string, string] => [d, teamKey(tm.team)])))]));
if (!grids.has(data.nextSeason)) grids.set(data.nextSeason, new Map(gridDrivers.map((d) => [d.name, teamKey(getTeam(d.team).name)])));
const years = [...grids.keys()].sort();

export interface Winter {
  from: number;
  drivers: number;
  stayed: number;
  moved: string[];
  left: string[];
}

export const winters: Winter[] = years.slice(0, -1).map((y) => {
  const now = grids.get(y)!;
  const next = grids.get(y + 1)!;
  const names = [...now.keys()];
  return {
    from: y,
    drivers: now.size,
    stayed: names.filter((n) => next.get(n) === now.get(n)).length,
    moved: names.filter((n) => next.has(n) && next.get(n) !== now.get(n)),
    left: names.filter((n) => !next.has(n)),
  };
});

export interface Spell {
  driver: string;
  team: string;
  from: number;
  to: number;
  seasons: number;
}
/** Unbroken spells as a regular driver for one team, longest first. */
export const spells: Spell[] = years
  .flatMap((y) =>
    [...grids.get(y)!].flatMap(([driver, team]) => {
      if (grids.get(y - 1)?.get(driver) === team) return [];
      let to = y;
      while (grids.get(to + 1)?.get(driver) === team) to++;
      return [{ driver, team, from: y, to, seasons: to - y + 1 }];
    }),
  )
  .sort((a, b) => b.seasons - a.seasons || a.from - b.from);
export const firstYear = years[0];
export const lastYear = years[years.length - 1];
/** Spells we have seen both start and end. */
export const finishedSpells = spells.filter((s) => s.from > firstYear && s.to < lastYear);
