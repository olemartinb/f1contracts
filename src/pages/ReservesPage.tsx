// /reserve-drivers: every team's reserve driver for next season (src/data/reserves.json).
import { ArrowUpRight } from 'lucide-react';
import { data, teamPath } from '../data';
import { reserveOf, reservesConfirmed, reservesUpdated } from '../data/reserves';
import { formatDate, href, t } from '../i18n';
import { tx } from '../i18n/extra';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { reservesFaq } from '../seo-extra';
import { Faq } from './DriverPage';

export function ReservesPage() {
  const tr = t();
  const x = tx();
  const r = x.reserves;
  const y = data.nextSeason;
  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.reserves, href: '/reserve-drivers' }]}>
      <Eyebrow>{r.eyebrow}</Eyebrow>
      <PageTitle main={r.h1} outline={r.h1b(y)} />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{r.lede(y, reservesConfirmed().length, data.teams.length)}</p>
      <p className="mt-2 text-sm text-muted">
        <time dateTime={reservesUpdated}>{tr.updatedOn(formatDate(reservesUpdated))}</time>
      </p>

      <table className="mt-10 w-full border-collapse border-2 border-line text-left">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="px-3 py-3 sm:px-4">{x.bosses.colTeam}</th>
            <th scope="col" className="px-3 py-3 sm:px-4">{x.team.reserve}</th>
          </tr>
        </thead>
        <tbody>
          {data.teams.map((team) => {
            const row = reserveOf(team.id);
            if (!row) return null;
            const confirmed = row.season >= y && row.drivers.length > 0;
            return (
              <tr key={team.id} className="border-b border-line align-top">
                <th scope="row" className="relative border-l-4 px-3 py-3 font-semibold sm:px-4" style={{ borderLeftColor: team.color }}>
                  <a href={href(teamPath(team))} className="stretch hover:text-flag">
                    {team.name}
                  </a>
                </th>
                <td className="px-3 py-3 sm:px-4">
                  <span className={`font-cond text-lg font-black uppercase italic leading-tight ${confirmed ? '' : 'text-muted'}`}>
                    {row.drivers.length ? tr.list(row.drivers) : x.team.reserveNone}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                    <span>{row.season >= y ? row.drivers.length > 0 && r.confirmed(y) : x.team.reserveOld(row.season, y)}</span>
                    {row.sources.map((s) => (
                      <a key={s.url} href={s.url} target="_blank" rel="noopener" className="inline-flex min-h-[32px] items-center gap-0.5 font-semibold text-flag hover:underline">
                        {s.label}
                        <ArrowUpRight className="h-3 w-3" aria-hidden />
                      </a>
                    ))}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <H2>{tr.driver.questions}</H2>
      <Faq items={reservesFaq()} />
    </Page>
  );
}
