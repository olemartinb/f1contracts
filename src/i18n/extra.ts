// Translations for the season archive, team facts, junior drivers, Latin America, rumours and grid
// builder pages. English is built in; other languages are registered by src/i18n/packs (all at once when
// pre-rendering, only the page's language in the browser).
import { lang, type Lang } from './index';
import en, { type ExtraDict } from './extra-en';

const EXTRA: Partial<Record<Lang, ExtraDict>> = { en };
export function registerExtra(l: Lang, x: ExtraDict) {
  EXTRA[l] = x;
}
export const tx = () => EXTRA[lang()] ?? en;
