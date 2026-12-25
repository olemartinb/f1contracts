// /rookies: next season's rookies, drivers in their second season, juniors next in line and rookies by season.
import { data, driverPath, teamById } from '../data';
import { currentDriver, juniors } from '../data/history';
import { pastByName, pastPath } from '../data/past';
import { nextRookies, rookiesBySeason, secondSeason } from '../data/rookies';
import { href, t } from '../i18n';
import { tx } from '../i18n/extra';
import { DriverCard } from '../components/DriverCard';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { rookiesFaq, rookiesFrom } from '../seo-extra';
import { Faq } from './DriverPage';

function NameLink({ name }: { name: string }) {
  const d = currentDriver(name);
  const p = d ? undefined : pastByName.get(name);
  const path = d ? driverPath(d) : p ? pastPath(p) : undefined;
  return path ? (
    <a href={href(path)} className="inline-block py-1.5 font-semibold hover:text-flag">
      {name}
    </a>
  ) : (
    <span className="inline-block py-1.5 font-semibold">{name}</span>
  );
}

export function RookiesPage() {
  const tr = t();
  const x = tx();
  const r = x.rookies;
  const y = data.nextSeason;
  const next = nextRookies();
  const second = secondSeason();
  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.rookies, href: '/rookies' }]}>
      <Eyebrow>{r.eyebrow}</Eyebrow>
      <PageTitle main={r.h1} outline={r.h1b(y)} />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{r.lede(y, rookiesFrom())}</p>

      <H2>{r.nextTitle(y)}</H2>
      {next.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {next.map((d) => (
            <DriverCard key={d.id} driver={d} />
          ))}
        </div>
      ) : (
        <p className="text-muted">{r.nextNone(y)}</p>
      )}

      {second.length > 0 && (
        <>
          <H2>{r.secondTitle(y)}</H2>
          <div className="grid gap-3 sm:grid-cols-2">
            {second.map((d) => (
              <DriverCard key={d.id} driver={d} />
            ))}
          </div>
        </>
      )}

      {juniors.length > 0 && (
        <>
          <H2>{r.juniorsTitle}</H2>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">{r.juniorsLede(y)}</p>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {juniors.map((j) => (
              <li key={j.name} className="flex items-baseline justify-between gap-3 border-b border-line py-2">
                <span className="font-semibold">{j.name}</span>
                <span className="text-right text-sm text-muted">
                  {j.series === 'reserve' ? x.juniors.reserve : j.series}
                  {j.seriesTeam && ` · ${j.seriesTeam}`}
                  {teamById.get(j.academy) && ` · ${x.juniors.academy(teamById.get(j.academy)!.name)}`}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4">
            <a href={href('/juniors')} className="tap font-semibold text-flag hover:underline">
              {r.juniorsLink}
            </a>
          </p>
        </>
      )}

      <H2>{r.bySeasonTitle}</H2>
      <table className="w-full border-collapse border-2 border-line text-left">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="w-24 px-3 py-3 sm:px-4">{r.colSeason}</th>
            <th scope="col" className="px-3 py-3 sm:px-4">{r.colRookies}</th>
          </tr>
        </thead>
        <tbody>
          {rookiesBySeason().map((s) => (
            <tr key={s.year} className="border-b border-line align-top">
              <th scope="row" className="relative px-3 py-3 font-cond text-lg font-black italic tabular-nums sm:px-4">
                {s.year < data.nextSeason ? (
                  <a href={href(`/seasons/${s.year}`)} className="stretch hover:text-flag">
                    {s.year}
                  </a>
                ) : (
                  s.year
                )}
              </th>
              <td className="px-3 py-3 sm:px-4">
                {s.names.length ? (
                  <span className="-my-1.5 flex flex-wrap gap-x-4">
                    {s.names.map((n) => (
                      <NameLink key={n} name={n} />
                    ))}
                  </span>
                ) : (
                  <span className="text-muted">{r.noneSeason}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-muted">{r.note}</p>

      <H2>{tr.driver.questions}</H2>
      <Faq items={rookiesFaq()} />
    </Page>
  );
}
