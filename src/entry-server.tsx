import './i18n/packs/all';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import Privacy from './Privacy';
import DriverPage from './pages/DriverPage';
import { ChangesPage, DriversIndex, TeamPage, TeamsIndex } from './pages/OtherPages';
import MarketPage from './pages/MarketPage';
import { GridPage, OutOfContractPage } from './pages/GridPages';
import { JuniorsPage, LatamPage, RumoursPage, SeasonPage, SeasonsIndex } from './pages/HistoryPages';
import GridBuilderPage from './pages/GridBuilder';
import { FormerDriversIndex, PastDriverPage } from './pages/PastPages';
import { SalariesPage } from './pages/SalariesPage';
import { PrincipalPage, PrincipalsIndex, FormerPrincipalPage } from './pages/PrincipalPages';
import { CompareIndex, ComparePage } from './pages/ComparePages';
import { RookiesPage } from './pages/RookiesPage';
import { AboutPage } from './pages/AboutPage';
import { ContractsGuidePage } from './pages/ContractsGuidePage';
import { VerstappenClausePage } from './pages/VerstappenClausePage';
import { TeamChangesPage } from './pages/TeamChangesPage';
import { GuidesPage } from './components/GuideLayout';
import { OpenSeatsPage } from './pages/OpenSeatsPage';
import { GUIDE, OPEN_SEATS, TEAM_CHANGES, VERSTAPPEN_CLAUSE } from './pages/guide';
import { ContactPage } from './pages/ContactPage';
import NotFound from './pages/NotFound';
import { AlertPage } from './pages/AlertPages';
import { ALERT_PAGES, alertPageTitle } from './pages/alertPageKinds';
import { tx } from './i18n/extra';
import { notFoundTitle } from './pages/notFoundText';
import { formerPrincipals, principals } from './data/principals';
import { pairs } from './data/compare';
import { pastDrivers } from './data/past';
import { rumours, seasons } from './data/history';
import { ReservesPage } from './pages/ReservesPage';
import { formerPrincipalMeta, reservesMeta, builderMeta, aboutMeta, guideMeta, guidesIndexMeta, contactMeta, compareIndexMeta, compareMeta, rookiesMeta, formerIndexMeta, principalMeta, principalsMeta, salariesMeta, juniorsMeta, latamMeta, pastMeta, rumoursMeta, seasonMeta, seasonsIndexMeta } from './seo-extra';
import { adsense } from './config';
import { searchIndex } from './search/data';
import { changes, data, driverById, driverPath, teamById, teamPath } from './data';
import { changeKey, changeText, formatChangeDate, href, LANGS, missingTranslations, setLang, setPath, t, type Lang } from './i18n';
import {
  changesMeta,
  driverMeta,
  driversIndexMeta,
  gridMeta,
  homeMeta,
  marketMeta,
  oocMeta,
  privacyMeta,
  teamMeta,
  teamsIndexMeta,
  YEARS_OUT,
  type PageMeta,
} from './seo';

export { adsense, LANGS };

export interface RenderedPage extends PageMeta {
  lang: Lang;
  /** Final URL path including the language prefix. */
  url: string;
  html: string;
  /** Client app for interactive pages (home, grid builder); the rest ship as plain HTML. */
  hydrate: 'home' | 'builder' | false;
  /** English paths of translated versions (all languages), or none for English-only pages. */
  translated: boolean;
}

const html = (node: React.ReactNode) => renderToString(<StrictMode>{node}</StrictMode>);

/** Pages with a client app name are hydrated in the browser by src/main.tsx. */
type PageDef = { meta: (site: string) => PageMeta; node: () => React.ReactNode; hydrate?: 'home' | 'builder' };

function pageDefs(): PageDef[] {
  return [
    { meta: homeMeta, node: () => <App />, hydrate: 'home' },
    ...data.drivers.map((d) => ({ meta: (s: string) => driverMeta(s, d), node: () => <DriverPage driver={d} /> })),
    ...data.teams.map((tm) => ({ meta: (s: string) => teamMeta(s, tm), node: () => <TeamPage team={tm} /> })),
    { meta: driversIndexMeta, node: () => <DriversIndex /> },
    { meta: formerIndexMeta, node: () => <FormerDriversIndex /> },
    ...pastDrivers.map((p) => ({ meta: (s: string) => pastMeta(s, p), node: () => <PastDriverPage driver={p} /> })),
    { meta: salariesMeta, node: () => <SalariesPage /> },
    { meta: principalsMeta, node: () => <PrincipalsIndex /> },
    ...principals.map((p) => ({ meta: (s: string) => principalMeta(s, p), node: () => <PrincipalPage principal={p} /> })),
    ...formerPrincipals.map((p) => ({ meta: (s: string) => formerPrincipalMeta(s, p), node: () => <FormerPrincipalPage principal={p} /> })),
    { meta: reservesMeta, node: () => <ReservesPage /> },
    { meta: compareIndexMeta, node: () => <CompareIndex /> },
    { meta: rookiesMeta, node: () => <RookiesPage /> },
    ...pairs.map((p) => ({ meta: (s: string) => compareMeta(s, p), node: () => <ComparePage pair={p} /> })),
    { meta: teamsIndexMeta, node: () => <TeamsIndex /> },
    { meta: marketMeta, node: () => <MarketPage /> },
    { meta: gridMeta, node: () => <GridPage /> },
    ...YEARS_OUT.map((y) => ({ meta: (s: string) => oocMeta(s, y), node: () => <OutOfContractPage year={y} /> })),
    { meta: changesMeta, node: () => <ChangesPage /> },
    { meta: seasonsIndexMeta, node: () => <SeasonsIndex /> },
    ...seasons.map((se) => ({ meta: (s: string) => seasonMeta(s, se), node: () => <SeasonPage season={se} /> })),
    { meta: juniorsMeta, node: () => <JuniorsPage /> },
    { meta: latamMeta, node: () => <LatamPage /> },
    { meta: rumoursMeta, node: () => <RumoursPage /> },
    { meta: builderMeta, node: () => <GridBuilderPage />, hydrate: 'builder' },
    { meta: aboutMeta, node: () => <AboutPage /> },
    { meta: contactMeta, node: () => <ContactPage /> },
  ];
}

function renderIn(lang: Lang, def: PageDef, site: string, translated: boolean): RenderedPage {
  setLang(lang);
  const meta = def.meta(site);
  // The language switcher links to this page in each language; English-only pages link to each language's home page.
  setPath(translated ? meta.path : '/');
  return { ...meta, lang, url: href(meta.path), html: html(def.node()), hydrate: def.hydrate ?? false, translated };
}

export function pages(site: string): RenderedPage[] {
  const out: RenderedPage[] = [];
  for (const l of LANGS) for (const def of pageDefs()) out.push(renderIn(l.code, def, site, true));
  out.push(renderIn('en', { meta: (s) => guideMeta(s, GUIDE), node: () => <ContractsGuidePage /> }, site, false));
  out.push(renderIn('en', { meta: guidesIndexMeta, node: () => <GuidesPage /> }, site, false));
  out.push(renderIn('en', { meta: (s) => guideMeta(s, OPEN_SEATS), node: () => <OpenSeatsPage /> }, site, false));
  out.push(renderIn('en', { meta: (s) => guideMeta(s, TEAM_CHANGES), node: () => <TeamChangesPage /> }, site, false));
  out.push(renderIn('en', { meta: (s) => guideMeta(s, VERSTAPPEN_CLAUSE), node: () => <VerstappenClausePage /> }, site, false));
  out.push(renderIn('en', { meta: () => privacyMeta(), node: () => <Privacy /> }, site, false));
  setLang('en');
  return out;
}

/** Not-found pages, one per language (dist/404.html, dist/<lang>/404.html). */
export function notFoundPages() {
  const out = LANGS.map((l) => {
    setLang(l.code);
    setPath('/');
    return { lang: l.code, url: href('/404.html'), title: `${notFoundTitle()} | F1 Contracts`, html: html(<NotFound />) };
  });
  setLang('en');
  return out;
}

/** The site search's index, one per language. */
export function searchIndexes() {
  const out = LANGS.map((l) => {
    setLang(l.code);
    return { url: href('/search-index.json'), index: searchIndex() };
  });
  setLang('en');
  return out;
}

/** Email alert status pages, one per kind and language (dist/<lang>/alerts/<kind>/index.html). */
export function alertPages() {
  const out = [];
  for (const l of LANGS) {
    setLang(l.code);
    setPath('/');
    for (const kind of ALERT_PAGES) {
      out.push({ lang: l.code, url: href(`/alerts/${kind}`), title: `${alertPageTitle(kind)} | F1 Contracts`, html: html(<AlertPage kind={kind} />) });
    }
  }
  setLang('en');
  return out;
}

/**
 * Everything the Worker needs to send alert emails (written to worker/alerts.generated.js): translated strings
 * ("{x}" marks a value), the topics people can follow and every contract change with its text in each language.
 */
export function alertData(site: string) {
  const X = '{x}';
  const strings: Record<string, Record<string, string>> = {};
  const topics: Record<string, { name: Record<string, string>; phrase: Record<string, string> }> = {};
  const topic = (id: string, lang: Lang, name: string, phrase: string) => {
    topics[id] ??= { name: {}, phrase: {} };
    topics[id].name[lang] = name;
    topics[id].phrase[lang] = phrase;
  };
  for (const l of LANGS) {
    setLang(l.code);
    const a = tx().alerts;
    strings[l.code] = {
      prefix: href('/') === '/' ? '' : href('/'),
      confirmSubject: a.confirmSubject,
      confirmIntro: a.confirmIntro(X),
      confirmIgnore: a.confirmIgnore,
      confirmButton: a.confirmButton,
      updateSubject: a.updateSubject(X),
      updatesSubject: a.updatesSubject(X as unknown as number),
      readMore: a.readMore,
      source: a.source,
      why: a.why(X),
      stopTopic: a.stopTopic(X),
      stopAll: a.stopAll,
    };
    topic('all', l.code, 'F1', a.topicAll);
    for (const d of data.drivers) topic(`driver:${d.id}`, l.code, d.name, a.topicDriver(d.name));
    for (const tm of data.teams) topic(`team:${tm.id}`, l.code, tm.name, a.topicTeam(tm.name));
  }
  const pastName = new Map(pastDrivers.map((p) => [p.id, p.name]));
  const list = changes.map((c) => {
    const driver = c.driver ? driverById.get(c.driver) : undefined;
    const team = c.team ? teamById.get(c.team) : driver ? teamById.get(driver.team) : undefined;
    const path = driver ? driverPath(driver) : c.driver && pastName.has(c.driver) ? `/drivers/${c.driver}` : team ? teamPath(team) : '/changes';
    const text: Record<string, string> = {};
    const date: Record<string, string> = {};
    const url: Record<string, string> = {};
    for (const l of LANGS) {
      setLang(l.code);
      text[l.code] = changeText(c);
      date[l.code] = formatChangeDate(c.date);
      url[l.code] = site + href(path);
    }
    return {
      key: changeKey(c),
      date: c.date,
      name: driver?.name ?? (c.driver ? pastName.get(c.driver) : undefined) ?? team?.name ?? 'F1',
      topics: ['all', ...(c.driver ? [`driver:${c.driver}`] : []), ...(team ? [`team:${team.id}`] : [])],
      text,
      dateText: date,
      url,
      source: c.source,
    };
  });
  setLang('en');
  return { site, langs: LANGS.map((l) => l.code), strings, topics, changes: list };
}

export const htmlLang = (lang: Lang) => {
  setLang(lang);
  const locale = t().locale;
  setLang('en');
  return locale;
};

export const missing = () => missingTranslations(data.drivers, changes, rumours.map((r) => r.id), pastDrivers);

/** Items for the /changes.xml RSS feed (English), newest first. */
export function feedItems(site: string) {
  return changes.slice(0, 50).map((c) => {
    const driver = c.driver ? driverById.get(c.driver) : undefined;
    const team = c.team ? teamById.get(c.team) : undefined;
    const path = driver ? driverPath(driver) : team ? teamPath(team) : '/changes';
    const [y, m, d] = c.date.split('-').map(Number);
    return {
      title: c.text,
      link: `${site}${path}`,
      guid: `${site}/changes#${c.date}-${c.driver ?? c.team ?? 'news'}`,
      pubDate: new Date(Date.UTC(y, m - 1, d ?? 1, 12)).toUTCString(),
      description: `${c.text} Source: ${c.source.label} (${c.source.url})`,
    };
  });
}
