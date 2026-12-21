// Official reserve drivers per team (src/data/reserves.json), shown on team pages.
import { data } from './index';
import reservesJson from './reserves.json';

export interface Reserve {
  season: number;
  drivers: string[];
  sources: { label: string; url: string }[];
}

const teams = reservesJson.teams as Record<string, Reserve>;
export const reservesUpdated: string = reservesJson.updated;
export const reserveOf = (teamId: string): Reserve | undefined => teams[teamId];
/** Teams that have named a reserve for next season. */
export const reservesConfirmed = () =>
  data.teams.filter((tm) => {
    const r = teams[tm.id];
    return r && r.season >= data.nextSeason && r.drivers.length > 0;
  });
