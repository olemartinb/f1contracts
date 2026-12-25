// Page metadata and FAQs for the season archive, team facts, junior drivers and Latin America pages.
import { data, getTeam, gridDrivers, lastName } from './data';
import {
  backerName,
  f1Academy,
  juniors,
  juniorSeason,
  latamDrivers,
  rumours,
  seasonChanges,
  seasonPath,
  seasons,
  type Season,
} from './data/history';
import { lastTeam, pastDrivers, pastPath, pastSpan, pastTeams, pastUpdated, type PastDriver } from './data/past';
import {
  dealExpired,
  principalOfTeam,
  principalPath,
  principals,
  principalsUpdated,
  principalTeam,
  type FormerPrincipal,
  type Principal,
} from './data/principals';
import { reserveOf, reservesConfirmed, reservesUpdated } from './data/reserves';
import { salaries, salariesUpdated, salaryOfDriver, salarySeason, salarySource, salaryTotal } from './data/salaries';
import { nextRookies, rookiesBySeason, secondSeason } from './data/rookies';
import { coveredFor, pairPath, pairs, safeSeason, teammatesSince, verdict, type Pair } from './data/compare';
import { salaryMoney } from './money';
import { href, pastText, rumourText, t } from './i18n';
import { tx } from './i18n/extra';
import { OWNER } from './config';
import { GUIDES_INDEX, type Guide } from './pages/guide';
import type { FaqItem } from './faq';
import { clip, crumbsLd, faqLd, ownerLd, reserveFaq, titled, type PageMeta } from './seo';

export function seasonFaq(s: Season): FaqItem[] {
  const tr = t();
  const f = tx().seasonFaq;
  const ch = seasonChanges(s);
  const items: FaqItem[] = [
    { q: f.champQ(s.year), a: f.champA(s.champion, s.year) },
    { q: f.whoQ(s.year), a: s.teams.map((tm) => `${tm.team}: ${tr.list(tm.drivers)}.`).join(' ') },
  ];
  if (ch) {
    items.push({
      q: f.newQ(s.year),
      a: ch.joined.length ? `${tr.list(ch.joined.map((j) => `${j.name} (${j.team})`))}.` : f.newNone(s.year),
    });
  }
  return items;
}

export function seasonMeta(site: string, s: Season): PageMeta {
  const tr = t();
  const x = tx();
  const n = s.teams.reduce((k, tm) => k + tm.drivers.length, 0);
  return {
    path: seasonPath(s.year),
    title: titled(x.meta.seasonTitle(s.year)),
    description: clip(x.meta.seasonDesc(s.year, n, s.champion)),
    lastmod: data.updated,
    priority: '0.5',
    jsonLd: [
      crumbsLd(site, [
        { name: tr.crumbs.home, path: '/' },
        { name: x.crumbs.seasons, path: '/seasons' },
        { name: x.crumbs.season(s.year), path: seasonPath(s.year) },
      ]),
      faqLd(seasonFaq(s)),
    ],
  };
}

export function seasonsIndexMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const first = seasons[0].year;
  const last = seasons[seasons.length - 1].year;
  return {
    path: '/seasons',
    title: titled(x.meta.seasonsTitle(first, last)),
    description: clip(x.meta.seasonsDesc(first, last)),
    lastmod: data.updated,
    priority: '0.5',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.seasons, path: '/seasons' }])],
  };
}

export function juniorsFaq(): FaqItem[] {
  const tr = t();
  const j = tx().juniors;
  const f2 = juniors.filter((d) => d.series === 'F2');
  const items: FaqItem[] = [];
  if (f1Academy.length) {
    const list = f1Academy.map((d) => `${d.name} (${[backerName(d), d.seriesTeam].filter(Boolean).join(', ')})`);
    items.push({ q: j.women.q(juniorSeason), a: j.women.a(tr.list(list)) });
  }
  if (f2.length) items.push({ q: j.juniorsQ(juniorSeason), a: j.juniorsA(tr.list(f2.map((d) => `${d.name} (${d.seriesTeam})`))) });
  const rookies = gridDrivers.filter((d) => d.rookie);
  if (rookies.length) items.push({ q: j.nextQ(data.nextSeason), a: j.nextA(tr.list(rookies.map((d) => d.name)), data.nextSeason) });
  return items;
}

export function juniorsMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  return {
    path: '/juniors',
    title: titled(x.meta.juniorsTitle(juniorSeason)),
    description: clip(x.meta.juniorsDesc(juniorSeason)),
    lastmod: data.updated,
    priority: '0.6',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.juniors, path: '/juniors' }]), faqLd(juniorsFaq())],
  };
}

export function latamFaq(): FaqItem[] {
  const tr = t();
  const l = tx().latam;
  const ds = latamDrivers();
  return [
    {
      q: l.whoQ(data.nextSeason),
      a: `${tr.list(ds.map((d) => `${d.name} (${l.countries[d.nationality] ?? d.nationality}, ${tr.contractShort(d)})`))}.`,
    },
  ];
}

export function latamMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  return {
    path: '/latin-america',
    title: titled(x.meta.latamTitle(data.nextSeason)),
    description: clip(x.meta.latamDesc(data.nextSeason, tr.list(latamDrivers().map((d) => d.name)))),
    lastmod: data.updated,
    priority: '0.6',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.latam, path: '/latin-america' }]), faqLd(latamFaq())],
  };
}

export function rumoursFaq(): FaqItem[] {
  const r = tx().rumours;
  const y = data.nextSeason + 1;
  const open = rumours.filter((x) => x.status === 'rumour');
  return [
    { q: r.latestQ(y), a: open.map((x) => `${r.title(x.driver, x.to, x.year)}: ${rumourText(x)}`).join(' ') },
    ...rumours
      .filter((x) => x.to && x.status !== 'confirmed')
      .map((x) => ({ q: r.q(x.driver, x.to!, x.year), a: `${r.status[x.status]}. ${rumourText(x)}` })),
  ];
}

export function rumoursMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const y = data.nextSeason + 1;
  const names = [...new Set(rumours.filter((r) => r.status === 'rumour').map((r) => r.driver))];
  return {
    path: '/rumours',
    title: titled(x.meta.rumoursTitle(y)),
    description: clip(x.meta.rumoursDesc(y, tr.list(names))),
    lastmod: rumours[0]?.date.length === 10 ? rumours[0].date : data.updated,
    priority: '0.8',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.rumours.h1, path: '/rumours' }]), faqLd(rumoursFaq())],
  };
}

export function builderMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const y = data.nextSeason + 1;
  return {
    path: '/grid-builder',
    title: titled(x.meta.builderTitle(y)),
    description: clip(x.meta.builderDesc(y)),
    lastmod: data.updated,
    priority: '0.7',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.builder.h1b(y), path: '/grid-builder' }])],
  };
}

// Former drivers (src/data/pastDrivers.json).
export function pastFaq(p: PastDriver): FaqItem[] {
  const tr = t();
  const ps = tx().past;
  const { last } = pastSpan(p);
  const text = pastText(p);
  const items: FaqItem[] = [
    { q: ps.contractQ(p.name, data.nextSeason), a: ps.contractA(p.name, data.nextSeason, last, lastTeam(p)) },
    { q: ps.exitQ(p.name), a: text.exit },
  ];
  if (text.now) items.push({ q: ps.nowQ(p.name), a: text.now });
  items.push({ q: ps.teamsQ(p.name), a: ps.teamsA(p.name, tr.list(pastTeams(p))) });
  if (p.titles > 0) items.push({ q: ps.champQ(p.name), a: ps.champA(p.name, p.titles) });
  return items;
}

export function pastMeta(site: string, p: PastDriver): PageMeta {
  const tr = t();
  const x = tx();
  const { first, last } = pastSpan(p);
  return {
    path: pastPath(p),
    title: titled(x.meta.pastTitle(p.name, first, last)),
    description: clip(x.meta.pastDesc(p.name, first, last, tr.list(pastTeams(p)), pastText(p).exit)),
    lastmod: pastUpdated,
    priority: '0.4',
    jsonLd: [
      crumbsLd(site, [
        { name: tr.crumbs.home, path: '/' },
        { name: x.crumbs.former, path: '/drivers/former' },
        { name: p.name, path: pastPath(p) },
      ]),
      faqLd(pastFaq(p)),
    ],
  };
}

export function formerIndexMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const first = seasons[0].year;
  return {
    path: '/drivers/former',
    title: titled(x.meta.formerTitle(first)),
    description: clip(x.meta.formerDesc(pastDrivers.length, first, tr.list(pastDrivers.slice(0, 4).map((p) => p.name)))),
    lastmod: pastUpdated,
    priority: '0.5',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.former, path: '/drivers/former' }])],
  };
}

export function salariesFaq(): FaqItem[] {
  const tr = t();
  const s = tx().salaries;
  const y = salarySeason;
  if (salaries.length < 2) return [];
  const [first, second] = salaries;
  const low = salaries[salaries.length - 1];
  const lowest = salaries.filter((r) => r.min === low.min && r.max === low.max);
  return [
    { q: s.highestQ(y), a: s.highestA(first.driver.name, getTeam(first.driver.team).name, salaryMoney(first), second.driver.name, salaryMoney(second)) },
    { q: s.totalQ(y), a: s.totalA(y, salaryMoney({ min: salaryTotal }), salaries.length) },
    { q: s.bonusQ, a: s.bonusA },
    { q: s.lowestQ(y), a: s.lowestA(tr.list(lowest.map((r) => r.driver.name)), salaryMoney(low)) },
  ];
}

export function salariesMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const top = salaries.slice(0, 2).map((r) => `${r.driver.name} ${salaryMoney(r)}`);
  return {
    path: '/salaries',
    title: titled(salarySeason < data.nextSeason ? x.meta.salariesTitleAhead(data.nextSeason, salarySeason) : x.meta.salariesTitle(salarySeason)),
    description: clip(x.meta.salariesDesc(salarySeason, tr.list(top))),
    lastmod: salariesUpdated,
    priority: '0.7',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.salaries, path: '/salaries' }]), faqLd(salariesFaq())],
  };
}

/** "August 2024" in the page's language, from YYYY-MM. */
export function monthYear(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return new Intl.DateTimeFormat(t().locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 15)));
}

/** Plain-language contract notes for a team principal, most important first. */
export function bossNotes(p: Principal): string[] {
  const b = tx().bosses;
  const team = principalTeam(p).name;
  const d = p.deal;
  const signed = d.signed ? monthYear(d.signed) : '';
  const notes: string[] = [];
  if (d.kind === 'years' && d.end !== undefined) {
    notes.push(dealExpired(p) ? b.dealYearsPast(p.name, team, signed, d.end) : b.dealYears(p.name, team, signed, d.end));
  } else if (d.kind === 'multi') notes.push(b.dealMulti(p.name, team, signed));
  else if (d.kind === 'long') notes.push(b.dealLong(p.name, team, signed));
  else notes.push(b.dealNone(p.name, team, monthYear(p.since)));
  if (p.title === 'advisor') notes.push(b.advisorNote(p.name, team));
  if (p.title === 'interim') notes.push(b.interimNote(p.name, team));
  if (p.shareholder) notes.push(b.shareholderNote(p.name, team));
  if (p.successor) {
    const { name, season, confirmed } = p.successor;
    notes.push(confirmed ? b.successorConfirmedNote(name, team, season) : b.successorNote(name, team, season));
  }
  return notes;
}

export function bossFaq(p: Principal): FaqItem[] {
  const x = tx();
  const b = x.bosses;
  const team = principalTeam(p).name;
  const notes = bossNotes(p);
  const y = data.nextSeason;
  return [
    { q: b.untilQ(p.name), a: notes.join(' ') },
    { q: b.sinceQ(p.name, team), a: b.sinceA(p.name, team, monthYear(p.since)) },
    {
      q: x.team.principalQ(team),
      a:
        p.title === 'advisor'
          ? x.team.advisorA(p.name, team, y)
          : p.title === 'interim'
            ? x.team.interimA(p.name, team)
            : x.team.principalA(p.name, team, y),
    },
  ];
}

/** Who runs a team now, as one sentence. */
function currentBoss(teamId: string): string {
  const p = principalOfTeam(teamId);
  if (!p) return '';
  const x = tx().team;
  const team = principalTeam(p).name;
  if (p.title === 'advisor') return x.advisorA(p.name, team, data.nextSeason);
  if (p.title === 'interim') return x.interimA(p.name, team);
  return x.principalA(p.name, team, data.nextSeason);
}

const exitText = (p: FormerPrincipal) => tx().bosses.former[p.reason](p.name, principalTeam(p).name, monthYear(p.until));

export function formerBossNotes(p: FormerPrincipal): string[] {
  const f = tx().bosses.former;
  const team = principalTeam(p).name;
  const notes = [exitText(p)];
  if (p.signed) notes.push(f.deal(p.name, team, monthYear(p.signed)));
  if (p.next === 'none') notes.push(f.none(p.name));
  if (p.next === 'stays') notes.push(f.stays(p.name, team));
  notes.push(currentBoss(p.team));
  return notes.filter(Boolean);
}

export function formerBossFaq(p: FormerPrincipal): FaqItem[] {
  const b = tx().bosses;
  const f = b.former;
  const team = principalTeam(p).name;
  const items: FaqItem[] = [
    { q: f.stillQ(p.name, team), a: `${f.no} ${exitText(p)} ${currentBoss(p.team)}`.trim() },
    { q: b.sinceQ(p.name, team), a: f.lede(p.name, team, monthYear(p.since), monthYear(p.until)) },
  ];
  if (p.next) items.push({ q: f.nextQ(p.name), a: p.next === 'none' ? f.none(p.name) : f.stays(p.name, team) });
  return items;
}

export function formerPrincipalMeta(site: string, p: FormerPrincipal): PageMeta {
  const tr = t();
  const x = tx();
  const team = principalTeam(p).name;
  return {
    path: principalPath(p),
    title: titled(x.meta.formerBossTitle(p.name, team)),
    description: clip(formerBossNotes(p).join(' ')),
    lastmod: principalsUpdated,
    priority: '0.5',
    jsonLd: [
      crumbsLd(site, [
        { name: tr.crumbs.home, path: '/' },
        { name: x.crumbs.principals, path: '/team-principals' },
        { name: p.name, path: principalPath(p) },
      ]),
      { '@context': 'https://schema.org', '@type': 'Person', name: p.name, jobTitle: 'Former Formula 1 team principal' },
      faqLd(formerBossFaq(p)),
    ],
  };
}

/** "Leonardo Fornaroli (McLaren)" for every team with a confirmed reserve next season. */
const reserveList = () => reservesConfirmed().map((tm) => `${t().list(reserveOf(tm.id)!.drivers)} (${tm.name})`);

export function reservesFaq(): FaqItem[] {
  const r = tx().reserves;
  const y = data.nextSeason;
  const list = reserveList();
  return [
    ...(list.length ? [{ q: r.whoQ(y), a: r.whoA(list.join(', '), y) }] : []),
    { q: r.whatQ, a: r.whatA },
    ...data.teams.flatMap((tm) => reserveFaq(tm)),
  ];
}

export function reservesMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const y = data.nextSeason;
  return {
    path: '/reserve-drivers',
    title: titled(x.meta.reservesTitle(y)),
    description: clip(x.meta.reservesDesc(y, reserveList().slice(0, 3).join(', '))),
    lastmod: reservesUpdated,
    priority: '0.7',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.reserves, path: '/reserve-drivers' }]), faqLd(reservesFaq())],
  };
}

export function bossesFaq(): FaqItem[] {
  const tr = t();
  const b = tx().bosses;
  const items: FaqItem[] = [];
  const live = principals.filter((p) => p.deal.end !== undefined && !dealExpired(p));
  const maxEnd = Math.max(...live.map((p) => p.deal.end!));
  if (live.length) {
    const top = live.filter((p) => p.deal.end === maxEnd);
    items.push({ q: b.longestQ, a: b.longestA(tr.list(top.map((p) => `${p.name} (${principalTeam(p).name})`)), maxEnd) });
  }
  const longest = [...principals].sort((a, c) => a.since.localeCompare(c.since))[0];
  if (longest) items.push({ q: b.longestServingQ, a: b.longestServingA(longest.name, principalTeam(longest).name, monthYear(longest.since)) });
  items.push({ q: b.publishedQ, a: b.publishedA(live.length, principals.length) });
  return items;
}

export function principalsMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const y = data.nextSeason;
  return {
    path: '/team-principals',
    title: titled(x.meta.principalsTitle(y)),
    description: clip(x.meta.principalsDesc(y, principals.length, tr.list(principals.slice(0, 4).map((p) => p.name)))),
    lastmod: principalsUpdated,
    priority: '0.7',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.principals, path: '/team-principals' }]), faqLd(bossesFaq())],
  };
}

export function principalMeta(site: string, p: Principal): PageMeta {
  const tr = t();
  const x = tx();
  const team = principalTeam(p).name;
  const end = p.deal.end !== undefined && !dealExpired(p) ? p.deal.end : undefined;
  return {
    path: principalPath(p),
    title: titled(end ? x.meta.principalTitleEnd(p.name, team, end) : x.meta.principalTitle(p.name, team)),
    description: clip(x.meta.principalDesc(p.name, team, bossNotes(p).join(' '))),
    lastmod: principalsUpdated,
    priority: '0.6',
    jsonLd: [
      crumbsLd(site, [
        { name: tr.crumbs.home, path: '/' },
        { name: x.crumbs.principals, path: '/team-principals' },
        { name: p.name, path: principalPath(p) },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: p.name,
        jobTitle: 'Formula 1 team principal',
        worksFor: { '@type': 'SportsTeam', name: team, sport: 'Formula 1' },
      },
      faqLd(bossFaq(p)),
    ],
  };
}

/** Who is safer for the season after next, with option and "reported" caveats. */
export function compareVerdict(p: Pair): string {
  const c = tx().compare;
  const v = verdict(p);
  const y = data.nextSeason;
  const parts: string[] = [];
  if (v.kind === 'none') parts.push(c.verdictNone(p.a.name, p.b.name, y, safeSeason));
  else if (v.kind === 'same') parts.push(c.verdictSame(p.a.name, p.b.name, p.a.contractEnd, safeSeason));
  else if (v.kind === 'one') parts.push(c.verdictOne(v.safe.name, v.safe.contractEnd, v.other.name, v.other.contractEnd, safeSeason));
  else parts.push(c.verdictBoth(v.safe.name, v.safe.contractEnd, v.other.name, v.other.contractEnd, safeSeason));
  for (const d of [p.a, p.b]) if (!coveredFor(d) && d.optionYear && d.optionYear >= safeSeason) parts.push(c.optionNote(d.name, d.optionYear));
  const rep = [p.a, p.b].filter((d) => d.basis === 'reported').map((d) => d.name);
  if (rep.length) parts.push(c.reportedNote(t().list(rep), rep.length));
  return parts.join(' ');
}

export function teammatesText(p: Pair): string {
  const c = tx().compare;
  const since = teammatesSince(p);
  return since < data.nextSeason
    ? c.teammatesA(p.a.name, p.b.name, since)
    : c.teammatesNew(p.a.name, p.b.name, p.team.name, data.nextSeason);
}

export function compareFaq(p: Pair): FaqItem[] {
  const c = tx().compare;
  const A = lastName(p.a.name);
  const B = lastName(p.b.name);
  const items: FaqItem[] = [{ q: c.saferQ(A, B, safeSeason), a: compareVerdict(p) }];
  const [hi, lo] = p.a.contractEnd >= p.b.contractEnd ? [p.a, p.b] : [p.b, p.a];
  items.push({
    q: c.longerQ(A, B),
    a: hi.contractEnd === lo.contractEnd ? c.sameEndA(p.a.name, p.b.name, hi.contractEnd) : c.longerA(hi.name, hi.contractEnd, lo.name, lo.contractEnd),
  });
  const sa = salaryOfDriver(p.a.id);
  const sb = salaryOfDriver(p.b.id);
  if (sa && sb) {
    const [top, low] = sa.min >= sb.min ? [sa, sb] : [sb, sa];
    items.push({ q: c.earnsQ(A, B), a: c.earnsA(top.driver.name, salaryMoney(top), low.driver.name, salaryMoney(low), salarySeason, salarySource.label) });
  }
  items.push({ q: c.teammatesQ(A, B), a: teammatesText(p) });
  return items;
}

export function compareIndexFaq(): FaqItem[] {
  const c = tx().compare;
  const tr = t();
  const items: FaqItem[] = [];
  const both = pairs.filter((p) => coveredFor(p.a) && coveredFor(p.b));
  const none = pairs.filter((p) => verdict(p).kind === 'none');
  if (both.length) items.push({ q: c.bothQ(safeSeason), a: c.bothA(tr.list(both.map((p) => `${p.team.name} (${p.a.name}, ${p.b.name})`)), safeSeason) });
  if (none.length) items.push({ q: c.noneQ(data.nextSeason), a: c.noneA(tr.list(none.map((p) => p.team.name)), data.nextSeason) });
  return items;
}

export function compareIndexMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const y = data.nextSeason;
  const names = pairs.slice(0, 3).map((p) => `${lastName(p.a.name)} vs ${lastName(p.b.name)}`);
  return {
    path: '/compare',
    title: titled(x.meta.compareIndexTitle(y)),
    description: clip(x.meta.compareIndexDesc(y, pairs.length, names.join(", "), safeSeason)),
    lastmod: data.updated,
    priority: '0.7',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.compare, path: '/compare' }]), faqLd(compareIndexFaq())],
  };
}

export function compareMeta(site: string, p: Pair): PageMeta {
  const tr = t();
  const x = tx();
  const A = lastName(p.a.name);
  const B = lastName(p.b.name);
  const lastmod = [p.a, p.b].map((d) => d.updated ?? data.updated).sort().reverse()[0];
  return {
    path: pairPath(p),
    title: titled(x.meta.compareTitle(A, B, data.nextSeason)),
    description: clip(x.meta.compareDesc(A, B, compareVerdict(p))),
    lastmod,
    priority: '0.6',
    jsonLd: [
      crumbsLd(site, [
        { name: tr.crumbs.home, path: '/' },
        { name: x.crumbs.compare, path: '/compare' },
        { name: `${A} vs ${B}`, path: pairPath(p) },
      ]),
      faqLd(compareFaq(p)),
    ],
  };
}

export function rookiesFaq(): FaqItem[] {
  const tr = t();
  const r = tx().rookies;
  const y = data.nextSeason;
  const next = nextRookies();
  const second = secondSeason();
  const past = rookiesBySeason().filter((s) => s.year < y);
  const from = Math.min(...past.map((s) => s.year));
  const n = past.reduce((k, s) => k + s.names.length, 0);
  const max = Math.max(...past.map((s) => s.names.length));
  const maxYears = past.filter((s) => s.names.length === max).map((s) => String(s.year)).reverse();
  const items: FaqItem[] = [
    {
      q: tr.faq.gridRookiesQ(y),
      a: next.length ? `${tr.list(next.map((d) => `${d.name} (${getTeam(d.team).name})`))}.` : tr.faq.gridRookiesNone(y),
    },
  ];
  if (second.length) items.push({ q: r.secondQ(y), a: r.secondA(tr.list(second.map((d) => `${d.name} (${getTeam(d.team).name})`)), y - 1) });
  items.push({ q: r.countQ(from), a: r.countA(n, from, y - 1, max, tr.list(maxYears)) });
  return items;
}

export const rookiesFrom = () => Math.min(...rookiesBySeason().map((s) => s.year));

export function rookiesMeta(site: string): PageMeta {
  const tr = t();
  const x = tx();
  const y = data.nextSeason;
  const names = nextRookies().map((d) => d.name);
  return {
    path: '/rookies',
    title: titled(x.meta.rookiesTitle(y, rookiesFrom())),
    description: clip(x.meta.rookiesDesc(y, names.length ? tr.list(names) : '–', rookiesFrom())),
    lastmod: data.updated,
    priority: '0.7',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.rookies, path: '/rookies' }]), faqLd(rookiesFaq())],
  };
}

export function aboutMeta(site: string): PageMeta {
  const x = tx().about;
  return {
    path: '/about',
    title: x.title,
    description: clip(x.desc),
    lastmod: data.updated,
    priority: '0.5',
    jsonLd: [
      crumbsLd(site, [{ name: t().crumbs.home, path: '/' }, { name: x.nav, path: '/about' }]),
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: x.title,
        url: `${site}${href('/about')}`,
        inLanguage: t().locale,
        mainEntity: { ...ownerLd(site), description: x.hi, image: `${site}${OWNER.photo}`, sameAs: [OWNER.github] },
      },
    ],
  };
}

export function guidesIndexMeta(site: string): PageMeta {
  const g = GUIDES_INDEX;
  return {
    path: g.path,
    title: g.title,
    description: clip(g.desc),
    lastmod: data.updated,
    priority: '0.6',
    jsonLd: [crumbsLd(site, [{ name: t().crumbs.home, path: '/' }, { name: g.nav, path: g.path }])],
  };
}

export function guideMeta(site: string, g: Guide): PageMeta {
  const url = `${site}${g.path}`;
  return {
    path: g.path,
    title: g.title,
    description: clip(g.desc),
    lastmod: data.updated,
    priority: '0.7',
    jsonLd: [
      crumbsLd(site, [{ name: t().crumbs.home, path: '/' }, { name: GUIDES_INDEX.nav, path: GUIDES_INDEX.path }, { name: g.nav, path: g.path }]),
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.desc,
        url,
        mainEntityOfPage: url,
        datePublished: g.published,
        inLanguage: 'en',
        image: `${site}/og.png`,
        author: ownerLd(site),
        publisher: ownerLd(site),
      },
    ],
  };
}

export function contactMeta(site: string): PageMeta {
  const x = tx().contact;
  return {
    path: '/contact',
    title: titled(x.nav),
    description: clip(`${x.desc} hi@f1-contracts.com`),
    lastmod: data.updated,
    priority: '0.3',
    jsonLd: [crumbsLd(site, [{ name: t().crumbs.home, path: '/' }, { name: x.nav, path: '/contact' }])],
  };
}
