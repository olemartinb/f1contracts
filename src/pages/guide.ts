/** The articles under /guides (English only). `driver`: the driver page that links to the article. */
export interface Guide {
  path: string;
  nav: string;
  title: string;
  desc: string;
  published: string;
  driver?: string;
}

export const GUIDE: Guide = {
  path: '/guides/how-f1-contracts-work',
  nav: 'How F1 contracts work',
  title: 'How F1 Driver Contracts Work: Options, Clauses and Secrecy',
  desc: 'How long F1 contracts last, what options and exit clauses mean, why deals are kept secret, and who decides when two teams want the same driver.',
  published: '2026-12-22',
};

export const VERSTAPPEN_CLAUSE: Guide = {
  path: '/guides/verstappen-exit-clause',
  nav: "Verstappen's exit clause",
  title: "Verstappen's Red Bull Exit Clause: What Is Known",
  desc: 'Can Max Verstappen leave Red Bull before 2030? What is confirmed about the exit clause, what is only reported, and what it means for 2028.',
  published: '2026-12-25',
  driver: 'max-verstappen',
};

export const TEAM_CHANGES: Guide = {
  path: '/guides/how-often-f1-drivers-change-teams',
  nav: 'How often F1 drivers change teams',
  title: 'How Often Do F1 Drivers Change Teams? The Numbers Since 2015',
  desc: 'We counted every F1 seat since 2015: how many drivers stay, move or leave each winter, how long they last at a team, and why 2027 is so quiet.',
  published: '2026-12-25',
};

export const OPEN_SEATS: Guide = {
  path: '/guides/which-f1-seats-could-open-in-2028',
  nav: 'Which F1 seats could open in 2028',
  title: 'Which F1 Seats Could Open in 2028? Every Team, With Sources',
  desc: 'Team by team: which 2028 seats are really open, who has an option, and who is waiting. What teams and drivers have said, and what is only reported.',
  published: '2026-12-25',
};

/** Newest first. */
export const GUIDES = [OPEN_SEATS, TEAM_CHANGES, VERSTAPPEN_CLAUSE, GUIDE];

export const GUIDES_INDEX: Guide = {
  path: '/guides',
  nav: 'Articles',
  title: 'F1 Contract Articles: Clauses, Options and the Driver Market',
  desc: 'Articles about F1 contracts and the driver market, with sources and our own numbers.',
  published: '2026-12-25',
};
