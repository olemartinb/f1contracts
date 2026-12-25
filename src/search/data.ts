// Builds /search-index.json and /<lang>/search-index.json (scripts/prerender.mjs writes them) in the current language.
import { data, driverPath, getTeam, lastName, teamPath, type Driver } from '../data';
import { juniors, seasonPath, seasons } from '../data/history';
import { lastTeam, pastDrivers, pastPath, pastSpan } from '../data/past';
import { dealExpired, formerPrincipals, principalPath, principals } from '../data/principals';
import { reserveOf } from '../data/reserves';
import { overviewLinks } from '../components/links';
import { href, t } from '../i18n';
import { tx } from '../i18n/extra';
import type { Entry, SearchIndex } from './rank';

/** What people call the teams, besides the names on the site. */
const NICKNAMES: Record<string, string> = {
  mercedes: 'merc amg',
  'red-bull': 'rbr redbull',
  'racing-bulls': 'rb vcarb alphatauri toro rosso',
  'aston-martin': 'amr astonmartin',
  audi: 'sauber',
  alpine: 'renault',
};

const span = (from: string | number, to: string | number) => (from === to ? `${from}` : `${from}–${to}`);

export function searchIndex(): SearchIndex {
  const tr = t();
  const x = tx();
  const s = x.search;
  const driver = (d: Driver): Entry => ({
    u: driverPath(d),
    n: d.name,
    d: getTeam(d.team).name,
    a: `${d.number ?? ''} ${NICKNAMES[d.team] ?? ''}`.trim(),
    y: `${d.contractEnd}${d.optionYear || d.optionBeyond ? '+' : ''}`,
    b: tr.endLabel(d),
    c: getTeam(d.team).color,
    ...(d.status === 'leaving' ? {} : { s: 1 as const }),
  });
  const items: Entry[] = [
    ...data.teams.map((tm) => ({ u: teamPath(tm), n: tm.name, d: x.season.colTeam, a: NICKNAMES[tm.id], c: tm.color, k: 1 as const })),
    ...[...data.drivers].sort((a, b) => lastName(a.name).localeCompare(lastName(b.name), 'en')).map(driver),
    ...principals.map((p) => {
      const tm = getTeam(p.team);
      const role = p.title === 'advisor' ? x.team.advisor : p.title === 'interim' ? x.team.interim : x.team.principal;
      const end = p.deal.end && !dealExpired(p) ? { y: `${p.deal.end}`, b: x.bosses.colUntil } : {};
      return { u: principalPath(p), n: p.name, d: `${tm.name} · ${role}`, a: NICKNAMES[tm.id], c: tm.color, ...end };
    }),
    ...formerPrincipals.map((p) => {
      const tm = getTeam(p.team);
      return { u: principalPath(p), n: p.name, d: `${tm.name} · ${x.team.principal} ${span(p.since.slice(0, 4), p.until.slice(0, 4))}`, c: tm.color };
    }),
    ...pastDrivers.map((p) => ({ u: pastPath(p), n: p.name, d: `${lastTeam(p)} · F1 ${span(pastSpan(p).first, pastSpan(p).last)}` })),
    ...data.teams.flatMap((tm) =>
      (reserveOf(tm.id)?.drivers ?? []).map((n) => ({ u: '/reserve-drivers', n, d: `${tm.name} · ${x.team.reserve}`, c: tm.color })),
    ),
    ...juniors.map((j) => ({ u: '/juniors', n: j.name, d: x.crumbs.juniors })),
    ...overviewLinks().map(([u, n]) => ({ u, n, d: '' })),
    ...[...seasons].reverse().map((se) => ({ u: seasonPath(se.year), n: x.crumbs.season(se.year), d: x.season.eyebrow })),
  ];
  // Someone with a page of their own is not repeated as a reserve or junior.
  const seen = new Set<string>();
  return {
    ui: { hint: s.hint, none: s.none, count: s.count, one: s.one },
    items: items.filter((e) => !seen.has(e.n) && seen.add(e.n)).map((e) => ({ ...e, u: href(e.u) })),
  };
}
