// Team principals and their contracts (src/data/principals.json).
import principalsJson from './principals.json';
import { data, getTeam, type Basis } from './index';

export interface Principal {
  id: string;
  name: string;
  /** IOC-style three-letter code, as in f1data.json. */
  nationality: string;
  team: string;
  title: 'principal' | 'advisor' | 'interim';
  /** Month they took charge, YYYY-MM. */
  since: string;
  deal: { signed?: string; kind: 'years' | 'multi' | 'long' | 'none'; end?: number; basis?: Basis };
  shareholder?: boolean;
  /** A reported replacement that is not official yet. */
  successor?: { name: string; season: number; confirmed?: boolean };
  sources: { label: string; url: string }[];
}

const teamOrder = new Map(data.teams.map((t, i) => [t.id, i]));

/** In the grid's team order; principals of teams no longer in f1data.json are left out. */
export const principals: Principal[] = (principalsJson.principals as Principal[])
  .filter((p) => teamOrder.has(p.team))
  .sort((a, b) => teamOrder.get(a.team)! - teamOrder.get(b.team)!);
export const principalsUpdated: string = principalsJson.updated;

export const principalPath = (p: Principal) => `/team-principals/${p.id}`;
export const principalOfTeam = (teamId: string) => principals.find((p) => p.team === teamId);
export const principalTeam = (p: Principal) => getTeam(p.team);
/** True when the known end year has passed without a new deal being recorded. */
export const dealExpired = (p: Principal) => p.deal.end !== undefined && p.deal.end < data.nextSeason;
