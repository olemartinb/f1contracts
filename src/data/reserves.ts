// Official reserve drivers per team (src/data/reserves.json), shown on team pages.
import reservesJson from './reserves.json';

export interface Reserve {
  season: number;
  drivers: string[];
  sources: { label: string; url: string }[];
}

const teams = reservesJson.teams as Record<string, Reserve>;
export const reservesUpdated: string = reservesJson.updated;
export const reserveOf = (teamId: string): Reserve | undefined => teams[teamId];
