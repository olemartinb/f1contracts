import { t } from '../i18n';
import { tx } from '../i18n/extra';
import { H2, Page, PageTitle } from '../components/Shell';
import { CONTACT_EMAIL } from './ContactPage';
import { OWNER } from '../config';

export function AboutPage() {
  const x = tx().about;
  const link = 'font-semibold text-flag hover:underline';
  const body = 'max-w-2xl leading-relaxed text-muted';
  return (
    <Page crumbs={[{ name: t().crumbs.home, href: '/' }, { name: x.nav, href: '/about' }]}>
      <PageTitle main={x.nav} outline="F1 Contracts" />
      <div className="mt-8 flex max-w-2xl flex-col gap-5 sm:flex-row sm:items-start">
        <img src={OWNER.photo} alt={x.photoAlt} width={112} height={112} className="h-28 w-28 shrink-0 border-2 border-line object-cover" />
        <div>
          <p className="text-lg font-semibold leading-relaxed">{x.hi}</p>
          <p className="mt-3 leading-relaxed text-muted">{x.story}</p>
          <p className="mt-3">
            <a className={link} href={OWNER.github} target="_blank" rel="me noopener">
              GitHub
            </a>
          </p>
        </div>
      </div>
      <H2>{x.siteH}</H2>
      <p className={body}>{x.site}</p>
      <H2>{x.checkH}</H2>
      <ul className={`${body} list-disc space-y-2 pl-5`}>
        {x.checks.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <H2>{x.aiH}</H2>
      <p className={body}>{x.ai}</p>
      <H2>{x.indieH}</H2>
      <p className={body}>{x.indie}</p>
      <H2>{x.writeH}</H2>
      <p className={body}>
        {x.write}{' '}
        <a className={link} href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
      </p>
    </Page>
  );
}
