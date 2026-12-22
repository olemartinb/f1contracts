// /guides/how-f1-contracts-work: an English-only guide. The numbers come from f1data.json. The examples are
// written by hand: check them when Verstappen, Hamilton, Russell, Bottas or Colapinto gets a new deal.
import { data, gridDrivers } from '../data';
import { formatDate, href, t } from '../i18n';
import { H2, Page, PageTitle } from '../components/Shell';
import { GUIDE } from './guide';

const a = 'font-semibold text-flag underline-offset-4 hover:underline';

const SOURCES = [
  ['FIA: Decision of the Contract Recognition Board, 2 September 2022', 'https://www.fia.com/news/decision-contract-recognition-board-02092022'],
  ['Speedcafe: The FIA body at the heart of the Piastri saga', 'https://speedcafe.com/the-fia-body-at-the-heart-of-the-piastri-saga/'],
  ['Motor Sport: Piastri rejects Alpine announcement', 'https://www.motorsportmagazine.com/articles/single-seaters/f1/alpine-announces-piastri-for-2023-but-driver-remains-silent'],
  ['PlanetF1: How the Contract Recognition Board works', 'https://www.planetf1.com/news/red-bull-max-verstappen-contract-future-mercedes-why-he-cant-leave-crb'],
  ['PlanetF1: Performance clauses in F1 driver contracts', 'https://www.planetf1.com/news/f1-driver-contract-performance-clauses'],
  ['Motor Sport: Why do so many F1 drivers have multi-year contracts?', 'https://motorsportmagazine.com/articles/single-seaters/f1/why-do-so-many-f1-drivers-have-multi-year-contracts'],
];

export function ContractsGuidePage() {
  const grid = gridDrivers;
  const reported = grid.filter((d) => d.basis === 'reported').length;
  const years = [...new Set(grid.map((d) => d.contractEnd))].sort();
  const driver = (id: string, name: string) => (
    <a className={a} href={href(`/drivers/${id}`)}>
      {name}
    </a>
  );
  return (
    <Page more crumbs={[{ name: t().crumbs.home, href: '/' }, { name: GUIDE.nav, href: GUIDE.path }]}>
      <PageTitle main="How F1 contracts" outline="work" />
      <p className="mt-4 text-sm text-muted">
        <time dateTime={GUIDE.published}>{formatDate(GUIDE.published)}</time> · <a className={a} href={href('/about')}>Who runs F1 Contracts</a>
      </p>
      <div className="mt-6 max-w-2xl space-y-4 leading-relaxed text-muted [&_h2]:pt-8 [&_h2]:text-paint [&_strong]:text-paint">
        <p className="text-lg text-paint">
          An F1 driver contract is a private deal between a driver and a team. Some cover a single season and others run for years, and many have
          options or exit clauses that can change the real end date. If two teams claim the same driver, an independent board in Geneva decides.
        </p>

        <H2>How long do F1 contracts last?</H2>
        <p>
          It varies a lot. This is when the contracts of the {grid.length} drivers on the {data.nextSeason} grid end, according to our own data:
        </p>
        <table className="w-full border-collapse border-2 border-line text-left text-paint">
          <thead>
            <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
              <th scope="col" className="px-3 py-2">Ends after</th>
              <th scope="col" className="px-3 py-2">Drivers</th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => (
              <tr key={y} className="border-b border-line">
                <th scope="row" className="px-3 py-2 font-semibold">{y}</th>
                <td className="px-3 py-2">{grid.filter((d) => d.contractEnd === y).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          For {reported} of them, the end date comes from the media because the team never gave one. See{' '}
          <a className={a} href={href('/')}>every contract and its source</a>.
        </p>

        <H2>What does “multi-year” mean?</H2>
        <p>
          Less than you might think. Teams often announce a “multi-year” deal without saying when it ends. Contract lawyer Dan Chapman, who has
          worked with Alex Albon, told Motor Sport that any contract for two or more years can be called multi-year, and that some have so many
          options that a fixed length would mean little.
        </p>
        <p>
          Keeping the length quiet can also be useful. Motor Sport suggests it stops rival teams from knowing when a driver becomes available.
        </p>

        <H2>What is an option?</H2>
        <p>
          An option lets one side extend the contract without negotiating a new one. It can belong to the team or the driver, and that decides who
          is in control:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Team option:</strong> Cadillac used one to keep {driver('valtteri-bottas', 'Valtteri Bottas')} for 2027, and Alpine did the
            same with {driver('franco-colapinto', 'Franco Colapinto')}.
          </li>
          <li>
            <strong>Driver option:</strong> {driver('lewis-hamilton', 'Lewis Hamilton')}'s Ferrari contract is reported to include a 2028 option
            that only Hamilton can use. Ferrari has never confirmed it.
          </li>
          <li>
            <strong>One-plus-one:</strong> one fixed season plus an option for a second.{' '}
            {driver('george-russell', 'George Russell')} was reported to have signed this kind of deal with Mercedes in 2025.
          </li>
        </ul>

        <H2>Can a driver leave early?</H2>
        <p>
          Only if the contract allows it or the team agrees. A performance clause can open the door, and it can work both ways. Le Mans winner
          Richard Bradley has said that a team may be able to cut a driver's pay or end the deal if the driver is too far behind their teammate. A
          driver may be able to leave if the car isn't good enough.
        </p>
        <p>
          The best-known example is {driver('max-verstappen', 'Max Verstappen')}, who signed with Red Bull until 2030 in August 2026. Reports say
          that deal has performance-related exit clauses, but the exact terms aren't public. That's why a 2030 end date doesn't guarantee that
          Verstappen stays until 2030.
        </p>
        <p>
          A contract doesn't guarantee a particular seat either. {driver('liam-lawson', 'Liam Lawson')} started 2025 at Red Bull and was moved to
          its sister team, Racing Bulls, during the same season.
        </p>

        <H2>Who checks F1 contracts?</H2>
        <p>
          The <strong>Contract Recognition Board</strong> (CRB) registers driver contracts and settles disputes about them. The FIA says it has four
          members of different nationalities, all lawyers, chosen by the president of the International Court of Arbitration.
        </p>
        <p>
          According to Speedcafe, a team sends in a sealed copy of the contract with the money blacked out, plus a form with the main details. The
          envelope stays closed unless there is a dispute. PlanetF1 reports that the form lists any options, and that a driver can't get the
          licence needed to race without a confirmation from the board.
        </p>

        <H2>What if two teams claim the same driver?</H2>
        <p>
          That happened with {driver('oscar-piastri', 'Oscar Piastri')} in 2022. Alpine announced Piastri for 2023, but Piastri said there was no
          deal. The board met on 29 August and published its decision on 2 September: the only valid contract was the one signed with McLaren on 4
          July 2022. Piastri has raced for McLaren since 2023.
        </p>

        <H2>Why are F1 contracts secret?</H2>
        <p>
          Teams don't have to publish them. Pay and bonuses have always been confidential, and the length is often kept quiet too. So when a team
          doesn't give an end date, we use major news outlets and mark the contract as reported. We do the same with{' '}
          <a className={a} href={href('/salaries')}>driver salaries</a>, which are media estimates.
        </p>

        <H2>Sources</H2>
        <ul className="list-disc space-y-2 pl-5">
          {SOURCES.map(([label, url]) => (
            <li key={url}>
              <a className={a} href={url} target="_blank" rel="noopener">{label}</a>
            </li>
          ))}
        </ul>
        <p>The driver examples link to pages with their own sources.</p>
      </div>
    </Page>
  );
}
