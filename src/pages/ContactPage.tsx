import { t } from '../i18n';
import { tx } from '../i18n/extra';
import { Page, PageTitle } from '../components/Shell';

export const CONTACT_EMAIL = 'hi@f1-contracts.com';

export function ContactPage() {
  const x = tx().contact;
  return (
    <Page crumbs={[{ name: t().crumbs.home, href: '/' }, { name: x.nav, href: '/contact' }]}>
      <PageTitle main={x.nav} outline="F1 Contracts" />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{x.lede}</p>
      <p className="mt-6">
        <a className="font-cond text-3xl font-black italic text-flag underline-offset-4 hover:underline sm:text-4xl" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
      </p>
      <p className="mt-6 max-w-2xl leading-relaxed text-muted">{x.corrections}</p>
    </Page>
  );
}
