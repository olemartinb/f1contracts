import { tx } from '../i18n/extra';
import { ChevronRight, Search } from 'lucide-react';
import { data, teamPath } from '../data';
import { formatDate, href, LANGS, lang, pagePath, t } from '../i18n';
import { YEARS_OUT } from './cells';
import { overviewLinks } from './links';
import { GUIDES_INDEX } from '../pages/guide';

export function Logo() {
  return (
    <a href={href('/')} className="inline-flex min-h-[44px] items-center font-cond text-xl font-black uppercase italic tracking-tight sm:text-2xl">
      F1<span className="px-0.5 text-flag">/</span>Contracts
    </a>
  );
}

/** Opens the site search (src/search/client.ts). Without JavaScript it is a link to the list of drivers. */
export function SearchLink({ big }: { big?: boolean }) {
  const s = tx().search;
  return (
    <a
      href={href('/drivers')}
      data-search={s.label}
      data-close={s.close}
      data-index={href('/search-index.json')}
      aria-haspopup="dialog"
      className={
        big
          ? 'flex min-h-[52px] max-w-xl items-center gap-3 border-2 border-edge bg-tar px-4 py-2 text-base text-muted hover:border-paint hover:text-paint sm:text-lg'
          : 'inline-flex h-11 shrink-0 items-center gap-2 text-sm font-semibold hover:text-flag'
      }
    >
      <Search className="h-5 w-5 shrink-0 text-flag" aria-hidden />
      {big ? s.label : s.button}
    </a>
  );
}

/**
 * Phones: a sticky bar with logo and search, and a row of links under it that scrolls away with the page.
 * From sm up everything is one sticky bar (the header is `contents` on phones so its first row can stick).
 */
export function SiteHeader() {
  const n = t().nav;
  const here = pagePath();
  const link = (path: string, label: string) => (
    <a
      className="flex h-11 items-center whitespace-nowrap hover:text-paint aria-[current=page]:text-paint aria-[current=page]:underline aria-[current=page]:decoration-flag aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
      href={href(path)}
      aria-current={here === path ? 'page' : undefined}
    >
      {label}
    </a>
  );
  return (
    <header className="contents sm:sticky sm:top-0 sm:z-40 sm:block sm:border-b sm:border-line sm:bg-tar/90 sm:backdrop-blur">
      <div className="contents sm:mx-auto sm:flex sm:h-14 sm:max-w-6xl sm:items-center sm:gap-6 sm:px-6">
        <div className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-line bg-tar/90 px-4 backdrop-blur sm:contents">
          <Logo />
          <span className="flex sm:order-last">
            <SearchLink />
          </span>
        </div>
        <nav
          aria-label={t().a11y.mainNav}
          className="flex justify-between gap-3 overflow-x-auto border-b border-line px-4 text-sm font-semibold text-muted sm:ml-auto sm:gap-6 sm:overflow-visible sm:border-0 sm:px-0"
        >
          {link('/grid', n.grid)}
          {link('/driver-market', n.market)}
          {link('/teams', n.teams)}
          {link('/salaries', tx().crumbs.salaries)}
          {link('/changes', n.changes)}
        </nav>
      </div>
    </header>
  );
}

export function LanguageSwitcher() {
  const here = pagePath();
  return (
    <nav aria-label={t().footer.language}>
      <p className="mb-3 font-body text-xs font-bold uppercase tracking-[0.2em] text-paint">{t().footer.language}</p>
      <ul className="flex flex-wrap gap-2">
        {LANGS.map((l) => (
          <li key={l.code}>
            <a
              href={href(here, l.code)}
              hrefLang={l.code}
              lang={l.code}
              aria-current={l.code === lang() ? 'true' : undefined}
              className={`inline-block border-2 px-3 py-2 text-sm font-semibold ${
                l.code === lang() ? 'border-paint text-paint' : 'border-line hover:border-paint hover:text-paint'
              }`}
            >
              {l.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const f = t().footer;
  return (
    <footer className="start-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm text-muted sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-8">
          <div>
            <Logo />
            <p className="mt-4 max-w-md leading-relaxed">{f.disclaimer(formatDate(data.updated))}</p>
          </div>
          <LanguageSwitcher />
        </div>
        <nav aria-label={f.teams}>
          <p className="mb-3 font-body text-xs font-bold uppercase tracking-[0.2em] text-paint">{f.teams}</p>
          <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-1">
            {data.teams.map((team) => (
              <li key={team.id}>
                <a className="block py-2 hover:text-paint" href={href(teamPath(team))}>
                  {team.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={f.site}>
          <p className="mb-3 font-body text-xs font-bold uppercase tracking-[0.2em] text-paint">{f.site}</p>
          <ul>
            <li><a className="block py-2 hover:text-paint" href={href('/grid')}>{f.grid(data.nextSeason)}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/driver-market')}>{f.market(data.nextSeason + 1)}</a></li>
            <li className="py-2">
              {f.outOfContract}:{' '}
              {YEARS_OUT.map((y, i) => (
                <span key={y}>
                  {i > 0 && ' · '}
                  <a className="inline-block px-1 py-2 -my-2 hover:text-paint" href={href(`/out-of-contract/${y}`)}>{y}</a>
                </span>
              ))}
            </li>
            <li><a className="block py-2 hover:text-paint" href={href('/drivers')}>{f.allDrivers}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/teams')}>{f.allTeams}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/changes')}>{f.changes}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/rumours')}>{tx().rumours.h1}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/grid-builder')}>{tx().builder.cta(data.nextSeason + 1).replace(' →', '')}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/seasons')}>{tx().nav.seasons}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/juniors')}>{tx().nav.juniors}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/latin-america')}>{tx().nav.latam}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/drivers/former')}>{tx().nav.former}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/salaries')}>{tx().nav.salaries}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/team-principals')}>{tx().nav.principals}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/reserve-drivers')}>{tx().nav.reserves}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/compare')}>{tx().nav.compare}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/rookies')}>{tx().nav.rookies}</a></li>
            <li><a className="block py-2 hover:text-paint" href="/changes.xml">{f.rss}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/#faq')}>{f.faq}</a></li>
            {lang() === 'en' && <li><a className="block py-2 hover:text-paint" href={GUIDES_INDEX.path}>{GUIDES_INDEX.nav}</a></li>}
            <li><a className="block py-2 hover:text-paint" href={href('/about')}>{tx().about.nav}</a></li>
            <li><a className="block py-2 hover:text-paint" href={href('/contact')}>{tx().contact.nav}</a></li>
            <li><a className="block py-2 hover:text-paint" href="/privacy">{f.privacy}</a></li>
            <li><a className="block py-2 hover:text-paint" href="https://www.football-contracts.com/">Premier League contracts</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}

export interface Crumb {
  name: string;
  href: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label={t().a11y.breadcrumb} className="mb-5 text-sm text-muted sm:mb-6">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((c, i) => (
          <li key={c.href} className="flex min-h-[32px] items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden />}
            {i < items.length - 1 ? (
              <a className="py-2 hover:text-paint" href={href(c.href)}>
                {c.name}
              </a>
            ) : (
              <span aria-current="page" className="text-paint">
                {c.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Links between the overview pages, so visitors and search engines find them outside the footer. */
export function MoreLinks() {
  return (
    <ul className="flex flex-wrap gap-2">
      {overviewLinks()
        .filter(([path]) => path !== pagePath())
        .map(([path, label]) => (
          <li key={path}>
            <a href={href(path)} className="inline-block border-2 border-line px-3 py-2.5 text-sm font-semibold hover:border-paint">
              {label}
            </a>
          </li>
        ))}
    </ul>
  );
}

/** Layout for every page except the home page. Crumb hrefs are English paths; they get the language prefix here. */
export function Page({ crumbs, more, children }: { crumbs?: Crumb[]; more?: boolean; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-tar text-paint antialiased">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-flag focus:px-3 focus:py-2 focus:text-tar"
      >
        {t().a11y.skip}
      </a>
      <SiteHeader />
      <main id="content" className="tarmac scroll-mt-14">
        <div className="mx-auto max-w-4xl px-4 pb-20 pt-6 sm:px-6 sm:pt-14">
          {crumbs && <Breadcrumbs items={crumbs} />}
          {children}
          {more && (
            <>
              <H2>{tx().more(data.nextSeason)}</H2>
              <MoreLinks />
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 font-body text-xs font-bold uppercase tracking-[0.2em] text-flag">{children}</p>;
}

export function H2({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-4 mt-14 scroll-mt-20 font-cond text-3xl font-black uppercase italic leading-none sm:text-4xl">
      {children}
    </h2>
  );
}

export function PageTitle({ main, outline }: { main: React.ReactNode; outline: React.ReactNode }) {
  return (
    <h1 className="text-balance break-words font-cond text-5xl font-black uppercase italic leading-[0.88] tracking-tight sm:text-7xl">
      {main}
      <span className="outline-text block">{outline}</span>
    </h1>
  );
}
