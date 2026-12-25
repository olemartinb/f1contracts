// Former F1 drivers: one page per driver (/drivers/<id>) and an index (/drivers/former).
import { ArrowUpRight } from 'lucide-react';
import { data } from '../data';
import { countryName, lastTeam, pastDrivers, pastPath, pastSpan, pastTeams, stintYears, type PastDriver } from '../data/past';
import { seasonPath, seasons } from '../data/history';
import { href, pastText, t } from '../i18n';
import { tx } from '../i18n/extra';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { pastFaq } from '../seo-extra';
import { Faq } from './DriverPage';

const lede = 'mt-6 max-w-2xl text-lg leading-relaxed text-muted';

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-l-[3px] border-line pl-3">
      <dt className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</dt>
      <dd className="mt-1 font-cond text-xl font-extrabold uppercase italic leading-tight">{children}</dd>
    </div>
  );
}

/** Seasons in the archive (since 2015) in which the driver started races. */
const archiveSeasons = (p: PastDriver) =>
  seasons.filter((s) => s.teams.some((tm) => tm.drivers.includes(p.name)) || s.midSeason.some((m) => m.in === p.name));

export function PastDriverPage({ driver: p }: { driver: PastDriver }) {
  const tr = t();
  const x = tx();
  const ps = x.past;
  const { first, last } = pastSpan(p);
  const text = pastText(p);
  const inArchive = archiveSeasons(p);

  return (
    <Page
      crumbs={[
        { name: tr.crumbs.home, href: '/' },
        { name: x.crumbs.former, href: '/drivers/former' },
        { name: p.name, href: pastPath(p) },
      ]}
    >
      <Eyebrow>{ps.eyebrow}</Eyebrow>
      <PageTitle main={p.name} outline={ps.h1b(first, last)} />
      <p className={lede}>{ps.lede(p.name, last, lastTeam(p), data.nextSeason)}</p>

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        <Fact label={ps.nationality}>{countryName(p.nationality, tr.locale)}</Fact>
        <Fact label={ps.seasons}>{first === last ? first : `${first}–${last}`}</Fact>
        <Fact label={ps.lastTeam}>{lastTeam(p)}</Fact>
        <Fact label={ps.titles}>{p.titles}</Fact>
      </dl>

      <H2>{ps.exitTitle}</H2>
      <p className="max-w-2xl text-lg leading-relaxed">{text.exit}</p>

      {text.now && (
        <>
          <H2>{ps.nowTitle}</H2>
          <p className="max-w-2xl text-lg leading-relaxed">{text.now}</p>
        </>
      )}
      {p.sources.length > 0 && (
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="text-muted">{ps.sources}:</span>
          {p.sources.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener" className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-flag hover:underline">
              {s.label}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          ))}
        </p>
      )}

      <H2>{tr.driver.careerTitle}</H2>
      <ol className="max-w-2xl divide-y divide-line border-y border-line">
        {p.career.map((s) => (
          <li key={`${s.team}-${s.from}-${s.standIn ?? ''}`} className="flex items-baseline gap-4 py-3">
            <span className="w-28 shrink-0 font-cond text-lg font-black italic tabular-nums">{stintYears(s)}</span>
            <span className="font-semibold">
              {s.team}
              {s.standIn && <span className="ml-2 text-sm font-normal text-muted">({tr.driver.standIn})</span>}
            </span>
          </li>
        ))}
      </ol>

      {inArchive.length > 0 && (
        <>
          <H2>{ps.seasonsTitle}</H2>
          <ul className="flex flex-wrap gap-2">
            {inArchive.map((s) => (
              <li key={s.year}>
                <a
                  href={href(seasonPath(s.year))}
                  className="inline-block border-2 border-line px-3 py-2 font-cond text-lg font-extrabold italic hover:border-paint"
                >
                  F1 {s.year}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <H2>{tr.driver.questions}</H2>
      <Faq items={pastFaq(p)} />

      <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
        <a href={href('/drivers/former')} className="tap font-cond text-xl font-black uppercase italic text-flag hover:underline">
          {ps.indexLink}
        </a>
        <a href={href('/drivers')} className="tap font-cond text-xl font-black uppercase italic text-flag hover:underline">
          {tr.crumbs.drivers} →
        </a>
      </p>
    </Page>
  );
}

export function FormerDriversIndex() {
  const tr = t();
  const x = tx();
  const ps = x.past;
  const first = seasons[0].year;
  return (
    <Page crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.former, href: '/drivers/former' }]}>
      <Eyebrow>{ps.indexEyebrow}</Eyebrow>
      <PageTitle main={ps.indexH1} outline={ps.indexH1b(first)} />
      <p className={lede}>{ps.indexLede(first)}</p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2">
        {pastDrivers.map((p) => {
          const { last } = pastSpan(p);
          return (
            <li key={p.id}>
              <a href={href(pastPath(p))} className="group block h-full border-2 border-line bg-tar2 p-4 hover:border-paint">
                <span className="font-cond text-xl font-black uppercase italic group-hover:text-flag">{p.name}</span>
                <span className="mt-1 block text-sm text-muted">
                  {countryName(p.nationality, tr.locale)} · {ps.lastRaced(last, lastTeam(p))}
                </span>
                <span className="mt-1 block text-sm text-muted">{pastTeams(p).join(', ')}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
