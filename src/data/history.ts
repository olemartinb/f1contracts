// Season archive, team facts and junior drivers (src/data/seasons.json, teamInfo.json, juniors.json).
import seasonsJson from './seasons.json';
import teamInfoJson from './teamInfo.json';
import juniorsJson from './juniors.json';
import rumoursJson from './rumours.json';
import { data, getTeam, gridDrivers, type Driver } from './index';

export interface SeasonTeam {
  team: string;
  drivers: string[];
}
export interface MidSeason {
  team: string;
  in: string;
  out: string;
  standIn?: boolean;
}
export interface Season {
  year: number;
  champion: string;
  teams: SeasonTeam[];
  midSeason: MidSeason[];
}

const raw = seasonsJson as unknown as Record<string, Omit<Season, 'year'>>;
export const seasons: Season[] = Object.keys(raw)
  .filter((k) => /^\d{4}$/.test(k))
  .map((k) => ({ year: Number(k), ...raw[k] }))
  .sort((a, b) => a.year - b.year);
export const seasonPath = (y: number) => `/seasons/${y}`;
export const seasonByYear = (y: number) => seasons.find((s) => s.year === y);

const teamOf = (s: Season) => {
  const m = new Map<string, string>();
  for (const t of s.teams) for (const d of t.drivers) m.set(d, t.team);
  return m;
};

/** Who joined, moved and left compared with the season before (regular drivers only). */
export function seasonChanges(s: Season) {
  const prev = seasonByYear(s.year - 1);
  if (!prev) return undefined;
  const now = teamOf(s);
  const before = teamOf(prev);
  const joined: { name: string; team: string }[] = [];
  const moved: { name: string; from: string; to: string }[] = [];
  for (const [name, team] of now) {
    const old = before.get(name);
    if (!old) joined.push({ name, team });
    else if (old !== team) moved.push({ name, from: old, to: team });
  }
  const left = [...before].filter(([name]) => !now.has(name)).map(([name, team]) => ({ name, team }));
  return { joined, moved, left };
}

/** Current driver with this name, for linking to their contract page. */
export const currentDriver = (name: string): Driver | undefined => data.drivers.find((d) => d.name === name);

export interface TeamInfo {
  principal: string;
  principalNote?: 'advisor' | 'interim';
  powerUnit: string;
  base: string;
  /** ISO country code of the base. */
  country: string;
}
const info = teamInfoJson as unknown as Record<string, TeamInfo> & { _sources: { label: string; url: string; team?: string }[] };
export const teamInfo = (id: string): TeamInfo | undefined => (id.startsWith('_') ? undefined : info[id]);
export const teamInfoSources = info._sources;

export interface Junior {
  name: string;
  nationality: string;
  academy: string;
  series: string;
  seriesTeam: string;
  source: { label: string; url: string };
}
/** A driver confirmed for the F1 Academy series; backer is a team id or the name of a partner. */
export interface AcademySeat {
  name: string;
  nationality: string;
  backer: string;
  seriesTeam: string;
  source: { label: string; url: string };
}
export const f1Academy = juniorsJson.f1Academy as AcademySeat[];
export const backerName = (d: AcademySeat) => data.teams.find((tm) => tm.id === d.backer)?.name ?? d.backer;
export const juniorSeason: number = juniorsJson.season;
export const juniors = juniorsJson.drivers as Junior[];
export const graduated = juniorsJson.graduated
  .map((g) => ({ ...g, driver: data.drivers.find((d) => d.id === g.id) }))
  .filter((g) => g.driver);

export const LATAM = ['MEX', 'ARG', 'BRA'];
export const latamDrivers = () => gridDrivers.filter((d) => LATAM.includes(d.nationality));

export interface Rumour {
  id: string;
  date: string;
  driver: string;
  driverId?: string;
  to: string | null;
  year: number;
  status: 'rumour' | 'denied' | 'cooled' | 'confirmed';
  text: string;
  sources: { label: string; url: string }[];
}
/** Driver market rumours, newest first (src/data/rumours.json). */
export const rumours = ([...rumoursJson.rumours] as Rumour[]).sort((a, b) => b.date.localeCompare(a.date));
export const rumoursFor = (driverId: string) => rumours.filter((r) => r.driverId === driverId);

const sameTeamName = (a: string, b: string) => a === b || a.startsWith(`${b} `) || b.startsWith(`${a} `);

/** How next season's grid (f1data.json) differs from the season before it (seasons.json). */
export function nextSeasonChanges() {
  const prev = seasonByYear(data.nextSeason - 1);
  if (!prev) return undefined;
  const before = teamOf(prev);
  const joined: Driver[] = [];
  const moved: { driver: Driver; from: string }[] = [];
  for (const d of gridDrivers) {
    const old = before.get(d.name);
    if (!old) joined.push(d);
    else if (!sameTeamName(getTeam(d.team).name, old)) moved.push({ driver: d, from: old });
  }
  const names = new Set(gridDrivers.map((d) => d.name));
  const left = [...before].filter(([name]) => !names.has(name)).map(([name, team]) => ({ name, team }));
  return { joined, moved, left };
}
