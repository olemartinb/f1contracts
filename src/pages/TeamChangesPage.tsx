// /guides/how-often-f1-drivers-change-teams: English-only article. All numbers are computed in src/data/seats.ts; the
// sentences about the quietest and busiest winters are written by hand: check them when a season is added.
import { Fragment } from 'react';
import { data, driverPath, gridDrivers } from '../data';
import { currentDriver, seasonPath } from '../data/history';
import { pastByName, pastPath } from '../data/past';
import { finishedSpells, firstYear, lastYear, spells, winters } from '../data/seats';
import { href } from '../i18n';
import { H2 } from '../components/Shell';
import { GuideLayout, guideLink as a } from '../components/GuideLayout';
import { TEAM_CHANGES } from './guide';

const SOURCES = [
  ['Formula1.com: Pérez signs two-year Red Bull extension, June 2024', 'https://www.formula1.com/en/latest/article/breaking-sergio-perez-red-bull-racing-contract-driver-market.6Vmvwy3TCI1JNFsXbnecih'],
];

const table = 'w-full border-collapse border-2 border-line text-left text-paint';
const headRow = 'border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted';
const cell = 'px-2 py-2 sm:px-3';

function Driver({ name }: { name: string }) {
  const d = currentDriver(name);
  const p = pastByName.get(name);
  const to = d ? driverPath(d) : p && pastPath(p);
  return to ? <a className={a} href={href(to)}>{name}</a> : <>{name}</>;
}

export function TeamChangesPage() {
  const sum = (f: (w: (typeof winters)[number]) => number) => winters.reduce((n, w) => n + f(w), 0);
  const total = sum((w) => w.drivers);
  const pct = (n: number) => `${Math.round((100 * n) / total)}%`;
  const lengths = finishedSpells.map((s) => s.seasons);
  const one = lengths.filter((n) => n === 1).length;
  const current = spells.filter((s) => s.to === lastYear).slice(0, 5);
  const ending = gridDrivers.filter((d) => d.contractEnd === data.nextSeason).length;
  return (
    <GuideLayout guide={TEAM_CHANGES} main="How often drivers" outline="change teams" sources={SOURCES}>
      <p className="text-lg text-paint">
        In a normal winter, about seven in ten F1 drivers stay where they are. The rest change teams or lose their place on the grid. We counted
        every regular driver from {firstYear} to {lastYear} to find out how safe an F1 seat really is.
      </p>

      <H2>The short answer</H2>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>{pct(sum((w) => w.stayed))}</strong> stay with the same team for the next season.</li>
        <li><strong>{pct(sum((w) => w.moved.length))}</strong> move to another team.</li>
        <li><strong>{pct(sum((w) => w.left.length))}</strong> are not on the grid the next season.</li>
      </ul>

      <H2>Winter by winter</H2>
      <table className={table}>
        <thead>
          <tr className={headRow}>
            <th scope="col" className={cell}>Winter</th>
            <th scope="col" className={cell}>Drivers</th>
            <th scope="col" className={cell}>Stayed</th>
            <th scope="col" className={cell}>Moved</th>
            <th scope="col" className={cell}>Left</th>
          </tr>
        </thead>
        <tbody>
          {winters.map((w) => (
            <tr key={w.from} className="border-b border-line tabular-nums">
              <th scope="row" className={`${cell} font-semibold`}>
                <a className={a} href={href(seasonPath(w.from))}>{w.from}</a> to {w.from + 1}
              </th>
              <td className={cell}>{w.drivers}</td>
              <td className={cell}>{w.stayed}</td>
              <td className={cell}>{w.moved.length}</td>
              <td className={cell}>{w.left.length}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <H2>Why is 2027 so quiet?</H2>
      <p>
        Only one regular driver from 2026 is missing in 2027: <Driver name="Esteban Ocon" />, whose Haas seat went to{' '}
        <Driver name="Rafael Câmara" />. Nobody else changes teams. The only winter as quiet as this was 2023 to 2024, when{' '}
        <Driver name="Nyck de Vries" />, who had already lost the AlphaTauri seat during the season, was the only one missing.
      </p>
      <p>
        It didn't stay quiet that time. One year later, 11 of the 20 drivers changed teams or left, including <Driver name="Lewis Hamilton" />,
        who went to Ferrari. The same could happen again: {ending} of the {gridDrivers.length} contracts on the {data.nextSeason} grid end after
        that season. That doesn't prove anything about 2028, but it does mean that more seats could open.
      </p>

      <H2>How long do drivers last at one team?</H2>
      <p>
        Not long. We found {lengths.length} spells at a team that both started and ended in this period. {lengths.filter((n) => n <= 2).length} of them
        lasted two seasons or less, and {one} were over after a single season.
      </p>
      <p>These drivers have been with their team the longest, counting {lastYear}:</p>
      <table className={table}>
        <thead>
          <tr className={headRow}>
            <th scope="col" className={cell}>Driver</th>
            <th scope="col" className={cell}>Team</th>
            <th scope="col" className={cell}>Since</th>
            <th scope="col" className={cell}>Seasons</th>
          </tr>
        </thead>
        <tbody>
          {current.map((s) => (
            <tr key={s.driver} className="border-b border-line tabular-nums">
              <th scope="row" className={`${cell} font-semibold`}><Driver name={s.driver} /></th>
              <td className={cell}>{s.team}</td>
              <td className={cell}>{s.from}</td>
              <td className={cell}>{s.seasons}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <H2>Does a long contract help?</H2>
      <p>
        It helps, but it isn't a guarantee. <Driver name="Sergio Pérez" /> signed a new Red Bull contract in 2024 that ran to 2026, and was out
        before 2025 began. Options and exit clauses can end a deal early, as we explain in{' '}
        <a className={a} href={href('/guides/how-f1-contracts-work')}>how F1 contracts work</a>.
      </p>

      <H2>How we counted</H2>
      <p>
        We use the two drivers who started most races for each team, from our <a className={a} href={href('/seasons')}>season archive</a>. A team
        that only changed its name counts as the same team, so going from Toro Rosso to AlphaTauri or from Sauber to Audi isn't a move. Swaps
        during a season are not counted as separate moves. The {data.nextSeason} grid is the one that has been announced.
      </p>
      <p>These are the drivers who moved or left each winter:</p>
      <ul className="list-disc space-y-2 pl-5">
        {[...winters].reverse().map((w) => (
          <li key={w.from}>
            <strong>{w.from} to {w.from + 1}.</strong>{' '}
            {([['Moved', w.moved], ['Left', w.left]] as const).filter(([, names]) => names.length).map(([label, names]) => (
              <Fragment key={label}>
                {label}: {names.map((n, i) => <Fragment key={n}>{i > 0 && ', '}<Driver name={n} /></Fragment>)}.{' '}
              </Fragment>
            ))}
          </li>
        ))}
      </ul>
    </GuideLayout>
  );
}
