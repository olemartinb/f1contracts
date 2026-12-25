// The texts used by tx() (src/i18n/extra.ts), loaded in the browser only on the grid builder: the home page's
// interactive grid does not use them.
import type { Lang } from '../index';
import { registerExtra } from '../extra';
import type { ExtraDict } from '../extra-en';

const LOADERS: Record<Exclude<Lang, 'en'>, () => Promise<{ default: ExtraDict }>> = {
  es: () => import('../extra-es'),
  pt: () => import('../extra-pt'),
  de: () => import('../extra-de'),
  nl: () => import('../extra-nl'),
  it: () => import('../extra-it'),
  fr: () => import('../extra-fr'),
};

export async function loadExtra(l: Lang) {
  if (l === 'en') return;
  registerExtra(l, (await LOADERS[l]()).default);
}
