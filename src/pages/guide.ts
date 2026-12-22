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
  published: '2026-12-28',
  driver: 'max-verstappen',
};

export const GUIDES = [GUIDE, VERSTAPPEN_CLAUSE];
