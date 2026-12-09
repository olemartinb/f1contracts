// Text for the season archive, team facts, junior drivers and Latin America pages.
// One object per language in src/i18n/extra.ts; this English one defines the shape.
const en = {
  nav: {
    seasons: 'Past seasons',
    juniors: 'Junior drivers',
    latam: 'Latin American drivers',
    former: 'Former drivers',
    salaries: 'Driver salaries',
    principals: 'Team principals',
  },
  crumbs: {
    seasons: 'Seasons',
    season: (y: number) => `F1 ${y}`,
    juniors: 'Junior drivers',
    latam: 'Latin America',
    former: 'Former drivers',
    salaries: 'Salaries',
    principals: 'Team principals',
  },
  season: {
    eyebrow: 'Season archive',
    h1: (y: number) => `F1 ${y}`,
    h1b: 'drivers and teams',
    lede: (y: number, teams: number, drivers: number) =>
      `All ${teams} teams and ${drivers} regular drivers of the ${y} Formula 1 season, and every driver change from the year before.`,
    champion: 'Drivers’ champion',
    colTeam: 'Team',
    colDrivers: 'Drivers',
    changesTitle: (y: number) => `What changed for ${y}`,
    joined: 'New on the grid',
    moved: 'Changed teams',
    left: 'Left the grid',
    none: 'No changes.',
    midTitle: 'Changes during the season',
    replaced: (inName: string, outName: string, team: string) => `${inName} replaced ${outName} at ${team}.`,
    standIn: '(stand-in)',
    otherSeasons: 'Other seasons',
    current: (y: number) => `The ${y} grid`,
    note: 'Regular drivers are the ones who started most of the season’s races. One-off stand-ins are left out.',
  },
  seasons: {
    eyebrow: 'Season archive',
    h1: 'F1 seasons',
    h1b: (first: number) => `every grid since ${first}`,
    lede: (first: number, last: number) =>
      `Driver line-ups and champions for every Formula 1 season from ${first} to ${last}, with who joined, moved and left each year.`,
  },
  seasonFaq: {
    whoQ: (y: number) => `Who were the F1 drivers in ${y}?`,
    champQ: (y: number) => `Who won the ${y} F1 drivers’ championship?`,
    champA: (name: string, y: number) => `${name} won the ${y} Formula 1 drivers’ championship.`,
    newQ: (y: number) => `Which drivers joined the F1 grid in ${y}?`,
    newNone: (y: number) => `No new regular drivers joined the grid in ${y}.`,
  },
  team: {
    infoTitle: 'Team facts',
    principal: 'Team principal',
    advisor: 'Team boss (executive advisor)',
    powerUnit: 'Power unit',
    base: 'Base',
    principalQ: (team: string) => `Who is the ${team} team principal?`,
    principalA: (name: string, team: string, y: number) => `${name} leads ${team} in the ${y} season.`,
    advisorA: (name: string, team: string, y: number) =>
      `${team} has no official team principal in ${y}. ${name}, the executive advisor, leads the team.`,
    puQ: (team: string) => `What engine does ${team} use?`,
    puA: (team: string, pu: string, y: number) => `${team} uses ${pu} power units in the ${y} season.`,
  },
  juniors: {
    eyebrow: 'The next generation',
    h1: 'F1 junior drivers',
    h1b: (y: number) => `${y} programmes`,
    lede: (y: number) =>
      `Academy drivers of the Formula 1 teams with a confirmed programme for ${y}: who races where, and who is next in line for a seat. Only confirmed moves with a source are listed.`,
    academy: (team: string) => `${team} academy`,
    reserve: 'Reserve driver',
    graduatedTitle: 'Graduated to F1',
    graduated: (name: string, team: string, y: number) => `${name} steps up to a race seat with ${team} in ${y}.`,
    juniorsQ: (y: number) => `Which F1 academy drivers race in Formula 2 in ${y}?`,
    juniorsA: (list: string) => `${list}.`,
    nextQ: (y: number) => `Who is the next F1 rookie for ${y}?`,
    nextA: (list: string, y: number) => `${list} has a confirmed F1 race seat for ${y}.`,
  },
  latam: {
    eyebrow: 'Latin America in F1',
    h1: 'Latin American',
    h1b: 'F1 drivers',
    lede: (n: number, y: number) =>
      `The ${n} drivers from Latin America on the ${y} Formula 1 grid: their teams, contracts and careers.`,
    countries: { MEX: 'Mexico', ARG: 'Argentina', BRA: 'Brazil' } as Record<string, string>,
    whoQ: (y: number) => `Which Latin American drivers are in F1 in ${y}?`,
    countryQ: (country: string, y: number) => `Which drivers from ${country} are in F1 in ${y}?`,
  },
  rumours: {
    eyebrow: 'Silly season',
    h1: 'F1 rumours',
    h1b: (y: number) => `${y} driver market`,
    lede: (y: number) =>
      `Driver market rumours for ${y} and beyond, each with its sources and status. Rumours are not facts: the contract pages only change when a deal is confirmed.`,
    status: { rumour: 'Rumour', denied: 'Denied', cooled: 'Cooled', confirmed: 'Confirmed' } as Record<string, string>,
    statusHelp: 'Rumour: reported, not confirmed. Denied: the driver or team said no. Cooled: overtaken by events. Confirmed: it became a deal.',
    title: (driver: string, to: string | null, y: number) => (to ? `${driver} → ${to} (${y})` : `${driver} (${y})`),
    q: (driver: string, to: string, y: number) => `Is ${driver} moving to ${to} in ${y}?`,
    latestQ: (y: number) => `What are the latest F1 driver market rumours for ${y}?`,
    driverTitle: 'Rumours',
    seeAll: 'All F1 rumours →',
  },
  past: {
    eyebrow: 'Former F1 driver',
    h1b: (first: number, last: number) => `F1 career ${first}–${last}`,
    lede: (name: string, last: number, team: string, y: number) =>
      `${name} last raced in Formula 1 in ${last}, with ${team}, and is not on the ${y} grid.`,
    nationality: 'Nationality',
    seasons: 'In F1',
    lastTeam: 'Last F1 team',
    titles: 'World titles',
    exitTitle: 'How the F1 career ended',
    nowTitle: 'After F1',
    seasonsTitle: 'Seasons in our archive',
    sources: 'Sources',
    contractQ: (name: string, y: number) => `Does ${name} have an F1 contract for ${y}?`,
    contractA: (name: string, y: number, last: number, team: string) =>
      `No. ${name} has no F1 race seat for ${y}. The last F1 season was ${last}, with ${team}.`,
    teamsQ: (name: string) => `Which F1 teams did ${name} drive for?`,
    teamsA: (name: string, list: string) => `${name} raced in Formula 1 for ${list}.`,
    exitQ: (name: string) => `Why did ${name} leave F1?`,
    nowQ: (name: string) => `What is ${name} doing now?`,
    champQ: (name: string) => `How many world titles did ${name} win?`,
    champA: (name: string, n: number) => `${name} won ${n === 1 ? 'one Formula 1 world title' : `${n} Formula 1 world titles`}.`,
    indexEyebrow: 'Driver archive',
    indexH1: 'Former F1 drivers',
    indexH1b: (y: number) => `since ${y}`,
    indexLede: (first: number) =>
      `Every driver who raced in Formula 1 since ${first} and is no longer on the grid: their career, how it ended and what they do now.`,
    indexLink: 'Former F1 drivers →',
    lastRaced: (y: number, team: string) => `Last raced ${y}, ${team}`,
  },
  salaries: {
    eyebrow: 'Driver pay',
    h1: 'F1 driver salaries',
    h1b: (y: number) => `${y} season`,
    lede: (y: number) =>
      `What each Formula 1 driver is reported to earn in ${y}. Teams do not publish salaries, so these are media estimates of the base salary, without bonuses, personal sponsors or endorsements.`,
    money: (n: string) => `$${n} million`,
    descSalary: (y: number, money: string) => `Reported ${y} base salary: about ${money}.`,
    colDriver: 'Driver',
    colTeam: 'Team',
    colSalary: 'Base salary',
    colUntil: 'Contract until',
    source: 'Source',
    forbesNote: (y: number, name: string, money: string) => `With bonuses included, Forbes estimated that ${name} earned about ${money} in ${y}.`,
    driverA: (name: string, y: number, money: string, source: string) =>
      `${name}'s base salary for ${y} is reported at about ${money} (${source}). Teams do not publish salaries, so this is an estimate, without bonuses or personal sponsors.`,
    link: 'All F1 driver salaries →',
    highestQ: (y: number) => `Who is the highest-paid F1 driver in ${y}?`,
    highestA: (name: string, team: string, money: string, second: string, money2: string) =>
      `${name} (${team}), with a reported base salary of about ${money}. Next is ${second} at about ${money2}.`,
    totalQ: (y: number) => `How much do all F1 drivers earn together in ${y}?`,
    totalA: (y: number, money: string, n: number) => `About ${money} in reported base salaries for the ${n} race drivers in ${y}, before bonuses.`,
    bonusQ: 'Are bonuses included in these F1 salaries?',
    bonusA:
      'No. The figures are the reported base salaries. Win and points bonuses, personal sponsors and endorsements come on top, and for the top drivers they are worth millions.',
    lowestQ: (y: number) => `Who is the lowest-paid F1 driver in ${y}?`,
    lowestA: (names: string, money: string) =>
      `${names}, with reported base salaries of ${money}. Rookies and young drivers usually earn the least.`,
  },
  bosses: {
    eyebrow: 'Team bosses',
    indexH1: 'F1 team principals',
    indexH1b: (y: number) => `${y} contracts`,
    indexLede: (y: number) =>
      `Who runs each Formula 1 team in ${y}, since when, and how long their contract runs. Teams rarely publish the length of a team principal's deal; where they have not, we say so.`,
    colTeam: 'Team',
    colBoss: 'Team principal',
    colSince: 'In charge since',
    colUntil: 'Contract until',
    undisclosed: 'Not published',
    advisorTag: 'executive advisor',
    expiredShort: 'no new deal announced',
    eyebrowOne: (team: string) => `${team} team principal`,
    h1b: 'contract',
    factNationality: 'Nationality',
    contractTitle: 'Contract',
    dealYears: (name: string, team: string, signed: string, end: number) =>
      `${team} announced a new contract for ${name} in ${signed}. It runs until the end of the ${end} season.`,
    dealYearsPast: (name: string, team: string, signed: string, end: number) =>
      `${team} announced a new contract for ${name} in ${signed}, running until the end of the ${end} season. No new contract has been announced since.`,
    dealMulti: (name: string, team: string, signed: string) =>
      `${name} signed a new multi-year contract with ${team} in ${signed}. The team has not said how long it runs.`,
    dealLong: (name: string, team: string, signed: string) =>
      `${name} signed a new long-term contract with ${team} in ${signed}. The team has not said how long it runs.`,
    dealNone: (name: string, team: string, since: string) =>
      `${name} has led ${team} since ${since}. The length of the contract has not been published.`,
    advisorNote: (name: string, team: string) =>
      `${name} is ${team}'s executive advisor and leads the team without the team principal title.`,
    shareholderNote: (name: string, team: string) => `${name} is also a shareholder in ${team}.`,
    successorNote: (name: string, team: string, y: number) =>
      `Reports say ${name} will take over as ${team} team principal for ${y}. ${team} has not confirmed it yet.`,
    untilQ: (name: string) => `When does ${name}'s contract end?`,
    sinceQ: (name: string, team: string) => `How long has ${name} led ${team}?`,
    sinceA: (name: string, team: string, since: string) => `${name} has led ${team} since ${since}.`,
    longestQ: 'Which F1 team principal has the longest contract?',
    longestA: (list: string, end: number) => `${list}, with contracts until the end of ${end}.`,
    longestServingQ: 'Who is the longest-serving F1 team principal?',
    longestServingA: (name: string, team: string, since: string) => `${name}, who has led ${team} since ${since}.`,
    publishedQ: 'Do F1 teams publish team principal contracts?',
    publishedA: (n: number, total: number) =>
      `Rarely in full. Of the ${total} teams, ${n} have published an end date for their team principal's current deal. The others only say "multi-year" or "long-term", or nothing at all.`,
    indexLink: 'All F1 team principals →',
    otherBosses: 'Other team principals',
  },
  builder: {
    eyebrow: 'Your prediction',
    h1: 'Build the',
    h1b: (y: number) => `${y} F1 grid`,
    lede: (y: number) =>
      `Tap a driver, then tap a seat. Drivers already signed for ${y} start in their seats. Change anything you like.`,
    pool: 'Drivers',
    empty: 'Empty seat',
    pick: (name: string) => `Now tap a seat for ${name}`,
    reset: 'Start again',
    signed: (y: number) => `Signed for ${y}`,
    others: 'Other drivers',
    juniors: 'Juniors and reserves',
    noscript: 'The grid builder needs JavaScript. Without it you see the drivers already signed for each seat.',
    cta: (y: number) => `Build your own ${y} grid →`,
  },
  meta: {
    seasonTitle: (y: number) => `F1 ${y} Drivers and Teams: Full Line-up and Champion`,
    seasonDesc: (y: number, n: number, champ: string) =>
      `All ${n} drivers and teams of the ${y} Formula 1 season, champion ${champ}, and every driver change from the year before.`,
    seasonsTitle: (first: number, last: number) => `F1 Driver Line-ups by Season, ${first}–${last}`,
    seasonsDesc: (first: number, last: number) =>
      `Every Formula 1 grid from ${first} to ${last}: teams, drivers, champions and who joined, moved or left each season.`,
    juniorsTitle: (y: number) => `F1 Junior Drivers ${y}: Academy Drivers in F2, F3 and Reserve Roles`,
    juniorsDesc: (y: number) =>
      `Ferrari, Red Bull, Audi and other F1 academy drivers for ${y}: who races in F2, F3 and F1 Academy, and who is next for a race seat.`,
    latamTitle: (y: number) => `Latin American F1 Drivers ${y}: Contracts and Careers`,
    latamDesc: (y: number, names: string) => `Every Latin American driver in Formula 1 in ${y}: ${names}. Contracts, teams and careers.`,
    rumoursTitle: (y: number) => `F1 ${y} Driver Market Rumours: Who Could Move, With Sources`,
    rumoursDesc: (y: number, names: string) => `The latest F1 driver market rumours for ${y}: ${names}. Each rumour with its sources and whether it was denied or confirmed.`,
    builderTitle: (y: number) => `Build Your ${y} F1 Grid: Predict Every Seat`,
    builderDesc: (y: number) => `Make your own ${y} Formula 1 grid prediction: put every driver in a seat for next season.`,
    pastTitle: (name: string, first: number, last: number) => `${name}: F1 Career ${first}–${last}, Contract and Life After F1`,
    pastDesc: (name: string, first: number, last: number, teams: string, exit: string) =>
      `${name} raced in Formula 1 from ${first} to ${last} for ${teams}. ${exit}`,
    formerTitle: (first: number) => `Former F1 Drivers Since ${first}: Where Are They Now?`,
    formerDesc: (n: number, first: number, names: string) =>
      `${n} drivers who raced in F1 since ${first} and left the grid, including ${names}: careers, exits and what they do now.`,
    salariesTitle: (y: number) => `F1 Driver Salaries ${y}: What Every Driver Earns`,
    salariesDesc: (y: number, top: string) =>
      `Reported base salaries of all F1 drivers in ${y}, from highest to lowest: ${top}. With sources, contract end dates and what is not included.`,
    principalsTitle: (y: number) => `F1 Team Principals ${y}: Who Runs Each Team and Their Contracts`,
    principalsDesc: (y: number, n: number, names: string) =>
      `All ${n} F1 team bosses for ${y} and how long their contracts run: ${names}. With sources.`,
    principalTitleEnd: (name: string, team: string, end: number) => `${name} Contract: ${team} Team Principal Until ${end}`,
    principalTitle: (name: string, team: string) => `${name} Contract as ${team} Team Principal`,
    principalDesc: (name: string, team: string, text: string) => `When does ${name}'s contract as ${team} team principal end? ${text}`,
  },
};

export type ExtraDict = typeof en;
export default en;
