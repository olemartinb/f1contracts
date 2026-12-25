import { data, driverPath, getTeam, gridDrivers, teamPath } from '../data';
import { href, t } from '../i18n';
import { DriverCard } from '../components/DriverCard';
import { Flag } from '../components/Grid';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { endingAfter, gridChangeLines, gridFaq, oocFaq, outAfterNext } from '../seo';
import { pairPath, pairs } from '../data/compare';
import { principalOfTeam, principalPath } from '../data/principals';
import { tx } from '../i18n/extra';
import { Faq } from './DriverPage';
import { YearLinks } from './MarketPage';
import { textColor } from '../color';

/** Team principal and teammate comparison links under a team's name in the grid table. */
function TeamExtras({ teamId }: { teamId: string }) {
  const x = tx();
  const boss = principalOfTeam(teamId);
  const pair = pairs.find((p) => p.team.id === teamId);
  if (!boss && !pair) return null;
  return (
    <span className="flex flex-wrap items-center gap-x-4 text-sm font-normal text-muted">
      {boss && (
        <span>
          {boss.title === 'advisor' ? x.team.advisor : boss.title === 'interim' ? x.team.interim : x.team.principal}:{' '}
          <a href={href(principalPath(boss))} className="inline-block py-1.5 font-semibold text-paint hover:text-flag">
            {boss.name}
          </a>
          {boss.successor && (
            <>
              {' '}
              ({boss.successor.confirmed
                ? x.team.nextPrincipal(boss.successor.name, boss.successor.season)
                : x.team.nextPrincipalReported(boss.successor.name, boss.successor.season)})
            </>
          )}
        </span>
      )}
      {pair && (
        <a href={href(pairPath(pair))} className="inline-block py-1.5 font-semibold text-flag hover:underline">
          {x.gridMore.compare} →
        </a>
      )}
    </span>
  );
}

/** /grid: the confirmed line-up for next season as a table. */
export function GridPage() {
  const tr = t();
  const g = tr.gridPage;
  const y = data.nextSeason;
  const changeLines = gridChangeLines();
  const out = outAfterNext;
  return (
    <Page more
      crumbs={[
        { name: tr.crumbs.home, href: '/' },
        { name: tr.crumbs.grid(y), href: '/grid' },
      ]}
    >
      <Eyebrow>{g.eyebrow}</Eyebrow>
      <PageTitle main={g.h1(y)} outline={g.h1b} />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{g.lede(y)}</p>

      <table className="mt-10 w-full border-collapse border-2 border-line text-left">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="px-4 py-3">{g.colDriver}</th>
            <th scope="col" className="px-4 py-3 text-right">{g.colUntil}</th>
          </tr>
        </thead>
        {data.teams.map((team) => (
          <tbody key={team.id} className="border-b border-line">
            <tr>
              <th scope="colgroup" colSpan={2} className="border-l-4 px-4 pb-1 pt-4" style={{ borderLeftColor: team.color }}>
                <a href={href(teamPath(team))} className="block font-cond text-xl font-black uppercase italic hover:text-flag">
                  {team.name}
                </a>
                <TeamExtras teamId={team.id} />
              </th>
            </tr>
            {gridDrivers
              .filter((d) => d.team === team.id)
              .map((d) => (
                <tr key={d.id}>
                  <td className="relative border-l-4 px-4 py-2.5" style={{ borderLeftColor: team.color }}>
                    <span className="flex items-center gap-x-2">
                      <span className="w-7 shrink-0 text-right font-cond text-xl font-black italic tabular-nums" style={{ color: textColor(team.color) }}>
                        {d.number ?? '?'}
                      </span>
                      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <a href={href(driverPath(d))} className="stretch font-semibold hover:text-flag">
                          {d.name}
                        </a>
                        {d.rookie && <Flag>{tr.rookie}</Flag>}
                        {d.status === 'unsigned' && <Flag>{tr.unsigned}</Flag>}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right align-top font-cond text-xl font-black italic tabular-nums">
                    {d.contractEnd}
                    {(d.optionYear || d.optionBeyond) && <span className="text-flag">+</span>}
                  </td>
                </tr>
              ))}
          </tbody>
        ))}
      </table>

      <p className="mt-3 text-sm text-muted">{tr.home.numbersNote(data.currentSeason)}</p>

      <H2>{g.newTitle(y)}</H2>
      {changeLines.length ? (
        <ul className="space-y-3 text-lg leading-relaxed">
          {changeLines.map((l) => (
            <li key={l.text}>
              {l.path ? (
                <a href={href(l.path)} className="tap font-semibold hover:text-flag">
                  {l.text}
                </a>
              ) : (
                <span className="font-semibold">{l.text}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">{g.noChanges}</p>
      )}
      <p className="mt-4">
        <a href={href('/rookies')} className="tap font-semibold text-flag hover:underline">
          {tx().rookies.link(y)}
        </a>
      </p>

      <H2>{tr.home.marketTitle(out.length, y)}</H2>
      <p className="max-w-2xl text-lg leading-relaxed text-muted">
        {tr.home.marketLede(y)}{' '}
        <a href={href('/driver-market')} className="font-semibold text-flag underline-offset-4 hover:underline">
          {tr.home.marketLink(y + 1)}
        </a>
      </p>
      <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
        {out.map((d) => (
          <li key={d.id} className="relative flex items-baseline justify-between gap-3 border-b border-line py-3">
            <a href={href(driverPath(d))} className="stretch font-semibold hover:text-flag">
              {d.name}
            </a>
            <span className="text-sm text-muted">
              {getTeam(d.team).name}
              {d.optionYear && ` · ${tr.option(d.optionYear)}`}
            </span>
          </li>
        ))}
      </ul>

      <H2>{tr.driver.questions}</H2>
      <Faq items={gridFaq()} />
    </Page>
  );
}

/** /out-of-contract/<year>: drivers whose deals end after that season. */
export function OutOfContractPage({ year }: { year: number }) {
  const tr = t();
  const o = tr.ooc;
  const drivers = endingAfter(year);
  return (
    <Page more
      crumbs={[
        { name: tr.crumbs.home, href: '/' },
        { name: tr.crumbs.outOfContract(year), href: `/out-of-contract/${year}` },
      ]}
    >
      <Eyebrow>{o.eyebrow}</Eyebrow>
      <PageTitle main={o.h1} outline={o.h1b(year)} />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{drivers.length ? o.lede(drivers.length, year) : o.none(year)}</p>

      {drivers.length > 0 && (
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {drivers.map((d) => (
            <DriverCard key={d.id} driver={d} />
          ))}
        </div>
      )}

      <H2>{o.otherYears}</H2>
      <YearLinks current={year} />

      <H2>{tr.driver.questions}</H2>
      <Faq items={oocFaq(year)} />
    </Page>
  );
}
