// Page metadata and FAQs for the season archive, team facts, junior drivers and Latin America pages.
import { data, getTeam, gridDrivers } from './data';
import {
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
import { salaries, salariesUpdated, salarySeason, salaryTotal } from './data/salaries';
import { salaryMoney } from './money';
import { pastText, rumourText, t } from './i18n';
import { tx } from './i18n/extra';
import type { FaqItem } from './faq';
import { clip, crumbsLd, faqLd, titled, type PageMeta } from './seo';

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
    title: titled(x.meta.salariesTitle(salarySeason)),
    description: clip(x.meta.salariesDesc(salarySeason, tr.list(top))),
    lastmod: salariesUpdated,
    priority: '0.7',
    jsonLd: [crumbsLd(site, [{ name: tr.crumbs.home, path: '/' }, { name: x.crumbs.salaries, path: '/salaries' }]), faqLd(salariesFaq())],
  };
}
