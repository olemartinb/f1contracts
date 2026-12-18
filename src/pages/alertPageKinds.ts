import { tx } from '../i18n/extra';

export const ALERT_PAGES = ['check', 'confirm', 'done', 'unsubscribe', 'removed', 'error'] as const;
export type AlertPageKind = (typeof ALERT_PAGES)[number];

export function alertPageTitle(kind: AlertPageKind) {
  const a = tx().alerts;
  return {
    check: a.checkTitle,
    confirm: a.confirmTitle,
    done: a.doneTitle,
    unsubscribe: a.unsubTitle,
    removed: a.removedTitle,
    error: a.errorTitle,
  }[kind];
}
