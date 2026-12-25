// F1 team principals: an index (/team-principals) and one page per principal (/team-principals/<id>).
import { ArrowUpRight } from 'lucide-react';
import { data, teamPath } from '../data';
import { countryName } from '../data/past';
import {
  dealExpired,
  formerPrincipals,
  principalPath,
  principals,
  principalsUpdated,
  principalTeam,
  type FormerPrincipal,
  type Principal,
} from '../data/principals';
import { formatDate, href, t } from '../i18n';
import { tx } from '../i18n/extra';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { bossFaq, bossNotes, bossesFaq, formerBossFaq, formerBossNotes, monthYear } from '../seo-extra';
import { Faq } from './DriverPage';

const lede = 'mt-6 max-w-2xl text-lg leading-relaxed text-muted';

function Until({ p }: { p: Principal }) {
  const b = tx().bosses;
  if (p.deal.end === undefined) return <span className="text-muted">{b.undisclosed}</span>;
  return (
    <>
      {p.deal.end}
      {dealExpired(p) && <span className="block font-body text-xs font-normal not-italic normal-case text-muted">{b.expiredShort}</span>}
    </>
  );
}

export function PrincipalsIndex() {
  const tr = t();
  const x = tx();
  const b = x.bosses;
  const y = data.nextSeason;
  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.principals, href: '/team-principals' }]}>
      <Eyebrow>{b.eyebrow}</Eyebrow>
      <PageTitle main={b.indexH1} outline={b.indexH1b(y)} />
      <p className={lede}>{b.indexLede(y)}</p>
      <p className="mt-2 text-sm text-muted">
        <time dateTime={principalsUpdated}>{tr.updatedOn(formatDate(principalsUpdated))}</time>
      </p>

      <table className="mt-10 w-full border-collapse border-2 border-line text-left">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="px-3 py-3 sm:px-4">{b.colBoss}</th>
            <th scope="col" className="hidden px-3 py-3 sm:table-cell">{b.colSince}</th>
            <th scope="col" className="px-3 py-3 text-right sm:px-4">{b.colUntil}</th>
          </tr>
        </thead>
        <tbody>
          {principals.map((p) => {
            const team = principalTeam(p);
            return (
              <tr key={p.id} className="border-b border-line align-top">
                <th scope="row" className="relative border-l-4 px-3 py-3 font-normal sm:px-4" style={{ borderLeftColor: team.color }}>
                  <a href={href(principalPath(p))} className="stretch font-cond text-lg font-black uppercase italic leading-tight hover:text-flag">
                    {p.name}
                  </a>
                  <span className="block text-sm text-muted">
                    {team.name}
                    {p.title === 'advisor' && ` · ${b.advisorTag}`}
                    {p.title === 'interim' && ` · ${b.interimTag}`}
                    <span className="sm:hidden"> · {monthYear(p.since)}</span>
                    {p.successor?.confirmed && <span className="block">{x.team.nextPrincipal(p.successor.name, p.successor.season)}</span>}
                  </span>
                </th>
                <td className="hidden px-3 py-3 text-muted sm:table-cell">{monthYear(p.since)}</td>
                <td className="px-3 py-3 text-right font-cond text-lg font-extrabold italic tabular-nums sm:px-4">
                  <Until p={p} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {formerPrincipals.length > 0 && (
        <>
          <H2>{b.former.title}</H2>
          <ul className="divide-y divide-line border-y border-line">
            {formerPrincipals.map((p) => (
              <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                <a href={href(principalPath(p))} className="tap font-cond text-lg font-black uppercase italic leading-tight hover:text-flag">
                  {p.name}
                </a>
                <span className="text-sm text-muted">
                  {principalTeam(p).name} · {monthYear(p.since)} – {monthYear(p.until)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <H2>{tr.driver.questions}</H2>
      <Faq items={bossesFaq()} />
    </Page>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-l-[3px] border-line pl-3">
      <dt className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</dt>
      <dd className="mt-1 font-cond text-xl font-extrabold uppercase italic leading-tight">{children}</dd>
    </div>
  );
}

function Sources({ items }: { items: { label: string; url: string }[] }) {
  return (
    <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <span className="text-muted">{t().faq.sources}:</span>
      {items.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener" className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-flag hover:underline">
          {s.label}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </a>
      ))}
    </p>
  );
}

function OtherBosses({ not }: { not: string }) {
  const b = tx().bosses;
  return (
    <>
      <H2>{b.otherBosses}</H2>
      <ul className="flex flex-wrap gap-2">
        {principals
          .filter((o) => o.id !== not)
          .map((o) => (
            <li key={o.id}>
              <a href={href(principalPath(o))} className="inline-block border-2 border-line px-3 py-2.5 text-sm font-semibold hover:border-paint">
                {o.name} <span className="text-muted">· {principalTeam(o).name}</span>
              </a>
            </li>
          ))}
      </ul>
      <p className="mt-10">
        <a href={href('/team-principals')} className="tap font-cond text-xl font-black uppercase italic text-flag hover:underline">
          {b.indexLink}
        </a>
      </p>
    </>
  );
}

export function PrincipalPage({ principal: p }: { principal: Principal }) {
  const tr = t();
  const x = tx();
  const b = x.bosses;
  const team = principalTeam(p);
  const notes = bossNotes(p);
  return (
    <Page
      crumbs={[
        { name: tr.crumbs.home, href: '/' },
        { name: x.crumbs.principals, href: '/team-principals' },
        { name: p.name, href: principalPath(p) },
      ]}
    >
      <Eyebrow>
        <a href={href(teamPath(team))} className="tap hover:underline">
          {b.eyebrowOne(team.name)}
        </a>
      </Eyebrow>
      <PageTitle main={p.name} outline={b.h1b} />
      <p className={lede}>{b.sinceA(p.name, team.name, monthYear(p.since))}</p>

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        <Fact label={b.colTeam}>
          <a href={href(teamPath(team))} className="tap hover:text-flag">
            {team.name}
          </a>
        </Fact>
        <Fact label={b.colSince}>{monthYear(p.since)}</Fact>
        <Fact label={b.colUntil}>
          <Until p={p} />
        </Fact>
        <Fact label={b.factNationality}>{countryName(p.nationality, tr.locale)}</Fact>
      </dl>

      <H2>{b.contractTitle}</H2>
      {notes.map((n) => (
        <p key={n} className="mt-3 max-w-2xl text-lg leading-relaxed">
          {n}
        </p>
      ))}
      <Sources items={p.sources} />

      <H2>{tr.driver.questions}</H2>
      <Faq items={bossFaq(p)} />

      <OtherBosses not={p.id} />
    </Page>
  );
}

/** /team-principals/<id> for someone who has left the role. */
export function FormerPrincipalPage({ principal: p }: { principal: FormerPrincipal }) {
  const tr = t();
  const x = tx();
  const b = x.bosses;
  const team = principalTeam(p);
  return (
    <Page
      crumbs={[
        { name: tr.crumbs.home, href: '/' },
        { name: x.crumbs.principals, href: '/team-principals' },
        { name: p.name, href: principalPath(p) },
      ]}
    >
      <Eyebrow>
        <a href={href(teamPath(team))} className="tap hover:underline">
          {b.former.eyebrow(team.name)}
        </a>
      </Eyebrow>
      <PageTitle main={p.name} outline={b.h1b} />
      <p className={lede}>{b.former.lede(p.name, team.name, monthYear(p.since), monthYear(p.until))}</p>

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        <Fact label={b.colTeam}>
          <a href={href(teamPath(team))} className="tap hover:text-flag">
            {team.name}
          </a>
        </Fact>
        <Fact label={b.colSince}>{monthYear(p.since)}</Fact>
        <Fact label={b.former.left}>{monthYear(p.until)}</Fact>
        <Fact label={b.factNationality}>{countryName(p.nationality, tr.locale)}</Fact>
      </dl>

      <H2>{b.contractTitle}</H2>
      {formerBossNotes(p).map((n) => (
        <p key={n} className="mt-3 max-w-2xl text-lg leading-relaxed">
          {n}
        </p>
      ))}
      <Sources items={p.sources} />

      <H2>{tr.driver.questions}</H2>
      <Faq items={formerBossFaq(p)} />

      <OtherBosses not={p.id} />
    </Page>
  );
}
