// Language handling. Pages render one language at a time (pre-rendering is synchronous), so the
// current language is a module-level setting rather than React context.
import type { Change, Driver } from '../data';
import en, { type Dict } from './en';
import es from './es';
import pt from './pt';
import de from './de';
import nl from './nl';
import it from './it';
import fr from './fr';
import esContent from './content/es.json';
import ptContent from './content/pt.json';
import deContent from './content/de.json';
import nlContent from './content/nl.json';
import itContent from './content/it.json';
import frContent from './content/fr.json';

export type Lang = 'en' | 'es' | 'pt' | 'de' | 'nl' | 'it' | 'fr';

export const LANGS: { code: Lang; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'pt', name: 'Português' },
  { code: 'de', name: 'Deutsch' },
  { code: 'nl', name: 'Nederlands' },
  { code: 'it', name: 'Italiano' },
  { code: 'fr', name: 'Français' },
];

const DICTS: Record<Lang, Dict> = { en, es, pt, de, nl, it, fr };

interface Content {
  notes: Record<string, string>;
  changes: Record<string, string>;
  salary?: Record<string, { q: string; a: string }>;
  rumours?: Record<string, string>;
}
const CONTENT: Partial<Record<Lang, Content>> = { es: esContent, pt: ptContent, de: deContent, nl: nlContent, it: itContent, fr: frContent };

let current: Lang = 'en';

export const isLang = (s: string | null | undefined): s is Lang => LANGS.some((l) => l.code === s);
export function setLang(lang: Lang) {
  current = lang;
}
export const lang = () => current;
export const t = () => DICTS[current];

/** Prefix a site path with the current language: "/drivers/x" -> "/es/drivers/x", "/#grid" -> "/es#grid". */
export function href(path: string, to: Lang = current) {
  if (to === 'en') return path;
  const [p, hash] = path.split('#');
  const base = p === '/' || p === '' ? `/${to}` : `/${to}${p}`;
  return hash ? `${base}#${hash}` : base;
}

/** The same page in another language. `path` is the English (unprefixed) path. */
export const altHref = (path: string, to: Lang) => href(path, to);

export const changeKey = (c: Change) => `${c.date}|${c.driver ?? c.team ?? ''}`;

export const noteOf = (d: Driver) => CONTENT[current]?.notes[d.id] ?? d.note;
export const changeText = (c: Change) => CONTENT[current]?.changes[changeKey(c)] ?? c.text;

/** The driver's salary question and answer, translated, if the driver has one. */
export function salaryOf(d: Driver) {
  if (!d.salary) return undefined;
  const tr = CONTENT[current]?.salary?.[d.id];
  return { q: tr?.q ?? d.salary.q, a: tr?.a ?? d.salary.a, sources: d.salary.sources };
}

export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(t().locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatShortDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(t().locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function formatChangeDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d ?? 1, 12));
  return dt.toLocaleDateString(t().locale, {
    ...(d ? { day: 'numeric' } : {}),
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** A rumour's text in the current language. */
export const rumourText = (r: { id: string; text: string }) => CONTENT[current]?.rumours?.[r.id] ?? r.text;

/** Translations missing for a language, so the build can flag them. */
export function missingTranslations(drivers: Driver[], changes: Change[], rumourIds: string[] = []) {
  const missing: string[] = [];
  for (const l of LANGS) {
    const c = CONTENT[l.code];
    if (!c) continue;
    for (const d of drivers) if (!c.notes[d.id]) missing.push(`${l.code}: note for ${d.id}`);
    for (const d of drivers) if (d.salary && !c.salary?.[d.id]) missing.push(`${l.code}: salary for ${d.id}`);
    for (const ch of changes) if (!c.changes[changeKey(ch)]) missing.push(`${l.code}: change ${changeKey(ch)}`);
    for (const id of rumourIds) if (!c.rumours?.[id]) missing.push(`${l.code}: rumour ${id}`);
  }
  return missing;
}

let currentPath = '/';
/** The English (unprefixed) path of the page being rendered, for the language switcher and hreflang. */
export function setPath(path: string) {
  currentPath = path;
}
export const pagePath = () => currentPath;
