// Former F1 drivers since 2015 who are not on the current grid (src/data/pastDrivers.json).
import pastJson from './pastDrivers.json';
import { data, stintYears, type Stint } from './index';

export interface PastDriver {
  id: string;
  name: string;
  /** IOC-style three-letter code, as in f1data.json. */
  nationality: string;
  titles: number;
  career: Stint[];
  exit: string;
  now?: string;
  sources: { label: string; url: string }[];
}

const onGrid = new Set(data.drivers.map((d) => d.name));
const firstYear = (p: PastDriver) => Math.min(...p.career.map((s) => s.from));
const lastYear = (p: PastDriver) => Math.max(...p.career.map((s) => s.to));

/** Most recent first; anyone who has since returned to f1data.json is left out. */
export const pastDrivers: PastDriver[] = (pastJson.drivers as PastDriver[])
  .filter((p) => !onGrid.has(p.name))
  .sort((a, b) => lastYear(b) - lastYear(a) || a.name.localeCompare(b.name, 'en'));
export const pastUpdated: string = pastJson.updated;

export const pastPath = (p: PastDriver) => `/drivers/${p.id}`;
export const pastByName = new Map(pastDrivers.map((p) => [p.name, p]));

/** Career summary helpers. A regular seat wins over stand-in drives in the same last year. */
export const pastSpan = (p: PastDriver) => ({ first: firstYear(p), last: lastYear(p) });
export function lastTeam(p: PastDriver) {
  const end = lastYear(p);
  const latest = p.career.filter((s) => s.to === end);
  const regular = latest.filter((s) => !s.standIn);
  return (regular.length ? regular : latest).reduce((a, b) => (b.from >= a.from ? b : a)).team;
}
/** Teams in the order first driven for, without repeats. */
export const pastTeams = (p: PastDriver) => [...new Set(p.career.map((s) => s.team))];
export { stintYears };

// IOC codes used in the data -> ISO 3166 region codes, for country names via Intl.DisplayNames.
const ISO: Record<string, string> = {
  AUS: 'AU', BEL: 'BE', BRA: 'BR', CAN: 'CA', CHN: 'CN', DEN: 'DK', ESP: 'ES', FIN: 'FI', FRA: 'FR', GBR: 'GB',
  GER: 'DE', INA: 'ID', ITA: 'IT', JPN: 'JP', MEX: 'MX', NED: 'NL', NZL: 'NZ', POL: 'PL', RUS: 'RU', SWE: 'SE',
  USA: 'US', VEN: 'VE', ARG: 'AR', MON: 'MC', THA: 'TH', AUT: 'AT', SUI: 'CH',
};
export function countryName(code: string, locale: string) {
  const iso = ISO[code];
  if (!iso) return code;
  try {
    return new Intl.DisplayNames([locale], { type: 'region' }).of(iso) ?? code;
  } catch {
    return code;
  }
}
