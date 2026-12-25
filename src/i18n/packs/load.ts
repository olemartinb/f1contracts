// In the browser, load only the page's language as its own chunk before hydrating (src/main.tsx).
import type { Lang } from '../index';
import { registerPack, type Pack } from './register';

type Translated = Exclude<Lang, 'en'>;
const LOADERS: Record<Translated, () => Promise<{ default: Pack }>> = {
  es: () => import('./es'),
  pt: () => import('./pt'),
  de: () => import('./de'),
  nl: () => import('./nl'),
  it: () => import('./it'),
  fr: () => import('./fr'),
};

export async function loadLang(l: Lang) {
  if (l === 'en') return;
  registerPack(l, (await LOADERS[l]()).default);
}
