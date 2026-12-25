import type { Driver } from '../data';
import type { Dict } from './en';

/** "de Max" but "d'Oscar": French elides before a vowel. */
const deN = (n: string) => (/^[AEIOUÀÂÉÈÊÎÔ]/i.test(n) ? `d'${n}` : `de ${n}`);

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`;

const fr: Dict = {
  locale: 'fr-FR',
  list,

  contractPhrase: (d: Driver) => {
    if (d.status === 'leaving') return `part après ${d.contractEnd}`;
    const base = `jusqu'à ${d.optionBeyond ? 'au moins ' : ''}la fin de la saison ${d.contractEnd}`;
    if (d.optionYear) return `${base}, avec une option pour ${d.optionYear}`;
    if (d.optionBeyond) return `${base}, avec une option de prolongation`;
    return base;
  },
  contractShort: (d: Driver) => {
    if (d.status === 'leaving') return `part après ${d.contractEnd}`;
    if (d.status === 'unsigned') return `contrat ${d.contractEnd} pas encore signé`;
    if (d.optionYear) return `jusqu'en ${d.contractEnd} (option ${d.optionYear})`;
    if (d.optionBeyond) return `jusqu'en ${d.contractEnd}+`;
    return `jusqu'en ${d.contractEnd}`;
  },
  contractSummary: (d: Driver) => {
    const parts = [`Le contrat se termine après ${d.contractEnd}`];
    if (d.optionYear) parts.push(`option pour ${d.optionYear}`);
    if (d.optionBeyond) parts.push('option de prolongation');
    if (d.status === 'unsigned') parts.push("confirmé par l'écurie mais pas encore signé");
    if (d.basis === 'reported') parts.push('durée selon la presse, non officielle');
    return parts.join(', ');
  },
  endLabel: (d: Driver) =>
    d.status === 'leaving' ? 'Sur le départ' : d.status === 'unsigned' ? 'En attente' : d.basis === 'reported' ? 'Selon la presse' : "Signé jusqu'en",
  endLabelLong: (d: Driver) =>
    d.status === 'leaving'
      ? 'Fin du contrat'
      : d.status === 'unsigned'
        ? 'Confirmé pour'
        : d.basis === 'reported'
          ? "Jusqu'en (selon la presse)"
          : "Signé jusqu'en",

  rookie: 'Rookie',
  unsigned: 'Non signé',
  notYetSigned: 'Pas encore signé',
  leaving: 'Sur le départ',
  tbc: 'À confirmer',
  withOption: 'avec option',
  option: (y: number) => `Option ${y}`,
  source: 'Source',
  details: 'Détails',
  closeDetails: (name: string) => `Fermer les détails ${deN(name)}`,
  fullPage: 'Fiche complète du contrat →',
  updatedOn: (date: string) => `Mis à jour : ${date}`,
  /** For contract dates: set at every review, also when nothing changed. */
  checkedOn: (date: string) => `Dernière vérification : ${date}`,
  advertisement: 'Publicité',

  nav: { grid: 'Grille', market: 'Marché', teams: 'Écuries', changes: 'Actus', faq: 'Questions' },
  crumbs: {
    home: 'Accueil',
    drivers: 'Pilotes',
    teams: 'Écuries',
    changes: 'Actus',
    market: (y: number) => `Marché des pilotes ${y}`,
    grid: (y: number) => `Grille ${y}`,
    outOfContract: (y: number) => `Sans contrat après ${y}`,
  },
  footer: {
    disclaimer: (date: string) =>
      `Site non officiel, sans lien avec la Formule 1, la FIA ou les écuries. Les contrats évoluent ; chaque donnée renvoie à sa source. Dernière vérification : ${date}.`,
    teams: 'Écuries',
    site: 'Site',
    grid: (y: number) => `La grille ${y}`,
    allDrivers: 'Tous les pilotes',
    allTeams: 'Toutes les écuries',
    market: (y: number) => `Marché des pilotes ${y}`,
    outOfContract: 'Sans contrat par année',
    changes: 'Dernières actus',
    rss: 'Flux RSS',
    faq: 'Questions fréquentes',
    privacy: 'Confidentialité (en anglais)',
    language: 'Langue',
  },

  gridUi: {
    viewLabel: 'Vue',
    viewGrid: 'Grille',
    viewList: 'Liste',
    listHeading: (y: number) => `Contrat jusqu'en ${y}`,
    driversCount: (n: number) => `${n} pilote${n === 1 ? '' : 's'}`,
    order: 'Trier la grille',
    byContract: 'Par durée',
    byTeam: 'Par écurie',
    filterTeam: 'Filtrer par écurie',
    allTeams: 'Toutes les écuries',
    search: 'Chercher des pilotes',
    searchPlaceholder: 'Chercher un pilote ou une écurie',
    listLabel: 'Pilotes dans l’ordre de la grille',
    noMatch: (q: string) => `Aucun pilote ne correspond à « ${q} ».`,
    legendContracted: 'Saisons sous contrat',
    legendOption: "Année d'option",
    legendUnsigned: 'Pas encore signé',
    legendReportedTag: 'Selon la presse',
    legendReported: 'Durée rapportée par la presse',
  },

  home: {
    skip: 'Aller à la grille',
    updated: 'Mis à jour',
    h1: 'Contrats des pilotes de F1',
    h1b: (y: number) => `${y} et au-delà`,
    lede: 'F1 Contracts suit tous les contrats des pilotes de Formule 1 : toute la grille, classée selon la durée du contrat de chaque pilote. Le plus long contrat part en pole. Touchez un pilote pour les détails et la source.',
    statSigned: (y: number) => `Baquets signés pour ${y}`,
    statOut: (y: number) => `Sans contrat après ${y}`,
    statLongest: (names: string) => `Contrats les plus longs : ${names}`,
    statOfficial: 'Dates confirmées officiellement',
    gridEyebrow: 'La grille',
    gridTitle: (y: number) => `La grille ${y}, par contrat`,
    gridLede: (y: number) =>
      `Chaque case montre les saisons qu'un pilote a signées depuis ${y}. Les écuries publient rarement la durée, donc « Selon la presse » signifie que l'année de fin vient des médias.`,
    marketEyebrow: 'Le prochain marché',
    marketTitle: (n: number, y: number) => `${n} pilotes sans contrat après ${y}`,
    marketLede: (y: number) => `Ces contrats se terminent avec la saison ${y}, ce qui fait du marché ${y + 1} l'un des plus importants depuis des années.`,
    marketLink: (y: number) => `Tout le marché ${y} →`,
    leavingAfter: (y: number) => `Partent après ${y}`,
    latestEyebrow: 'Actus des contrats',
    latestTitle: 'Dernières actus',
    allChanges: 'Toutes les actus →',
    lineupsEyebrow: (y: number) => `Line-ups ${y}`,
    lineupsTitle: 'Écurie par écurie',
    lineupsLede: (n: number) => `Les ${n} écuries et leurs pilotes pour la saison prochaine, avec l'année de fin de chaque contrat.`,
    numbersNote: (y: number) => `Les numéros sont ceux de la saison ${y}. Un « + » indique que le contrat comprend une option.`,
    faqEyebrow: 'Questions',
    faqTitle: 'Questions sur les contrats',
  },

  faq: {
    salaryQ: (name: string) => `Combien gagne ${name} ?`,
    salaryA: (name: string, team: string) =>
      `${team} n'a pas publié le salaire ${deN(name)}, et les chiffres des médias sont des estimations. Ce site suit la durée des contrats et les options, pas les salaires, car ce sont les données vérifiables.`,
    sources: 'Sources',
    outAfterQ: (y: number) => `Quels pilotes de F1 sont en fin de contrat après ${y} ?`,
    outAfterA: (n: number, y: number, names: string) =>
      `${n} pilotes ont un contrat qui se termine après la saison ${y} : ${names}. Certains comprennent des options de l'écurie ou du pilote.`,
    completeQ: (y: number) => `La grille de F1 ${y} est-elle complète ?`,
    completeUnsigned: (y: number, names: string, count: number) =>
      `Tous les baquets de ${y} ont un pilote. ${names} ${count === 1 ? 'a été confirmé' : 'ont été confirmés'} par l'écurie, mais pas encore signé.`,
    completeYes: (n: number, y: number) => `Oui. Les ${n} baquets de ${y} sont signés.`,
    leavingQ: (y: number) => `Qui quitte la F1 après la saison ${y} ?`,
    rookiesJoin: (names: string, count: number) => `${names} ${count === 1 ? 'arrive sur la grille comme rookie' : 'arrivent sur la grille comme rookies'}.`,
    noLeaving: (y: number) => `Aucun pilote n'a confirmé son départ après la saison ${y}.`,
    whenEndsQ: (name: string) => `Quand se termine le contrat ${deN(name)} ?`,
    whenEndsA: (name: string, team: string, phrase: string) => `${name} est sous contrat avec ${team} ${phrase}.`,
    reportedNote: "La durée exacte n'a pas été confirmée officiellement, elle se base donc sur des informations de presse.",
    longestQ: 'Qui a le plus long contrat en F1 ?',
    longestA: (names: string, count: number, y: number) =>
      `${names} ${count === 1 ? 'est sous contrat' : 'sont sous contrat'} jusqu'à la fin de ${y}, les plus longs de la grille.`,
    sourceQ: "D'où viennent ces informations ?",
    sourceA:
      "Chaque donnée renvoie à sa source : communiqués des écuries quand ils existent, sinon informations des principaux médias de F1. Les écuries publient rarement la durée, donc ce qui est marqué « selon la presse » est la meilleure information publique, pas une donnée confirmée. Ce site n'a aucun lien avec la Formule 1 ou les écuries.",
    isLeavingQ: (name: string, team: string) => `${name} quitte-t-il ${team} ?`,
    yes: 'Oui.',
    officialQ: (name: string) => `La durée du contrat ${deN(name)} est-elle officielle ?`,
    officialYes: (team: string, last: string) => `Oui. L'année de fin a été confirmée par ${team} ou par ${last}.`,
    officialNo: (team: string, src: string) => `Non. ${team} n'a pas publié la durée, l'année de fin vient donc de la presse (${src}).`,
    teammateQ: (name: string, y: number) => `Qui est le coéquipier ${deN(name)} en ${y} ?`,
    contractIn: (name: string, short: string) => `${name} (contrat ${short})`,
    numberQ: (name: string) => `Quel numéro porte ${name} ?`,
    numberA: (name: string, n: number, y: number) => `${name} a couru avec le numéro ${n} en ${y}.`,
    whoDrivesQ: (team: string, y: number) => `Qui pilote pour ${team} en ${y} ?`,
    teamEndsQ: (name: string, team: string) => `Quand se termine le contrat ${deN(name)} avec ${team} ?`,
    teamEndsA: (name: string, phrase: string, reported: boolean) =>
      `${name} est sous contrat ${phrase}. ${reported ? 'La durée vient de la presse.' : "L'année de fin est officielle."}`,
    seatsQ: (y: number) => `Combien de baquets de F1 sont libres pour ${y} ?`,
    seatsA: (signed: number, total: number, y: number, open: number) =>
      `${signed} pilotes sur ${total} ont déjà un contrat pour ${y} ou au-delà, donc jusqu'à ${open} baquets pourraient changer. Certains contrats ont des options que l'écurie ou le pilote peut lever.`,
    bothQ: (y: number) => `Quelles écuries ont leurs deux pilotes sans contrat après ${y} ?`,
    bothA: (names: string, y: number) => `${names}. Leurs deux pilotes actuels ont des contrats qui se terminent avec la saison ${y}.`,
    bothNone: (y: number) => `Aucune. Chaque écurie a au moins un pilote sous contrat au-delà de ${y}.`,
    signedForQ: (y: number) => `Qui a déjà un contrat pour ${y} ?`,
    gridTeamsQ: (y: number) => `Combien d'écuries et de pilotes compte la grille de F1 ${y} ?`,
    gridTeamsA: (teams: number, drivers: number, y: number) => `${teams} écuries et ${drivers} pilotes sont confirmés pour la saison ${y}.`,
    gridRookiesQ: (y: number) => `Qui sont les rookies de la grille de F1 ${y} ?`,
    gridRookiesNone: (y: number) => `Aucun rookie n'est encore confirmé pour ${y}.`,
    newTeamsQ: (y: number) => `Y a-t-il de nouvelles écuries en F1 en ${y} ?`,
    newTeamsA: (y: number, n: number) => `Aucune nouvelle écurie n'est confirmée pour ${y}. La grille reste à ${n} écuries comme en 2026, quand Cadillac est arrivée comme 11e écurie et qu'Audi a repris Sauber.`,
    careerQ: (name: string) => `Pour quelles écuries de F1 ${name} a-t-il couru ?`,
    careerA: (name: string, list: string) => `${name} a couru en F1 pour ${list}.`,
    careerNone: (name: string, team: string, y: number) => `${name} fait ses débuts en F1 avec ${team} en ${y}.`,
  },

  driver: {
    contract: 'contrat',
    leaves: (name: string, team: string, y: number) => `${name} quitte ${team} après la saison ${y}.`,
    underContract: (name: string, team: string, phrase: string) => `${name} est sous contrat avec ${team} ${phrase}.`,
    factTeam: 'Écurie',
    factNumber: (y: number) => `Numéro (${y})`,
    factOption: 'Option',
    factLength: 'Durée',
    factUpdated: 'Mis à jour',
    optionNone: 'Aucune connue',
    optionYes: 'Oui',
    official: 'Officiel',
    reported: 'Selon la presse',
    tba: 'À annoncer',
    detailsTitle: 'Les détails',
    newsTitle: 'Actus du contrat',
    teammates: (n: number, y: number) => `${n > 1 ? 'Coéquipiers' : 'Coéquipier'} en ${y}`,
    teamDrivers: (team: string, y: number) => `Pilotes ${team} ${y}`,
    alsoOut: (y: number) => `Aussi sans contrat après ${y}`,
    questions: 'Questions',
    seeGrid: (y: number) => `Voir toute la grille ${y}`,
    careerTitle: 'Carrière en F1',
    standIn: 'remplaçant',
  },
  team: {
    h1b: (y: number) => `pilotes ${y}`,
    lede: (team: string, y: number) => `Le line-up ${team} pour ${y} et la fin du contrat de chaque pilote. Touchez un pilote pour tous les détails et la source.`,
    others: 'Autres écuries',
  },
  teamsIndex: {
    eyebrow: (n: number) => `${n} écuries`,
    h1: 'Écuries de F1',
    h1b: (y: number) => `line-ups ${y}`,
    lede: (y: number) => `Toutes les écuries de la grille ${y}, leurs pilotes et l'année de fin de chaque contrat.`,
  },
  driversIndex: {
    eyebrow: (n: number) => `${n} pilotes`,
    h1: 'Tous les pilotes',
    h1b: 'de A à Z',
    lede: (y: number) => `Tous les pilotes de la grille ${y} par nom, avec l'année de fin de leur contrat. Pour les voir par durée, consultez`,
    ledeLink: 'la grille',
  },
  changesPage: {
    eyebrow: 'Actus des contrats',
    h1: 'Dernières',
    h1b: 'actus',
    lede: 'Tous les changements de contrat que nous suivons, du plus récent : signatures, prolongations, options et départs. Chacun renvoie à sa source. Suivez-les avec le',
    rss: 'flux RSS',
    driverContract: (name: string) => `${name} : contrat`,
  },
  market: {
    eyebrow: 'Le prochain marché',
    h1: (y: number) => `Marché des pilotes ${y}`,
    h1b: 'qui est libre',
    lede: (y: number, y2: number) =>
      `Tous les pilotes dont le contrat se termine avec la saison ${y}, écurie par écurie, et qui a déjà un baquet pour ${y2}. Mis à jour à chaque changement de contrat.`,
    statOut: (y: number) => `Sans contrat après ${y}`,
    statSigned: (y: number) => `Sous contrat pour ${y} ou plus`,
    statBoth: 'Écuries avec leurs deux pilotes sans contrat',
    watch: 'À surveiller',
    outTitle: (y: number) => `Sans contrat après ${y}`,
    both: 'Les deux baquets',
    signedTitle: (y: number) => `Déjà signés pour ${y}`,
    laterYears: 'Contrats qui se terminent plus tard',
  },
  gridPage: {
    eyebrow: 'Line-ups confirmés',
    h1: (y: number) => `Grille F1 ${y}`,
    h1b: 'toutes les écuries et pilotes',
    lede: (y: number) => `Toutes les écuries et tous les pilotes confirmés pour la saison ${y} de Formule 1, avec numéros et fin de chaque contrat.`,
    colTeam: 'Écurie',
    colDriver: 'Pilote',
    colUntil: 'Contrat',
    newTitle: (y: number) => `Nouveautés pour ${y}`,
    joins: (name: string, team: string) => `${name} rejoint ${team} comme rookie.`,
    leavesTeam: (name: string, team: string) => `${name} quitte ${team}.`,
    noChanges: 'Aucun changement de line-up annoncé.',
  },
  ooc: {
    eyebrow: 'Contrats par année',
    h1: 'Sans contrat',
    h1b: (y: number) => `après ${y}`,
    lede: (n: number, y: number) =>
      n === 1
        ? `Un pilote de Formule 1 a actuellement un contrat qui se termine avec la saison ${y}.`
        : `${n} pilotes de Formule 1 ont actuellement des contrats qui se terminent avec la saison ${y}.`,
    none: (y: number) => `Aucun contrat connu ne se termine avec la saison ${y}.`,
    otherYears: 'Autres années',
    q: (y: number) => `Quels pilotes de F1 sont en fin de contrat après ${y} ?`,
  },

  meta: {
    brand: 'F1 Contracts',
    homeTitle: (_c: number, n: number) => `F1 Contracts ${n} : contrats des pilotes F1 et échéances`,
    homeDesc: (y: number) =>
      `Tous les contrats des pilotes de F1 pour ${y} et au-delà : Verstappen, Hamilton, Norris, Leclerc, Antonelli et toute la grille. Qui est libre, options et sources.`,
    driverTitle: (d: Driver, team: string, pay = false) =>
      d.status === 'leaving'
        ? `Contrat ${deN(d.name)} : quitte ${team} après ${d.contractEnd}`
        : `${d.salary || pay ? 'Contrat et salaire' : 'Contrat'} ${deN(d.name)} : ${team} ${fr.contractShort(d)}`,
    driverDesc: (d: Driver, team: string, note: string) =>
      d.status === 'leaving'
        ? `${d.name} quitte ${team} après la saison ${d.contractEnd}. ${note}`
        : `Jusqu'à quand ${d.name} est-il sous contrat avec ${team} ? ${cap(fr.contractPhrase(d))}. ${note}`,
    teamTitle: (team: string, y: number, names: string) => `Pilotes ${team} ${y} : contrats de ${names}`,
    teamDesc: (team: string, y: number, parts: string) => `Line-up ${team} pour ${y} : ${parts}. Avec les sources de chaque contrat.`,
    changesTitle: 'Actus des contrats F1 : signatures, prolongations et départs',
    changesDesc: (items: string) => `Tous les changements de contrat des pilotes de F1, du plus récent : ${items}.`,
    driversTitle: (y: number) => `Tous les pilotes de F1 et leurs contrats (${y})`,
    driversDesc: (n: number, y: number) => `Fin de contrat des ${n} pilotes de la grille de F1 ${y}, de A à Z, avec options et sources.`,
    teamsTitle: (y: number, n: number, m: number) => `Écuries de F1 ${y} : les ${n} écuries et ${m} pilotes, avec contrats`,
    teamsDesc: (n: number, y: number) => `Les ${n} écuries de Formule 1 en ${y}, leurs pilotes et la fin de chaque contrat.`,
    marketTitle: (y2: number, y: number) => `Marché des pilotes F1 ${y2} : tous les pilotes sans contrat après ${y}`,
    marketDesc: (n: number, y: number, names: string, y2: number) =>
      `${n} pilotes de F1 sont sans contrat après ${y}, dont ${names}. Qui est libre, qui a déjà signé pour ${y2} et les options à suivre.`,
    gridTitle: (y: number, n: number, m: number) => `Grille de F1 ${y} : les ${m} pilotes et ${n} écuries confirmés`,
    gridDesc: (y: number, n: number) => `La grille complète de Formule 1 ${y} : les ${n} pilotes par écurie, numéros, rookies et fin de chaque contrat.`,
    oocTitle: (y: number) => `Pilotes de F1 sans contrat après ${y}`,
    oocDesc: (n: number, y: number, names: string) => `${n} pilote${n === 1 ? '' : 's'} de F1 sous contrat jusqu'en ${y} : ${names}. Avec options et sources.`,
  },
};

export default fr;
