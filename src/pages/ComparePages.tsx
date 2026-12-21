// Teammate comparisons: an index (/compare) and one page per pair (/compare/<a>-vs-<b>).
import { ArrowUpRight } from 'lucide-react';
import { data, driverPath, lastName, teamPath, type Driver } from '../data';
import { coveredFor, debutOf, pairPath, pairs, safeSeason, seasonsOf, verdict, type Pair } from '../data/compare';
import { countryName } from '../data/past';
import { salaryOfDriver, salarySeason, salarySource } from '../data/salaries';
import { salaryMoney } from '../money';
import { href, t } from '../i18n';
import { tx } from '../i18n/extra';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { compareFaq, compareIndexFaq, compareVerdict, teammatesText } from '../seo-extra';
import { Faq } from './DriverPage';

const lede = 'mt-6 max-w-2xl text-lg leading-relaxed text-muted';
const vs = (p: Pair) => `${lastName(p.a.name)} vs ${lastName(p.b.name)}`;

function Ends({ d }: { d: Driver }) {
  return (
    <>
      {d.contractEnd}
      {(d.optionYear || d.optionBeyond) && <span className="text-flag">+</span>}
    </>
  );
}

function SaferCell({ p }: { p: Pair }) {
  const c = tx().compare;
  const v = verdict(p);
  if (v.kind === 'none') return <span className="text-muted">{c.neither}</span>;
  if (v.kind === 'same') return <>{c.equal}</>;
  return <>{lastName(v.safe.name)}</>;
}

export function CompareIndex() {
  const tr = t();
  const x = tx();
  const c = x.compare;
  const y = data.nextSeason;
  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.compare, href: '/compare' }]}>
      <Eyebrow>{c.eyebrowIndex(y)}</Eyebrow>
      <PageTitle main={c.indexH1} outline={c.indexH1b(y)} />
      <p className={lede}>{c.indexLede(y, safeSeason)}</p>

      <table className="mt-10 w-full border-collapse border-2 border-line text-left">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="px-3 py-3 sm:px-4">{c.colPair}</th>
            <th scope="col" className="px-3 py-3 text-right">{c.colEnds}</th>
            <th scope="col" className="px-3 py-3 text-right sm:px-4">{c.colSafer(safeSeason)}</th>
          </tr>
        </thead>
        <tbody>
          {pairs.map((p) => (
            <tr key={p.team.id} className="border-b border-line align-top">
              <th scope="row" className="border-l-4 px-3 py-3 font-normal sm:px-4" style={{ borderLeftColor: p.team.color }}>
                <a href={href(pairPath(p))} className="font-cond text-lg font-black uppercase italic leading-tight hover:text-flag">
                  {vs(p)}
                </a>
                <span className="block text-sm text-muted">{p.team.name}</span>
              </th>
              <td className="whitespace-nowrap px-3 py-3 text-right font-cond text-lg font-extrabold italic tabular-nums">
                <Ends d={p.a} /> · <Ends d={p.b} />
              </td>
              <td className="px-3 py-3 text-right font-cond text-lg font-extrabold uppercase italic sm:px-4">
                <SaferCell p={p} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-muted">{tr.home.numbersNote(data.currentSeason)}</p>

      <H2>{tr.driver.questions}</H2>
      <Faq items={compareIndexFaq()} />
    </Page>
  );
}

export function ComparePage({ pair: p }: { pair: Pair }) {
  const tr = t();
  const x = tx();
  const c = x.compare;
  const dr = tr.driver;
  const y = data.nextSeason;
  const ds = [p.a, p.b];
  const longer = p.a.contractEnd === p.b.contractEnd ? undefined : p.a.contractEnd > p.b.contractEnd ? p.a.id : p.b.id;
  const money = (d: Driver) => {
    const s = salaryOfDriver(d.id);
    return s ? salaryMoney(s) : <span className="text-muted">{c.noSalary}</span>;
  };
  const rows: [string, (d: Driver) => React.ReactNode][] = [
    [
      c.rowUntil,
      (d) => (
        <span className={longer === d.id ? 'text-flag' : undefined}>
          <Ends d={d} />
          {(d.optionYear || d.optionBeyond) && (
            <span className="block font-body text-xs font-normal normal-case not-italic text-muted">
              {d.optionYear ? tr.option(d.optionYear) : tr.withOption}
            </span>
          )}
        </span>
      ),
    ],
    [dr.factLength, (d) => (d.basis === 'official' ? dr.official : dr.reported)],
    [c.rowSafe(safeSeason), (d) => (coveredFor(d) ? c.yes : c.no)],
    [c.rowSalary(salarySeason), money],
    [dr.factNumber(data.currentSeason), (d) => d.number ?? dr.tba],
    [c.rowNationality, (d) => countryName(d.nationality, tr.locale)],
    [c.rowDebut, (d) => debutOf(d) ?? c.rookie(y)],
    [c.rowSeasons(data.currentSeason), (d) => seasonsOf(d)],
  ];
  const sources = [...ds.map((d) => d.source), ...(ds.some((d) => salaryOfDriver(d.id)) ? [salarySource] : [])].filter(
    (s, i, all) => all.findIndex((o) => o.url === s.url) === i,
  );
  return (
    <Page
      crumbs={[
        { name: tr.crumbs.home, href: '/' },
        { name: x.crumbs.compare, href: '/compare' },
        { name: vs(p), href: pairPath(p) },
      ]}
    >
      <div className="mb-4 h-1.5 w-24" style={{ background: p.team.color }} aria-hidden />
      <Eyebrow>
        <a href={href(teamPath(p.team))} className="hover:underline">
          {c.eyebrow(p.team.name, y)}
        </a>
      </Eyebrow>
      <PageTitle main={vs(p)} outline={c.h1b} />
      <p className={lede}>{c.lede(p.a.name, p.b.name, p.team.name, y)}</p>

      <table className="mt-10 w-full table-fixed border-collapse border-2 border-line text-left">
        <thead>
          <tr className="border-b-2 border-line">
            <td className="w-[34%] px-3 py-3 sm:px-4" />
            {ds.map((d) => (
              <th key={d.id} scope="col" className="px-3 py-3 sm:px-4">
                <a href={href(driverPath(d))} className="font-cond text-lg font-black uppercase italic leading-tight hover:text-flag sm:text-2xl">
                  {d.name}
                </a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, cell]) => (
            <tr key={label} className="border-b border-line align-top">
              <th scope="row" className="px-3 py-3 text-xs font-semibold uppercase tracking-widest text-muted sm:px-4">
                {label}
              </th>
              {ds.map((d) => (
                <td key={d.id} className="px-3 py-3 font-cond text-lg font-extrabold uppercase italic tabular-nums sm:px-4">
                  {cell(d)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <H2>{c.safeTitle(safeSeason)}</H2>
      <p className="max-w-2xl text-lg leading-relaxed">{compareVerdict(p)}</p>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed">{teammatesText(p)}</p>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span className="text-muted">{tr.faq.sources}:</span>
        {sources.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-flag hover:underline">
            {s.label}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        ))}
      </p>

      <H2>{tr.driver.questions}</H2>
      <Faq items={compareFaq(p)} />

      <H2>{c.otherPairs}</H2>
      <ul className="flex flex-wrap gap-2">
        {pairs
          .filter((o) => o.team.id !== p.team.id)
          .map((o) => (
            <li key={o.team.id}>
              <a href={href(pairPath(o))} className="inline-block border-2 border-line px-3 py-1.5 text-sm font-semibold hover:border-paint">
                {vs(o)} <span className="text-muted">· {o.team.name}</span>
              </a>
            </li>
          ))}
      </ul>
      <p className="mt-10">
        <a href={href('/compare')} className="font-cond text-xl font-black uppercase italic text-flag hover:underline">
          {c.indexLink}
        </a>
      </p>
    </Page>
  );
}

/** "Compare Norris and Piastri →" link for driver and team pages. */
export function CompareLink({ pair: p }: { pair: Pair }) {
  return (
    <p className="mt-4">
      <a href={href(pairPath(p))} className="font-semibold text-flag hover:underline">
        {tx().compare.link(lastName(p.a.name), lastName(p.b.name))}
      </a>
    </p>
  );
}
