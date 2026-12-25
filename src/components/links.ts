import { data } from '../data';
import { lang, t } from '../i18n';
import { tx } from '../i18n/extra';
import { GUIDES_INDEX } from '../pages/guide';

/** The overview pages: [English path, link text]. */
export function overviewLinks(): [string, string][] {
  const n = tx().nav;
  const f = t().footer;
  const y = data.nextSeason;
  return [
    ...(lang() === 'en' ? [[GUIDES_INDEX.path, GUIDES_INDEX.nav] as [string, string]] : []),
    ['/grid', f.grid(y)],
    ['/driver-market', f.market(y + 1)],
    ['/salaries', n.salaries],
    ['/reserve-drivers', n.reserves],
    ['/rookies', n.rookies],
    ['/juniors', n.juniors],
    ['/team-principals', n.principals],
    ['/rumours', tx().rumours.h1],
    ['/compare', n.compare],
    ['/latin-america', n.latam],
    ['/grid-builder', tx().builder.cta(y + 1).replace(' →', '')],
  ];
}
