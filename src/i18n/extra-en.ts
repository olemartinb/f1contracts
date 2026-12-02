// Text for the season archive, team facts, junior drivers and Latin America pages.
// One object per language in src/i18n/extra.ts; this English one defines the shape.
const en = {
  nav: {
    seasons: 'Past seasons',
    juniors: 'Junior drivers',
    latam: 'Latin American drivers',
  },
  crumbs: {
    seasons: 'Seasons',
    season: (y: number) => `F1 ${y}`,
    juniors: 'Junior drivers',
    latam: 'Latin America',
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
  },
};

export type ExtraDict = typeof en;
export default en;
