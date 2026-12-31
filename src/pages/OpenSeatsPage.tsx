// /guides/which-f1-seats-could-open-in-2028: English-only article, written by hand from the sources below. Only the
// driver counts come from f1data.json: check the text when one of the contracts it mentions changes.
import { data, driverPath, gridDrivers } from '../data';
import { href } from '../i18n';
import { H2 } from '../components/Shell';
import { GuideLayout, guideLink as a } from '../components/GuideLayout';
import { OPEN_SEATS } from './guide';

const SOURCES = [
  ['The Race: what next for Herta', 'https://www.the-race.com/formula-1/what-next-for-herta-after-disappointing-bottas-2027-decision/'],
  ['RacingNews365: Tsolov and 2028', 'https://racingnews365.com/red-bull-map-out-clear-f1-2028-route-for-exceptional-talent'],
  ['AutoRacing1: Alonso on his one-year deal', 'https://www.autoracing1.com/pl/505251/formula-1-news-alonso-signs-one-year-deal-but-2027-may-not-be-his-last/'],
  ['The Race: Alonso and Stroll stay', 'https://www.the-race.com/formula-1/alonso-extends-f1-career-into-2027/'],
  ['PlanetF1: Hamilton and the 2028 option', 'https://www.planetf1.com/news/lewis-hamilton-ferrari-contract-2028-option-martin-brundle'],
  ['The Race: Hamilton on his future', 'https://www.the-race.com/formula-1/hamilton-f1-career-plans-2030-retirement-ferrari/'],
  ["The Race: Bearman's Haas renewal", 'https://www.the-race.com/formula-1/ollie-bearman-2027-haas-f1-deal-drawn-out-renewal/'],
  ['The Race: what we know about the Albon deal', 'https://the-race.com/formula-1/what-we-know-williams-unveils-new-alex-albon-f1-deal/'],
  ['Auto Motor und Sport: Antonelli contract talks', 'https://www.auto-motor-und-sport.de/formel-1/vertrag-antonelli-mehr-gehalt-lange-laufzeit/'],
  ['Grande Prêmio: Binotto on Hülkenberg', 'https://grandepremio.com/en/f1/binotto-hints-hulkenberg-may-have-already-signed-new-audi-f1-contract/'],
  ['PlanetF1: Bortoleto on his Audi contract', 'https://www.planetf1.com/news/gabriel-bortoleto-audi-contract-carlos-sainz-clause'],
  ['Crash.net: Hadjar and the Red Bull option', 'https://www.crash.net/f1/news/1105201/1/isack-hadjar-red-bull-f1-contract-length-addressed-after-new-deal-confusion'],
  ['PlanetF1: Dunne and 2028', 'https://www.planetf1.com/news/alex-dunne-f1-future-three-teams-2028-opportunities'],
  ['The Irish Times: Dunne moves to IndyCar', 'https://www.irishtimes.com/sport/motorsport/2026/12/16/alex-dunne-confirms-move-to-dale-coyne-racing-indycar-team-for-2027/'],
  ['Grande Prêmio: Tsunoda on returning to F1', 'https://grandepremio.com/en/indy/tsunoda-reveals-offers-from-leading-indycar-and-formula-e-teams-as-he-refuses-to-give-up-on-f1-return/'],
];

function Driver({ id }: { id: string }) {
  const d = data.drivers.find((x) => x.id === id);
  if (!d) throw new Error(`Unknown driver ${id}`);
  return <a className={a} href={href(driverPath(d))}>{d.name}</a>;
}

export function OpenSeatsPage() {
  const ending = gridDrivers.filter((d) => d.contractEnd === 2027).length;
  return (
    <GuideLayout guide={OPEN_SEATS} main="Which F1 seats" outline="could open in 2028" sources={SOURCES}>
      <p className="text-lg text-paint">
        On paper, {ending} of the {gridDrivers.length} contracts on the 2027 grid end after that season. That doesn't mean {ending} free seats. Some
        of those drivers have options, some have deals with no published end date, and some are already talking about staying. Here is what we
        know about each seat.
      </p>

      <H2>The short answer</H2>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Open, and the team says so:</strong> Valtteri Bottas's seat at Cadillac.</li>
        <li><strong>Under pressure:</strong> Liam Lawson and Arvid Lindblad at Racing Bulls, because Nikola Tsolov is next in line.</li>
        <li><strong>Up to the driver:</strong> Fernando Alonso at Aston Martin, and Lewis Hamilton at Ferrari if the reports are right.</li>
        <li><strong>Probably not opening:</strong> Kimi Antonelli at Mercedes and both Audi seats.</li>
      </ul>
      <p>No team has announced a 2028 contract for any of the {ending} drivers yet.</p>

      <H2>Cadillac: the only seat a team calls open</H2>
      <p>
        Cadillac kept <Driver id="valtteri-bottas" /> for 2027 and offered Colton Herta a reserve role. CEO Dan Towriss then said it directly:
        “The seat's open for 2028.” Herta turned the reserve role down because he wants to race.{' '}
        <Driver id="sergio-perez" /> is signed to 2029, so only one Cadillac seat is in play.
      </p>

      <H2>Racing Bulls: Tsolov is coming</H2>
      <p>
        <Driver id="liam-lawson" /> and <Driver id="arvid-lindblad" /> are both confirmed for 2027 only. Nikola Tsolov will be Red Bull's reserve
        that year, and team boss Laurent Mekies says the focus is to get him “ready to race in F1 next”. RacingNews365 reads that as a Racing Bulls
        seat in 2028. If so, one of the two has to move up, move on or lose his place.
      </p>

      <H2>Aston Martin: Alonso isn't saying goodbye</H2>
      <p>
        <Driver id="fernando-alonso" /> has confirmed that his new deal covers one season. He will be 46 when it ends, but he has also said that he
        doesn't think 2027 will be his last year in F1. <Driver id="lance-stroll" /> is different. The team called his deal a long-term contract
        and gave no end date, so we wouldn't count his seat as free.
      </p>

      <H2>Ferrari: it depends on one option</H2>
      <p>
        <Driver id="lewis-hamilton" />'s contract is reported to run to the end of 2027. Sky's Martin Brundle understands that Hamilton also has an
        option for 2028 that only he can use, and The Race reports options through 2028 too. Ferrari hasn't confirmed any of it. In October
        Hamilton said he was “still all in”. <Driver id="oliver-bearman" /> is the obvious candidate if the seat opens, but The Race thinks it
        would have been unreasonable to expect Ferrari to promise him a 2028 seat.
      </p>

      <H2>Mercedes: Antonelli first, then Russell</H2>
      <p>
        Mercedes is reported to be working on a longer contract for world champion <Driver id="kimi-antonelli" />. Auto Motor und Sport sees a deal to
        at least 2030 as the obvious step. Nothing is signed as far as we know. We found no reports of talks with <Driver id="george-russell" /> about
        2028, which makes him the biggest name without a clear answer.
      </p>

      <H2>Audi: both may already be sorted</H2>
      <p>
        Mattia Binotto said that <Driver id="nico-hulkenberg" />'s contract could be extended again, and that “maybe that has even already happened”.
        Audi hasn't announced anything. <Driver id="gabriel-bortoleto" /> says he has a long-term contract and will be with Audi “for the following
        years as well”.
      </p>

      <H2>Red Bull, Williams, Alpine and Haas</H2>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Red Bull:</strong> the team used an option to keep <Driver id="isack-hadjar" /> for 2027, and Mekies calls the contract behind it
          “very long-term”. Red Bull may well have a say in 2028 too.
        </li>
        <li>
          <strong>Williams:</strong> The Race understands that <Driver id="alexander-albon" />'s 2027 news was about exit clauses in his existing
          contract, not a new deal. How good the 2027 car is could decide what he does next.
        </li>
        <li><strong>Alpine:</strong> the team extended <Driver id="franco-colapinto" />'s contract for 2027 without saying how long it runs.</li>
        <li>
          <strong>Haas:</strong> <Driver id="oliver-bearman" />'s seat depends mostly on Ferrari. If he goes there, or gets tired of waiting, Haas
          needs a driver.
        </li>
      </ul>

      <H2>Who is waiting outside the grid?</H2>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Nikola Tsolov</strong> has the clearest route, through Red Bull.</li>
        <li><strong>Colton Herta</strong> knows that Cadillac has a seat to fill.</li>
        <li><strong>Alex Dunne</strong> has, according to PlanetF1, been offered a route to 2028 by at least three midfield teams. He races in IndyCar in 2027.</li>
        <li><strong>Yuki Tsunoda</strong> says that returning to F1 is his top priority.</li>
        <li><Driver id="esteban-ocon" /> lost his Haas seat during the Mexico City weekend and has no 2027 race seat.</li>
      </ul>

      <H2>Our view</H2>
      <p>
        We'd count on one or two seats opening, not {ending}. Cadillac is the safest bet, then Racing Bulls. The big question is Hamilton. If
        he leaves Ferrari, Bearman and Haas are affected right away, and a quiet market becomes a busy one. If he stays, 2028 could look a lot like
        2027.
      </p>
      <p>
        See the full list on our <a className={a} href={href('/driver-market')}>2028 driver market page</a>, the reports we follow on{' '}
        <a className={a} href={href('/rumours')}>F1 rumours</a>, or the numbers on{' '}
        <a className={a} href={href('/guides/how-often-f1-drivers-change-teams')}>how often drivers change teams</a>.
      </p>
    </GuideLayout>
  );
}
