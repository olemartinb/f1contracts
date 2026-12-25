import type { Driver } from '../data';
import type { Dict } from './en';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;

const it: Dict = {
  locale: 'it-IT',
  list,

  contractPhrase: (d: Driver) => {
    if (d.status === 'leaving') return `lascia dopo il ${d.contractEnd}`;
    const base = `fino ${d.optionBeyond ? 'almeno ' : ''}alla fine della stagione ${d.contractEnd}`;
    if (d.optionYear) return `${base}, con opzione per il ${d.optionYear}`;
    if (d.optionBeyond) return `${base}, con opzione di estensione`;
    return base;
  },
  contractShort: (d: Driver) => {
    if (d.status === 'leaving') return `lascia dopo il ${d.contractEnd}`;
    if (d.status === 'unsigned') return `contratto ${d.contractEnd} non ancora firmato`;
    if (d.optionYear) return `fino al ${d.contractEnd} (opzione ${d.optionYear})`;
    if (d.optionBeyond) return `fino al ${d.contractEnd}+`;
    return `fino al ${d.contractEnd}`;
  },
  contractSummary: (d: Driver) => {
    const parts = [`Il contratto scade dopo il ${d.contractEnd}`];
    if (d.optionYear) parts.push(`opzione per il ${d.optionYear}`);
    if (d.optionBeyond) parts.push('opzione di estensione');
    if (d.status === 'unsigned') parts.push('confermato dal team ma non ancora firmato');
    if (d.basis === 'reported') parts.push('durata secondo la stampa, non ufficiale');
    return parts.join(', ');
  },
  endLabel: (d: Driver) =>
    d.status === 'leaving' ? 'In uscita' : d.status === 'unsigned' ? 'In sospeso' : d.basis === 'reported' ? 'Secondo stampa' : 'Firmato fino al',
  endLabelLong: (d: Driver) =>
    d.status === 'leaving'
      ? 'Fine del contratto'
      : d.status === 'unsigned'
        ? 'Confermato per il'
        : d.basis === 'reported'
          ? 'Fino al (secondo stampa)'
          : 'Firmato fino al',

  rookie: 'Esordiente',
  unsigned: 'Non firmato',
  notYetSigned: 'Non ancora firmato',
  leaving: 'In uscita',
  tbc: 'Da confermare',
  withOption: 'con opzione',
  option: (y: number) => `Opzione ${y}`,
  source: 'Fonte',
  details: 'Dettagli',
  closeDetails: (name: string) => `Chiudi i dettagli di ${name}`,
  fullPage: 'Scheda completa del contratto →',
  updatedOn: (date: string) => `Aggiornato: ${date}`,
  /** For contract dates: set at every review, also when nothing changed. */
  checkedOn: (date: string) => `Ultimo controllo: ${date}`,
  advertisement: 'Pubblicità',

  nav: { grid: 'Griglia', market: 'Mercato', teams: 'Team', changes: 'Novità', faq: 'Domande' },
  crumbs: {
    home: 'Home',
    drivers: 'Piloti',
    teams: 'Team',
    changes: 'Novità',
    market: (y: number) => `Mercato piloti ${y}`,
    grid: (y: number) => `Griglia ${y}`,
    outOfContract: (y: number) => `Senza contratto dopo il ${y}`,
  },
  footer: {
    disclaimer: (date: string) =>
      `Sito non ufficiale, senza legami con la Formula 1, la FIA o i team. I contratti cambiano; ogni dato rimanda alla sua fonte. Ultimo controllo: ${date}.`,
    teams: 'Team',
    site: 'Sito',
    grid: (y: number) => `La griglia ${y}`,
    allDrivers: 'Tutti i piloti',
    allTeams: 'Tutti i team',
    market: (y: number) => `Mercato piloti ${y}`,
    outOfContract: 'Senza contratto per anno',
    changes: 'Ultime novità',
    rss: 'Feed RSS',
    faq: 'Domande frequenti',
    privacy: 'Privacy (in inglese)',
    language: 'Lingua',
  },

  gridUi: {
    viewLabel: 'Vista',
    viewGrid: 'Griglia',
    viewList: 'Elenco',
    listHeading: (y: number) => `Contratto fino al ${y}`,
    driversCount: (n: number) => `${n} pilot${n === 1 ? 'a' : 'i'}`,
    order: 'Ordina la griglia',
    byContract: 'Per durata',
    byTeam: 'Per team',
    filterTeam: 'Filtra per team',
    allTeams: 'Tutti i team',
    search: 'Cerca piloti',
    searchPlaceholder: 'Cerca pilota o team',
    listLabel: 'Piloti in ordine di griglia',
    noMatch: (q: string) => `Nessun pilota corrisponde a «${q}».`,
    legendContracted: 'Stagioni sotto contratto',
    legendOption: 'Anno di opzione',
    legendUnsigned: 'Non ancora firmato',
    legendReportedTag: 'Secondo stampa',
    legendReported: 'Durata riportata dalla stampa',
  },

  home: {
    skip: 'Vai alla griglia',
    updated: 'Aggiornato',
    h1: 'Contratti dei piloti di F1',
    h1b: (y: number) => `${y} e oltre`,
    lede: 'F1 Contracts segue tutti i contratti dei piloti di Formula 1: tutta la griglia, ordinata per durata del contratto di ogni pilota. Il contratto più lungo parte dalla pole. Tocca un pilota per i dettagli e la fonte.',
    statSigned: (y: number) => `Sedili firmati per il ${y}`,
    statOut: (y: number) => `Senza contratto dopo il ${y}`,
    statLongest: (names: string) => `Contratti più lunghi: ${names}`,
    statOfficial: 'Date confermate ufficialmente',
    gridEyebrow: 'La griglia',
    gridTitle: (y: number) => `La griglia ${y}, per contratto`,
    gridLede: (y: number) =>
      `Ogni casella mostra le stagioni che un pilota ha firmato dal ${y}. I team raramente pubblicano la durata, quindi «Secondo stampa» indica che l'anno finale viene dai media.`,
    marketEyebrow: 'Il prossimo mercato',
    marketTitle: (n: number, y: number) => `${n} piloti senza contratto dopo il ${y}`,
    marketLede: (y: number) => `Questi contratti scadono con la stagione ${y}, rendendo il mercato ${y + 1} uno dei più grandi da anni.`,
    marketLink: (y: number) => `Tutto il mercato ${y} →`,
    leavingAfter: (y: number) => `Lasciano dopo il ${y}`,
    latestEyebrow: 'Notizie sui contratti',
    latestTitle: 'Ultime novità',
    allChanges: 'Tutte le novità →',
    lineupsEyebrow: (y: number) => `Formazioni ${y}`,
    lineupsTitle: 'Team per team',
    lineupsLede: (n: number) => `I ${n} team e i loro piloti per la prossima stagione, con l'anno di scadenza di ogni contratto.`,
    numbersNote: (y: number) => `I numeri sono quelli della stagione ${y}. Un «+» indica che il contratto include un'opzione.`,
    faqEyebrow: 'Domande',
    faqTitle: 'Domande sui contratti',
  },

  faq: {
    salaryQ: (name: string) => `Quanto guadagna ${name}?`,
    salaryA: (name: string, team: string) =>
      `${team} non ha pubblicato lo stipendio di ${name}, e le cifre dei media sono stime. Questo sito segue la durata dei contratti e le opzioni, non gli stipendi, perché sono i dati verificabili.`,
    sources: 'Fonti',
    outAfterQ: (y: number) => `Quali piloti di F1 restano senza contratto dopo il ${y}?`,
    outAfterA: (n: number, y: number, names: string) =>
      `${n} piloti hanno contratti che scadono dopo la stagione ${y}: ${names}. Alcuni includono opzioni del team o del pilota.`,
    completeQ: (y: number) => `La griglia di F1 ${y} è completa?`,
    completeUnsigned: (y: number, names: string, count: number) =>
      `Tutti i sedili del ${y} hanno un pilota. ${names} ${count === 1 ? 'è stato confermato' : 'sono stati confermati'} dal team, ma non ancora firmato.`,
    completeYes: (n: number, y: number) => `Sì. Tutti i ${n} sedili del ${y} sono firmati.`,
    leavingQ: (y: number) => `Chi lascia la F1 dopo la stagione ${y}?`,
    rookiesJoin: (names: string, count: number) => `${names} ${count === 1 ? 'arriva in griglia come esordiente' : 'arrivano in griglia come esordienti'}.`,
    noLeaving: (y: number) => `Nessun pilota ha confermato l'addio dopo la stagione ${y}.`,
    whenEndsQ: (name: string) => `Quando scade il contratto di ${name}?`,
    whenEndsA: (name: string, team: string, phrase: string) => `${name} è sotto contratto con ${team} ${phrase}.`,
    reportedNote: 'La durata esatta non è stata confermata ufficialmente, quindi si basa su notizie di stampa.',
    longestQ: 'Chi ha il contratto più lungo in F1?',
    longestA: (names: string, count: number, y: number) =>
      `${names} ${count === 1 ? 'è sotto contratto' : 'sono sotto contratto'} fino alla fine del ${y}, i più lunghi della griglia.`,
    sourceQ: 'Da dove vengono queste informazioni?',
    sourceA:
      'Ogni dato rimanda alla sua fonte: comunicati dei team quando esistono, altrimenti notizie dei principali media di F1. I team raramente pubblicano la durata, quindi ciò che è segnato «secondo stampa» è la migliore informazione pubblica, non un dato confermato. Questo sito non ha legami con la Formula 1 o con i team.',
    isLeavingQ: (name: string, team: string) => `${name} lascia ${team}?`,
    yes: 'Sì.',
    officialQ: (name: string) => `La durata del contratto di ${name} è ufficiale?`,
    officialYes: (team: string, last: string) => `Sì. L'anno finale è stato confermato da ${team} o da ${last}.`,
    officialNo: (team: string, src: string) => `No. ${team} non ha pubblicato la durata, quindi l'anno finale viene dalla stampa (${src}).`,
    teammateQ: (name: string, y: number) => `Chi è il compagno di squadra di ${name} nel ${y}?`,
    contractIn: (name: string, short: string) => `${name} (contratto ${short})`,
    numberQ: (name: string) => `Che numero ha ${name}?`,
    numberA: (name: string, n: number, y: number) => `${name} ha corso con il numero ${n} nel ${y}.`,
    whoDrivesQ: (team: string, y: number) => `Chi guida per ${team} nel ${y}?`,
    teamEndsQ: (name: string, team: string) => `Quando scade il contratto di ${name} con ${team}?`,
    teamEndsA: (name: string, phrase: string, reported: boolean) =>
      `${name} è sotto contratto ${phrase}. ${reported ? 'La durata viene dalla stampa.' : "L'anno finale è ufficiale."}`,
    seatsQ: (y: number) => `Quanti sedili di F1 sono liberi per il ${y}?`,
    seatsA: (signed: number, total: number, y: number, open: number) =>
      `${signed} piloti su ${total} hanno già un contratto per il ${y} o oltre, quindi fino a ${open} sedili potrebbero cambiare. Alcuni contratti hanno opzioni che il team o il pilota possono esercitare.`,
    bothQ: (y: number) => `Quali team hanno entrambi i piloti senza contratto dopo il ${y}?`,
    bothA: (names: string, y: number) => `${names}. Entrambi i loro piloti attuali hanno contratti che scadono con la stagione ${y}.`,
    bothNone: (y: number) => `Nessuno. Ogni team ha almeno un pilota sotto contratto oltre il ${y}.`,
    signedForQ: (y: number) => `Chi ha già un contratto per il ${y}?`,
    gridTeamsQ: (y: number) => `Quanti team e piloti ci sono nella griglia di F1 ${y}?`,
    gridTeamsA: (teams: number, drivers: number, y: number) => `${teams} team e ${drivers} piloti sono confermati per la stagione ${y}.`,
    gridRookiesQ: (y: number) => `Chi sono gli esordienti della griglia di F1 ${y}?`,
    gridRookiesNone: (y: number) => `Nessun esordiente è ancora stato confermato per il ${y}.`,
    newTeamsQ: (y: number) => `Ci sono nuovi team in F1 nel ${y}?`,
    newTeamsA: (y: number, n: number) => `Nessun nuovo team è confermato per il ${y}. La griglia resta a ${n} team come nel 2026, quando Cadillac è entrata come 11º team e Audi ha rilevato Sauber.`,
    careerQ: (name: string) => `Per quali team di F1 ha corso ${name}?`,
    careerA: (name: string, list: string) => `${name} ha corso in F1 con ${list}.`,
    careerNone: (name: string, team: string, y: number) => `${name} debutta in F1 con ${team} nel ${y}.`,
  },

  driver: {
    contract: 'contratto',
    leaves: (name: string, team: string, y: number) => `${name} lascia ${team} dopo la stagione ${y}.`,
    underContract: (name: string, team: string, phrase: string) => `${name} è sotto contratto con ${team} ${phrase}.`,
    factTeam: 'Team',
    factNumber: (y: number) => `Numero (${y})`,
    factOption: 'Opzione',
    factLength: 'Durata',
    factUpdated: 'Aggiornato',
    optionNone: 'Nessuna nota',
    optionYes: 'Sì',
    official: 'Ufficiale',
    reported: 'Secondo stampa',
    tba: 'Da annunciare',
    detailsTitle: 'I dettagli',
    newsTitle: 'Notizie sul contratto',
    teammates: (n: number, y: number) => `${n > 1 ? 'Compagni di squadra' : 'Compagno di squadra'} nel ${y}`,
    teamDrivers: (team: string, y: number) => `Piloti ${team} ${y}`,
    alsoOut: (y: number) => `Anche senza contratto dopo il ${y}`,
    questions: 'Domande',
    seeGrid: (y: number) => `Vedi tutta la griglia ${y}`,
    careerTitle: 'Carriera in F1',
    standIn: 'sostituto',
  },
  team: {
    h1b: (y: number) => `piloti ${y}`,
    lede: (team: string, y: number) => `La formazione ${team} per il ${y} e quando scade il contratto di ogni pilota. Tocca un pilota per tutti i dettagli e la fonte.`,
    others: 'Altri team',
  },
  teamsIndex: {
    eyebrow: (n: number) => `${n} team`,
    h1: 'Team di F1',
    h1b: (y: number) => `formazioni ${y}`,
    lede: (y: number) => `Tutti i team della griglia ${y}, i loro piloti e l'anno di scadenza di ogni contratto.`,
  },
  driversIndex: {
    eyebrow: (n: number) => `${n} piloti`,
    h1: 'Tutti i piloti',
    h1b: 'dalla A alla Z',
    lede: (y: number) => `Tutti i piloti della griglia ${y} per cognome, con l'anno di scadenza del contratto. Per vederli per durata, guarda`,
    ledeLink: 'la griglia',
  },
  changesPage: {
    eyebrow: 'Notizie sui contratti',
    h1: 'Ultime',
    h1b: 'novità',
    lede: 'Tutti i cambi di contratto che seguiamo, dal più recente: firme, rinnovi, opzioni e addii. Ognuno rimanda alla sua fonte. Seguili con il',
    rss: 'feed RSS',
    driverContract: (name: string) => `${name}: contratto`,
  },
  market: {
    eyebrow: 'Il prossimo mercato',
    h1: (y: number) => `Mercato piloti ${y}`,
    h1b: 'chi è libero',
    lede: (y: number, y2: number) =>
      `Tutti i piloti il cui contratto scade con la stagione ${y}, team per team, e chi ha già un sedile per il ${y2}. Aggiornato a ogni cambio di contratto.`,
    statOut: (y: number) => `Senza contratto dopo il ${y}`,
    statSigned: (y: number) => `Sotto contratto per il ${y} o oltre`,
    statBoth: 'Team con entrambi i piloti senza contratto',
    watch: 'Da tenere d’occhio',
    outTitle: (y: number) => `Senza contratto dopo il ${y}`,
    both: 'Entrambi i sedili',
    signedTitle: (y: number) => `Già firmati per il ${y}`,
    laterYears: 'Contratti che scadono più tardi',
  },
  gridPage: {
    eyebrow: 'Formazioni confermate',
    h1: (y: number) => `Griglia F1 ${y}`,
    h1b: 'tutti i team e i piloti',
    lede: (y: number) => `Tutti i team e i piloti confermati per la stagione ${y} di Formula 1, con numeri e scadenza di ogni contratto.`,
    colTeam: 'Team',
    colDriver: 'Pilota',
    colUntil: 'Contratto',
    newTitle: (y: number) => `Novità per il ${y}`,
    joins: (name: string, team: string) => `${name} arriva in ${team} come esordiente.`,
    leavesTeam: (name: string, team: string) => `${name} lascia ${team}.`,
    noChanges: 'Nessun cambio di formazione annunciato.',
  },
  ooc: {
    eyebrow: 'Contratti per anno',
    h1: 'Senza contratto',
    h1b: (y: number) => `dopo il ${y}`,
    lede: (n: number, y: number) =>
      n === 1
        ? `Un pilota di Formula 1 ha ora un contratto che scade con la stagione ${y}.`
        : `${n} piloti di Formula 1 hanno ora contratti che scadono con la stagione ${y}.`,
    none: (y: number) => `Non si conosce alcun contratto che scada con la stagione ${y}.`,
    otherYears: 'Altri anni',
    q: (y: number) => `Quali piloti di F1 restano senza contratto dopo il ${y}?`,
  },

  meta: {
    brand: 'F1 Contracts',
    homeTitle: (_c: number, n: number) => `F1 Contracts ${n}: contratti dei piloti F1 e scadenze`,
    homeDesc: (y: number) =>
      `Tutti i contratti dei piloti di F1 per il ${y} e oltre: Verstappen, Hamilton, Norris, Leclerc, Antonelli e tutta la griglia. Chi è libero, opzioni e fonti.`,
    driverTitle: (d: Driver, team: string, pay = false) =>
      d.status === 'leaving'
        ? `Contratto di ${d.name}: lascia ${team} dopo il ${d.contractEnd}`
        : `${d.salary || pay ? 'Contratto e stipendio' : 'Contratto'} di ${d.name}: ${team} ${it.contractShort(d)}`,
    driverDesc: (d: Driver, team: string, note: string) =>
      d.status === 'leaving'
        ? `${d.name} lascia ${team} dopo la stagione ${d.contractEnd}. ${note}`
        : `Fino a quando ha contratto ${d.name} con ${team}? ${cap(it.contractPhrase(d))}. ${note}`,
    teamTitle: (team: string, y: number, names: string) => `Piloti ${team} ${y}: contratti di ${names}`,
    teamDesc: (team: string, y: number, parts: string) => `Formazione ${team} per il ${y}: ${parts}. Con le fonti di ogni contratto.`,
    changesTitle: 'Notizie sui contratti F1: firme, rinnovi e addii',
    changesDesc: (items: string) => `Tutti i cambi di contratto dei piloti di F1, dal più recente: ${items}.`,
    driversTitle: (y: number) => `Tutti i piloti di F1 e i loro contratti (${y})`,
    driversDesc: (n: number, y: number) => `Scadenza del contratto dei ${n} piloti della griglia di F1 ${y}, dalla A alla Z, con opzioni e fonti.`,
    teamsTitle: (y: number, n: number, m: number) => `Team di F1 ${y}: tutti gli ${n} team e i ${m} piloti, con contratti`,
    teamsDesc: (n: number, y: number) => `I ${n} team di Formula 1 del ${y}, i loro piloti e quando scade ogni contratto.`,
    marketTitle: (y2: number, y: number) => `Mercato piloti F1 ${y2}: tutti i piloti senza contratto dopo il ${y}`,
    marketDesc: (n: number, y: number, names: string, y2: number) =>
      `${n} piloti di F1 restano senza contratto dopo il ${y}, tra cui ${names}. Chi è libero, chi ha già firmato per il ${y2} e le opzioni da seguire.`,
    gridTitle: (y: number, n: number, m: number) => `Griglia di F1 ${y}: tutti i ${m} piloti e gli ${n} team confermati`,
    gridDesc: (y: number, n: number) => `La griglia completa di Formula 1 ${y}: i ${n} piloti per team, numeri, esordienti e scadenza di ogni contratto.`,
    oocTitle: (y: number) => `Piloti di F1 senza contratto dopo il ${y}`,
    oocDesc: (n: number, y: number, names: string) => `${n} pilot${n === 1 ? 'a' : 'i'} di F1 con contratto fino al ${y}: ${names}. Con opzioni e fonti.`,
  },
};

export default it;
