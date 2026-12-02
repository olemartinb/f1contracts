// Formats a reported salary (US$ millions) in the page's language, e.g. "$70 million" or "0,5–1 Mio. US-Dollar".
import type { Salary } from './data/salaries';
import { t } from './i18n';
import { tx } from './i18n/extra';

export function salaryMoney(s: Pick<Salary, 'min' | 'max'>): string {
  const nf = new Intl.NumberFormat(t().locale, { maximumFractionDigits: 1 });
  return tx().salaries.money(s.max ? `${nf.format(s.min)}–${nf.format(s.max)}` : nf.format(s.min));
}
