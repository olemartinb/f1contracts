import { href, lang } from '../i18n';
import { NOT_FOUND_TEXT } from './notFoundText';
import { Page, PageTitle } from '../components/Shell';

export default function NotFound() {
  const x = NOT_FOUND_TEXT[lang()];
  return (
    <Page>
      <PageTitle main="404" outline={x.title} />
      <p className="mt-6 text-lg text-muted">{x.body}</p>
      <p className="mt-6">
        <a className="font-semibold text-flag underline-offset-4 hover:underline" href={href('/')}>
          {x.home}
        </a>
      </p>
    </Page>
  );
}
