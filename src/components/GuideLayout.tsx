// Shared layout for the English-only articles under /guides.
import { formatDate, href, t } from '../i18n';
import type { Guide } from '../pages/guide';
import { H2, Page, PageTitle } from './Shell';

export const guideLink = 'font-semibold text-flag underline-offset-4 hover:underline';

export function GuideLayout({ guide, main, outline, sources, children }: { guide: Guide; main: string; outline: string; sources: string[][]; children: React.ReactNode }) {
  return (
    <Page more crumbs={[{ name: t().crumbs.home, href: '/' }, { name: guide.nav, href: guide.path }]}>
      <PageTitle main={main} outline={outline} />
      <p className="mt-4 text-sm text-muted">
        <time dateTime={guide.published}>{formatDate(guide.published)}</time> · <a className={guideLink} href={href('/about')}>Who runs F1 Contracts</a>
      </p>
      <div className="mt-6 max-w-2xl space-y-4 leading-relaxed text-muted [&_h2]:pt-8 [&_h2]:text-paint [&_strong]:text-paint">
        {children}
        <H2>Sources</H2>
        <ul className="list-disc space-y-2 pl-5">
          {sources.map(([label, url]) => (
            <li key={url}>
              <a className={guideLink} href={url} target="_blank" rel="noopener">{label}</a>
            </li>
          ))}
        </ul>
        <p>The driver examples link to pages with their own sources.</p>
      </div>
    </Page>
  );
}
