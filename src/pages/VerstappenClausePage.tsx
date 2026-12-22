// /guides/verstappen-exit-clause: English-only article. The rivals' contracts come from f1data.json; the rest is
// written by hand: check it when there is news about Verstappen's contract.
import { gridDrivers, teamDrivers } from '../data';
import { href } from '../i18n';
import { H2 } from '../components/Shell';
import { GuideLayout, guideLink as a } from '../components/GuideLayout';
import { GUIDE, VERSTAPPEN_CLAUSE } from './guide';

const SOURCES = [
  ['Sky Sports: Verstappen signs new Red Bull contract until 2030', 'https://www.skysports.com/f1/news/12433/13574907/max-verstappen-red-bull-driver-signs-new-contract-extension-until-2030-formula-1-season-ahead-of-dutch-grand-prix'],
  ['PlanetF1: Verstappen and Mekies on the exit clause', 'https://www.planetf1.com/news/max-verstappen-red-bull-exit-clause-stays-the-same'],
  ['Autosport: Why the clause could not be used for 2026', 'https://www.autosport.com/f1/news/max-verstappen-cannot-use-clause-in-red-bull-contract-heading-into-f1-2026/10746107/'],
  ['Nextgen-Auto: Bild report on a buy-out, with quotes from Raymond Vermeulen', 'https://motorsport.nextgen-auto.com/en/formula-1/red-bull-wants-to-buy-out-verstappen-exit-clause-report,209204.html'],
  ['Sportskeeda: Bild report on clauses in the 2030 contract', 'https://www.sportskeeda.com/f1/news-max-verstappen-s-half-billion-dollar-contract-still-performance-exit-clause-reports-8ad8d59e'],
  ["The Judge 13: Verstappen's Red Bull deal and 2028", 'https://thejudge13.com/2026/08/31/verstappens-red-bull-deal-isnt-as-simple-as-it-looks-2028-could-change-everything/'],
  ['RaceFans: Final 2026 championship points', 'https://www.racefans.net/2026/12/06/2026-abu-dhabi-grand-prix-race-result-and-final-championship-points/'],
];

const RIVALS = [
  ['mercedes', 'Mercedes'],
  ['ferrari', 'Ferrari'],
  ['mclaren', 'McLaren'],
];

export function VerstappenClausePage() {
  const max = gridDrivers.find((d) => d.id === 'max-verstappen');
  return (
    <GuideLayout guide={VERSTAPPEN_CLAUSE} main="Verstappen's" outline="exit clause" sources={SOURCES}>
      <p className="text-lg text-paint">
        Max Verstappen is under contract with Red Bull until {max?.contractEnd ?? 2030}. The German newspaper Bild reports that the deal still has
        performance-related exit clauses. Neither Verstappen nor Red Bull has said what they are, so nobody outside the deal can say for sure when
        Verstappen could leave.
      </p>

      <H2>What is confirmed?</H2>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          On 20 August 2026, before the Dutch Grand Prix, Red Bull announced a new contract until the end of 2030. The old one ran to the end of
          2028.
        </li>
        <li>
          The old contract had exit clauses. Verstappen's manager, Raymond Vermeulen, said so in June 2026, and added that they had never used one.
        </li>
        <li>
          Asked about the new contract, Verstappen told PlanetF1: “I've never disclosed anything in my contract, so yeah, that stays the same.” Team
          principal Laurent Mekies said that everything beyond the 2030 commitment “is our business”.
        </li>
      </ul>

      <H2>How did the old clause work?</H2>
      <p>
        The media reported that it depended on Verstappen's place in the championship at the summer break. The exact limit was never published, and
        reports differ from one year to the next:
      </p>
      <table className="w-full border-collapse border-2 border-line text-left text-paint">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="px-3 py-2">Year</th>
            <th scope="col" className="px-3 py-2">Could leave if</th>
            <th scope="col" className="px-3 py-2">What happened</th>
          </tr>
        </thead>
        <tbody className="align-top">
          <tr className="border-b border-line">
            <th scope="row" className="px-3 py-2 font-semibold">2025</th>
            <td className="px-3 py-2">Outside the top three (Autosport)</td>
            <td className="px-3 py-2">Safely in the top three before the break, so the clause didn't apply</td>
          </tr>
          <tr className="border-b border-line">
            <th scope="row" className="px-3 py-2 font-semibold">2026</th>
            <td className="px-3 py-2">Outside the top two (Sky Sports, PlanetF1)</td>
            <td className="px-3 py-2">Sixth, so Verstappen could have left, but signed until 2030 instead</td>
          </tr>
        </tbody>
      </table>
      <p>
        According to Sky Sports, Verstappen had until October 2026 to decide. In June, Bild reported that Red Bull was considering paying
        at least ten million euros to have the clause removed. We haven't found any confirmation from Red Bull.
      </p>

      <H2>Is there a clause in the new contract?</H2>
      <p>
        Probably, but the details are missing. Bild reports performance-related clauses, and PlanetF1 also writes that the deal comes with clauses. Not everyone agrees: The Judge 13
        writes that they have in effect been removed.
        We haven't found a reliable report of the championship position that would count, or of the first year Verstappen could use it. Be careful
        with articles that give an exact number for the new contract without naming a source.
      </p>

      <H2>What does it mean for 2028?</H2>
      <p>
        It means 2030 is the end date, but not a guarantee. If Red Bull is fast, a performance clause changes nothing. Verstappen finished second in
        2026, after being sixth in the summer. If the car is slow in 2027, the rumours will probably be back.
      </p>
      <p>A clause is also only useful if a better team has room. This is when the contracts at three of the biggest rivals end:</p>
      <table className="w-full border-collapse border-2 border-line text-left text-paint">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="px-3 py-2">Team</th>
            <th scope="col" className="px-3 py-2">Driver</th>
            <th scope="col" className="px-3 py-2">Ends after</th>
          </tr>
        </thead>
        <tbody>
          {RIVALS.flatMap(([id, team]) =>
            teamDrivers(id)
              .filter((d) => d.status !== 'leaving')
              .map((d) => (
                <tr key={d.id} className="border-b border-line">
                  <td className="px-3 py-2">{team}</td>
                  <th scope="row" className="px-3 py-2 font-semibold">
                    <a className={a} href={href(`/drivers/${d.id}`)}>{d.name}</a>
                  </th>
                  <td className="px-3 py-2">
                    {d.contractEnd}
                    {d.basis === 'reported' && ' (reported)'}
                  </td>
                </tr>
              )),
          )}
        </tbody>
      </table>
      <p>
        An end date doesn't mean that the seat is free, because options can extend a contract. See the{' '}
        <a className={a} href={href('/driver-market')}>2028 driver market</a> for the whole grid.
      </p>

      <H2>Was Verstappen close to leaving?</H2>
      <p>
        Sky Sports understands that Verstappen's management talked to McLaren in 2026 about a move for 2027. McLaren boss Zak Brown said publicly
        that there was no opportunity there at the time. Vermeulen was quoted as saying: “Max wants to end his career here - but of course, with the
        opportunity to win.”
      </p>
      <p>
        We update <a className={a} href={href('/drivers/max-verstappen')}>Verstappen's contract page</a> when something changes. To understand
        options and clauses in general, read <a className={a} href={href(GUIDE.path)}>how F1 contracts work</a>.
      </p>
    </GuideLayout>
  );
}
