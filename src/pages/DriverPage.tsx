import { Fragment } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { rumoursFor } from '../data/history';
import { tx } from '../i18n/extra';
import { salaryOfDriver, salarySource } from '../data/salaries';
import { RumourList } from './HistoryPages';
import { careerOf, changesFor, data, driverPath, driverUpdated, getTeam, gridDrivers, lastName, stintYears, teamPath, type Change, type Driver } from '../data';
import { changeText, formatChangeDate, formatDate, href, lang, noteOf, salaryOf, t } from '../i18n';
import { GUIDE, GUIDES } from './guide';
import { Flag, Meter } from '../components/Grid';
import { cellsFor } from '../components/cells';
import { DriverCard } from '../components/DriverCard';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { driverFaq, teammatesOf } from '../seo';
import { underContract } from '../faq';
import { pairOf } from '../data/compare';
import { CompareLink } from './ComparePages';
import { AlertForm } from '../components/AlertForm';

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold">
            <h3 className="text-base sm:text-lg">{item.q}</h3>
            <Plus className="h-5 w-5 shrink-0 text-flag transition group-open:rotate-45" aria-hidden />
          </summary>
          <p className="pb-5 leading-relaxed text-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function NewsList({ items }: { items: Change[] }) {
  return (
    <ol className="space-y-4 border-l-2 border-line pl-5">
      {items.map((c) => (
        <li key={c.date + c.text}>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">{formatChangeDate(c.date)}</p>
          <p className="mt-1 leading-relaxed">
            {changeText(c)}{' '}
            <a href={c.source.url} target="_blank" rel="noopener" className="tap text-sm font-semibold text-flag hover:underline">
              {c.source.label}
            </a>
          </p>
        </li>
      ))}
    </ol>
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

export default function DriverPage({ driver: d }: { driver: Driver }) {
  const tr = t();
  const dr = tr.driver;
  const team = getTeam(d.team);
  const mates = teammatesOf(d);
  const sameEnd = gridDrivers.filter((x) => x.contractEnd === d.contractEnd && x.id !== d.id && !x.optionBeyond);
  const history = changesFor(d.id);
  const salary = salaryOf(d);
  const leaving = d.status === 'leaving';
  const guide = lang() === 'en' ? GUIDES.find((g) => g.driver === d.id) ?? GUIDE : undefined;

  return (
    <Page
      crumbs={[
        { name: tr.crumbs.home, href: '/' },
        { name: tr.crumbs.drivers, href: '/drivers' },
        { name: d.name, href: driverPath(d) },
      ]}
    >
      <Eyebrow>
        <a href={href(teamPath(team))} className="tap hover:underline">
          {team.name}
        </a>
        {d.number ? ` · #${d.number}` : ''}
      </Eyebrow>
      <PageTitle main={d.name} outline={dr.contract} />

      <section className="box mt-10 bg-tar2" aria-label={tr.details}>
        <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: team.color }} aria-hidden />
        <div className="flex flex-wrap items-end justify-between gap-4 pt-4">
          <div>
            <p className="font-body text-xs font-semibold uppercase tracking-widest text-muted">{tr.endLabelLong(d)}</p>
            <p className="font-cond text-6xl font-black italic leading-none tabular-nums sm:text-7xl">
              {d.contractEnd}
              {(d.optionYear || d.optionBeyond) && <span className="text-flag">+</span>}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {d.rookie && <Flag>{tr.rookie}</Flag>}
            {d.status === 'unsigned' && <Flag>{tr.notYetSigned}</Flag>}
            {leaving && <Flag>{tr.leaving}</Flag>}
          </div>
        </div>
        <p className="mt-4 text-lg leading-relaxed">
          {leaving ? dr.leaves(d.name, team.name, d.contractEnd) : underContract(d)}
        </p>
        <p className="mt-2 text-sm text-muted">
          <time dateTime={driverUpdated(d)}>{tr.checkedOn(formatDate(driverUpdated(d)))}</time>
        </p>
        {!leaving && (
          <div className="mt-5">
            <Meter cells={cellsFor(d)} color={team.color} />
          </div>
        )}
      </section>

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        <Fact label={dr.factTeam}>{team.name}</Fact>
        <Fact label={dr.factNumber(data.currentSeason)}>{d.number ?? dr.tba}</Fact>
        <Fact label={dr.factOption}>{d.optionYear ? d.optionYear : d.optionBeyond ? dr.optionYes : dr.optionNone}</Fact>
        <Fact label={dr.factLength}>{d.basis === 'official' ? dr.official : dr.reported}</Fact>
      </dl>

      <H2>{dr.detailsTitle}</H2>
      <p className="max-w-2xl text-lg leading-relaxed text-muted">{noteOf(d)}</p>
      <a
        href={d.source.url}
        target="_blank"
        rel="noopener"
        className="mt-3 inline-flex items-center gap-1 font-semibold text-flag underline-offset-4 hover:underline"
      >
        {tr.source}: {d.source.label}
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </a>
      {salary && (
        <>
          <h3 className="mt-6 text-lg font-semibold">{salary.q}</h3>
          <p className="mt-2 max-w-2xl text-lg leading-relaxed text-muted">{salary.a}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span className="text-muted">{tr.faq.sources}:</span>
            {salary.sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener" className="font-semibold text-flag hover:underline">
                {s.label}
              </a>
            ))}
          </p>
        </>
      )}
      {guide && (
        <p className="mt-3">
          <a href={guide.path} className="tap font-semibold text-flag underline-offset-4 hover:underline">
            {guide === GUIDE ? guide.nav : `${guide.nav}: what is known`}
          </a>
        </p>
      )}

      <AlertForm topic={`driver:${d.id}`} title={tx().alerts.titleDriver(d.name)} />

      {careerOf(d).length > 0 && (
        <>
          <H2>{dr.careerTitle}</H2>
          <ol className="max-w-2xl divide-y divide-line border-y border-line">
            {careerOf(d).map((s) => (
              <li key={`${s.team}-${s.from}-${s.standIn ?? ''}`} className="flex items-baseline gap-4 py-3">
                <span className="w-28 shrink-0 font-cond text-lg font-black italic tabular-nums">{stintYears(s)}</span>
                <span className="font-semibold">
                  {s.team}
                  {s.standIn && <span className="ml-2 text-sm font-normal text-muted">({dr.standIn})</span>}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}

      {history.length > 0 && (
        <>
          <H2>{dr.newsTitle}</H2>
          <NewsList items={history} />
        </>
      )}

      {rumoursFor(d.id).length > 0 && (
        <>
          <H2>{tx().rumours.driverTitle}</H2>
          <RumourList items={rumoursFor(d.id)} />
          <p className="mt-4">
            <a href={href('/rumours')} className="tap font-semibold text-flag hover:underline">
              {tx().rumours.seeAll}
            </a>
          </p>
        </>
      )}

      {mates.length > 0 && (
        <>
          <H2>{leaving ? dr.teamDrivers(team.name, data.nextSeason) : dr.teammates(mates.length, data.nextSeason)}</H2>
          <div className="grid gap-3">
            {mates.map((m) => (
              <DriverCard key={m.id} driver={m} />
            ))}
          </div>
          {!leaving && pairOf(d) && <CompareLink pair={pairOf(d)!} />}
        </>
      )}

      {!leaving && sameEnd.length > 0 && (
        <>
          <H2>{dr.alsoOut(d.contractEnd)}</H2>
          <p className="max-w-2xl text-lg leading-relaxed">
            {sameEnd.map((m, i) => (
              <Fragment key={m.id}>
                {i > 0 && ', '}
                <a href={href(driverPath(m))} className="font-semibold text-flag hover:underline">
                  {lastName(m.name)}
                </a>
              </Fragment>
            ))}
          </p>
        </>
      )}

      <H2>{dr.questions}</H2>
      <Faq items={driverFaq(d)} />
      {salaryOfDriver(d.id) && (
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
          <a href={href('/salaries')} className="font-semibold text-flag hover:underline">
            {tx().salaries.link}
          </a>
          <a href={salarySource.url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm font-semibold text-flag hover:underline">
            {tx().salaries.source}: {salarySource.label}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </p>
      )}

      <p className="mt-12">
        <a
          href={href('/#grid')}
          className="inline-flex items-center gap-1 border-2 border-paint px-4 py-2.5 font-cond text-lg font-extrabold uppercase italic hover:bg-paint hover:text-tar"
        >
          {dr.seeGrid(data.nextSeason)}
        </a>
      </p>
    </Page>
  );
}
