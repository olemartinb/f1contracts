import { href } from '../i18n';
import { tx } from '../i18n/extra';
import { Page, PageTitle } from '../components/Shell';
import { alertPageTitle, type AlertPageKind } from './alertPageKinds';

/**
 * Status pages for email alerts, served by the Worker (dist/<lang>/alerts/<kind>/index.html, not in the sitemap).
 * "confirm" and "unsubscribe" hold the placeholder __TOKEN__, which the Worker replaces with the link's token,
 * so a click in the email shows a button instead of acting at once (mail scanners open links too).
 */
const button = 'bg-flag px-4 py-2 font-semibold text-tar hover:opacity-90';
const secondary = 'border-2 border-line px-4 py-2 font-semibold hover:border-paint';

export function AlertPage({ kind }: { kind: AlertPageKind }) {
  const a = tx().alerts;
  const body = {
    check: a.checkBody,
    confirm: a.confirmBody,
    done: a.doneBody,
    unsubscribe: a.unsubBody,
    removed: a.removedBody,
    error: a.errorBody,
  }[kind];
  return (
    <Page>
      <PageTitle main={alertPageTitle(kind)} outline="F1 Contracts" />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{body}</p>
      {kind === 'confirm' && (
        <form method="post" action="/api/alerts/confirm" className="mt-6">
          <input type="hidden" name="t" value="__TOKEN__" />
          <button type="submit" className={button}>
            {a.confirmButton}
          </button>
        </form>
      )}
      {kind === 'unsubscribe' && (
        <div className="mt-6 flex flex-wrap gap-3">
          <form method="post" action="/api/alerts/unsubscribe?scope=one">
            <input type="hidden" name="t" value="__TOKEN__" />
            <button type="submit" className={button}>
              {a.unsubOne}
            </button>
          </form>
          <form method="post" action="/api/alerts/unsubscribe?scope=all">
            <input type="hidden" name="t" value="__TOKEN__" />
            <button type="submit" className={secondary}>
              {a.unsubAll}
            </button>
          </form>
        </div>
      )}
      <p className="mt-8">
        <a className="font-semibold text-flag underline-offset-4 hover:underline" href={href('/')}>
          {a.home}
        </a>
      </p>
    </Page>
  );
}
