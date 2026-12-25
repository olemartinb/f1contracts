// Shared layout for the English-only articles under /guides.
import { formatDate, href, t } from '../i18n';
import { GUIDES, GUIDES_INDEX, type Guide } from '../pages/guide';
import { H2, Page, PageTitle } from './Shell';

export const guideLink = 'font-semibold text-flag underline-offset-4 hover:underline';

export function GuideList({ guides }: { guides: Guide[] }) {
  return (
    <ul className="space-y-4">
      {guides.map((g) => (
        <li key={g.path}>
          <a className={`tap ${guideLink}`} href={g.path}>{g.nav}</a>
          <p className="text-muted">{g.desc}</p>
        </li>
      ))}
    </ul>
  );
}

export function GuidesPage() {
  return (
    <Page more crumbs={[{ name: t().crumbs.home, href: '/' }, { name: GUIDES_INDEX.nav, href: GUIDES_INDEX.path }]}>
      <PageTitle main="F1 contract" outline="articles" />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{GUIDES_INDEX.desc}</p>
      <div className="mt-8 max-w-2xl leading-relaxed">
        <GuideList guides={GUIDES} />
      </div>
    </Page>
  );
}

export function GuideLayout({ guide, main, outline, sources, children }: { guide: Guide; main: string; outline: string; sources?: string[][]; children: React.ReactNode }) {
  return (
    <Page more crumbs={[{ name: t().crumbs.home, href: '/' }, { name: GUIDES_INDEX.nav, href: GUIDES_INDEX.path }, { name: guide.nav, href: guide.path }]}>
      <PageTitle main={main} outline={outline} />
      <p className="mt-4 text-sm text-muted">
        <time dateTime={guide.published}>{formatDate(guide.published)}</time> · <a className={guideLink} href={href('/about')}>Who runs F1 Contracts</a>
      </p>
      <div className="mt-6 max-w-2xl space-y-4 leading-relaxed text-muted [&_h2]:pt-8 [&_h2]:text-paint [&_strong]:text-paint">
        {children}
        {sources && (
          <>
            <H2>Sources</H2>
            <ul className="list-disc space-y-3 pl-5">
              {sources.map(([label, url]) => (
                <li key={url}>
                  <a className={guideLink} href={url} target="_blank" rel="noopener">{label}</a>
                </li>
              ))}
            </ul>
            <p>The driver examples link to pages with their own sources.</p>
          </>
        )}
        <H2>More articles</H2>
        <GuideList guides={GUIDES.filter((g) => g !== guide)} />
      </div>
    </Page>
  );
}
