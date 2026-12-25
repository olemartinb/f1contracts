import { ArrowUpRight } from 'lucide-react';
import { careerOf, data, driverById, driverPath, getTeam, stintYears } from '../data';
import {
  backerName,
  currentDriver,
  f1Academy,
  graduated,
  juniors,
  juniorSeason,
  latamDrivers,
  rumours,
  seasonChanges,
  seasonPath,
  seasons,
  type Rumour,
  type Season,
} from '../data/history';
import { formatChangeDate, href, lang, rumourText, t } from '../i18n';
import { tx } from '../i18n/extra';
import { pastByName, pastPath } from '../data/past';
import { DriverCard } from '../components/DriverCard';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { juniorsFaq, latamFaq, seasonFaq } from '../seo-extra';
import { GuideList } from '../components/GuideLayout';
import { Faq } from './DriverPage';
import { TEAM_CHANGES } from './guide';

const lede = 'mt-6 max-w-2xl text-lg leading-relaxed text-muted';
const chip = 'inline-block border-2 px-3 py-2 font-cond text-lg font-extrabold italic';

/** A driver's name, linked to their contract page (current grid) or former-driver page. */
function Name({ name }: { name: string }) {
  const d = currentDriver(name);
  const p = d ? undefined : pastByName.get(name);
  const to = d ? driverPath(d) : p ? pastPath(p) : undefined;
  return to ? (
    <a href={href(to)} className="tap font-semibold underline-offset-4 hover:text-flag hover:underline">
      {name}
    </a>
  ) : (
    <span className="font-semibold">{name}</span>
  );
}

export function SeasonLinks({ current }: { current?: number }) {
  const x = tx();
  return (
    <ul className="flex flex-wrap gap-2">
      {[...seasons].reverse().map((s) => (
        <li key={s.year}>
          <a
            href={href(seasonPath(s.year))}
            aria-current={s.year === current ? 'page' : undefined}
            className={`${chip} ${s.year === current ? 'border-paint bg-paint text-tar' : 'border-line hover:border-paint'}`}
          >
            {s.year}
          </a>
        </li>
      ))}
      <li>
        <a href={href('/grid')} className={`${chip} border-line hover:border-paint`}>
          {x.season.current(data.nextSeason)}
        </a>
      </li>
    </ul>
  );
}

function List({ title, items }: { title: string; items: React.ReactNode[] }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-paint">{title}</h3>
      {items.length ? (
        <ul className="space-y-3">
          {items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">{tx().season.none}</p>
      )}
    </div>
  );
}

export function SeasonPage({ season }: { season: Season }) {
  const tr = t();
  const x = tx();
  const s = x.season;
  const changes = seasonChanges(season);
  const driverCount = season.teams.reduce((n, tm) => n + tm.drivers.length, 0);
  return (
    <Page
      crumbs={[
        { name: tr.crumbs.home, href: '/' },
        { name: x.crumbs.seasons, href: '/seasons' },
        { name: x.crumbs.season(season.year), href: seasonPath(season.year) },
      ]}
    >
      <Eyebrow>{s.eyebrow}</Eyebrow>
      <PageTitle main={s.h1(season.year)} outline={s.h1b} />
      <p className={lede}>{s.lede(season.year, season.teams.length, driverCount)}</p>

      <p className="mt-8 inline-flex flex-wrap items-baseline gap-x-3 border-l-4 border-paint pl-4">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{s.champion}</span>
        <span className="font-cond text-2xl font-black uppercase italic">
          <Name name={season.champion} />
        </span>
      </p>

      <table className="mt-10 w-full border-collapse border-2 border-line text-left">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="px-4 py-3">{s.colTeam}</th>
            <th scope="col" className="px-4 py-3">{s.colDrivers}</th>
          </tr>
        </thead>
        <tbody>
          {season.teams.map((tm) => (
            <tr key={tm.team} className="border-b border-line align-top">
              <th scope="row" className="px-4 py-3 font-cond text-lg font-black uppercase italic">{tm.team}</th>
              <td className="px-4 py-3">
                <span className="-my-1.5 flex flex-col sm:flex-row sm:gap-4 [&>*]:py-1.5">
                  {tm.drivers.map((d) => (
                    <Name key={d} name={d} />
                  ))}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-muted">{s.note}</p>

      {changes && (
        <>
          <H2>{s.changesTitle(season.year)}</H2>
          <div className="grid gap-8 sm:grid-cols-3">
            <List title={s.joined} items={changes.joined.map((c) => <><Name name={c.name} /> <span className="text-muted">({c.team})</span></>)} />
            <List title={s.moved} items={changes.moved.map((c) => <><Name name={c.name} /> <span className="text-muted">{c.from} → {c.to}</span></>)} />
            <List title={s.left} items={changes.left.map((c) => <><Name name={c.name} /> <span className="text-muted">({c.team})</span></>)} />
          </div>
        </>
      )}

      {season.midSeason.length > 0 && (
        <>
          <H2>{s.midTitle}</H2>
          <ul className="space-y-2 text-lg leading-relaxed">
            {season.midSeason.map((m) => (
              <li key={`${m.team}-${m.in}`}>
                {s.replaced(m.in, m.out, m.team)} {m.standIn && <span className="text-sm text-muted">{s.standIn}</span>}
              </li>
            ))}
          </ul>
        </>
      )}

      <H2>{tr.driver.questions}</H2>
      <Faq items={seasonFaq(season)} />

      <H2>{s.otherSeasons}</H2>
      <SeasonLinks current={season.year} />
    </Page>
  );
}

export function SeasonsIndex() {
  const tr = t();
  const x = tx();
  const first = seasons[0].year;
  const last = seasons[seasons.length - 1].year;
  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.seasons, href: '/seasons' }]}>
      <Eyebrow>{x.seasons.eyebrow}</Eyebrow>
      <PageTitle main={x.seasons.h1} outline={x.seasons.h1b(first)} />
      <p className={lede}>{x.seasons.lede(first, last)}</p>
      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {[...seasons].reverse().map((s) => (
          <a key={s.year} href={href(seasonPath(s.year))} className="group block border-2 border-line bg-tar2 p-5 hover:border-paint">
            <span className="font-cond text-3xl font-black italic">{s.year}</span>
            <span className="mt-1 block text-sm text-muted">
              {x.season.champion}: <span className="font-semibold text-paint">{s.champion}</span>
            </span>
            <span className="mt-1 block text-sm text-muted">
              {s.teams.length} {x.season.colTeam.toLowerCase()} · {s.teams.reduce((n, tm) => n + tm.drivers.length, 0)} {x.season.colDrivers.toLowerCase()}
            </span>
          </a>
        ))}
      </div>
      {lang() === 'en' && (
        <>
          <H2>Read more</H2>
          <GuideList guides={[TEAM_CHANGES]} />
        </>
      )}
    </Page>
  );
}

export function JuniorsPage() {
  const tr = t();
  const x = tx();
  const j = x.juniors;
  const academies = [...new Set(juniors.map((d) => d.academy))];
  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.juniors, href: '/juniors' }]}>
      <Eyebrow>{j.eyebrow}</Eyebrow>
      <PageTitle main={j.h1} outline={j.h1b(juniorSeason)} />
      <p className={lede}>{j.lede(juniorSeason)}</p>

      {graduated.length > 0 && (
        <>
          <H2>{j.graduatedTitle}</H2>
          <div className="grid gap-3">
            {graduated.map((g) => (
              <DriverCard key={g.id} driver={g.driver!} />
            ))}
          </div>
        </>
      )}

      {f1Academy.length > 0 && (
        <>
          <H2 id="f1-academy">{j.women.title(juniorSeason)}</H2>
          <p className="mb-5 max-w-2xl leading-relaxed text-muted">{j.women.lede(juniorSeason)}</p>
          <ul className="divide-y divide-line border-y border-line">
            {f1Academy.map((d) => (
              <li key={d.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                <span>
                  <span className="font-semibold">{d.name}</span> <span className="text-sm text-muted">{d.nationality}</span>
                </span>
                <span className="text-right">
                  <span className="font-cond text-lg font-black uppercase italic">{backerName(d)}</span>
                  {d.seriesTeam && <span className="ml-2 text-sm text-muted">{d.seriesTeam}</span>}
                  <a href={d.source.url} target="_blank" rel="noopener" className="tap ml-3 inline-flex items-center gap-0.5 text-xs font-semibold text-flag hover:underline">
                    {d.source.label}
                    <ArrowUpRight className="h-3 w-3" aria-hidden />
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {academies.map((a) => {
        const team = getTeam(a);
        return (
          <section key={a}>
            <H2>{j.academy(team.name)}</H2>
            <ul className="divide-y divide-line border-y border-line" style={{ borderLeft: `4px solid ${team.color}` }}>
              {juniors
                .filter((d) => d.academy === a)
                .map((d) => (
                  <li key={d.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                    <span>
                      <span className="font-semibold">{d.name}</span> <span className="text-sm text-muted">{d.nationality}</span>
                    </span>
                    <span className="text-right">
                      <span className="font-cond text-lg font-black uppercase italic">{d.series === 'reserve' ? j.reserve : d.series}</span>
                      {d.seriesTeam && <span className="ml-2 text-sm text-muted">{d.seriesTeam}</span>}
                      <a href={d.source.url} target="_blank" rel="noopener" className="tap ml-3 inline-flex items-center gap-0.5 text-xs font-semibold text-flag hover:underline">
                        {d.source.label}
                        <ArrowUpRight className="h-3 w-3" aria-hidden />
                      </a>
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        );
      })}

      <H2>{tr.driver.questions}</H2>
      <Faq items={juniorsFaq()} />
    </Page>
  );
}

export function LatamPage() {
  const tr = t();
  const x = tx();
  const l = x.latam;
  const drivers = latamDrivers();
  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.latam, href: '/latin-america' }]}>
      <Eyebrow>{l.eyebrow}</Eyebrow>
      <PageTitle main={l.h1} outline={l.h1b} />
      <p className={lede}>{l.lede(drivers.length, data.nextSeason)}</p>

      {drivers.map((d) => {
        const career = careerOf(d);
        return (
          <section key={d.id}>
            <H2>
              {d.name} <span className="text-muted">· {l.countries[d.nationality] ?? d.nationality}</span>
            </H2>
            <DriverCard driver={d} />
            {career.length > 0 && (
              <p className="mt-3 text-muted">
                {tr.driver.careerTitle}: {career.map((s) => `${s.team} (${stintYears(s)})`).join(', ')}
              </p>
            )}
          </section>
        );
      })}

      <H2>{tr.driver.questions}</H2>
      <Faq items={latamFaq()} />
    </Page>
  );
}

const STATUS_STYLE: Record<Rumour['status'], string> = {
  rumour: 'border-flag text-flag',
  denied: 'border-line text-muted line-through decoration-1',
  cooled: 'border-line text-muted',
  confirmed: 'border-paint bg-paint text-tar',
};

/** A list of rumours with status, text and sources. Also used on driver pages. */
/** `heading` is h2 on the rumours page, where nothing stands between the list and the h1. */
export function RumourList({ items, heading: Title = 'h3' }: { items: Rumour[]; heading?: 'h2' | 'h3' }) {
  const r = tx().rumours;
  return (
    <ol className="space-y-6">
      {items.map((it) => (
        <li key={it.id} id={it.id} className="border-l-2 border-line pl-4">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={`border px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-widest ${STATUS_STYLE[it.status]}`}>
              {r.status[it.status]}
            </span>
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">{formatChangeDate(it.date)}</span>
          </p>
          <Title className="mt-2 font-cond text-2xl font-black uppercase italic leading-tight">
            {it.driverId && driverById.get(it.driverId) ? (
              <a href={href(driverPath(driverById.get(it.driverId)!))} className="tap hover:text-flag">
                {r.title(it.driver, it.to, it.year)}
              </a>
            ) : (
              r.title(it.driver, it.to, it.year)
            )}
          </Title>
          <p className="mt-2 max-w-2xl leading-relaxed text-muted">{rumourText(it)}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {it.sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener" className="inline-flex min-h-[36px] items-center gap-0.5 font-semibold text-flag hover:underline">
                {s.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            ))}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function RumoursPage() {
  const tr = t();
  const x = tx();
  const r = x.rumours;
  const y = data.nextSeason + 1;
  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: r.h1, href: '/rumours' }]}>
      <Eyebrow>{r.eyebrow}</Eyebrow>
      <PageTitle main={r.h1} outline={r.h1b(y)} />
      <p className={lede}>{r.lede(y)}</p>
      <p className="mt-4 max-w-2xl text-sm text-muted">{r.statusHelp}</p>
      <div className="mt-10">
        <RumourList items={rumours} heading="h2" />
      </div>
      <p className="mt-10">
        <a href={href('/grid-builder')} className="tap font-cond text-2xl font-black uppercase italic text-flag hover:underline">
          {x.builder.cta(y)}
        </a>
      </p>
    </Page>
  );
}
