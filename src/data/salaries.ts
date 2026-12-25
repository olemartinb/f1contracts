// Reported driver base salaries for one season (src/data/salaries.json).
import salariesJson from './salaries.json';
import { driverById, type Driver } from './index';

export interface Salary {
  driver: Driver;
  min: number;
  max?: number;
}

export const salarySeason: number = salariesJson.season;
export const salariesUpdated: string = salariesJson.updated;
export const salarySource = salariesJson.source;
export const forbes = salariesJson.forbes;

/** Highest first; entries for drivers no longer in f1data.json are left out. */
export const salaries: Salary[] = salariesJson.drivers
  .filter((s) => driverById.has(s.id))
  .map((s) => ({ driver: driverById.get(s.id)!, min: s.min, max: 'max' in s ? (s as { max?: number }).max : undefined }))
  .sort((a, b) => b.min - a.min || a.driver.name.localeCompare(b.driver.name, 'en'));

export const salaryOfDriver = (id: string) => salaries.find((s) => s.driver.id === id);
/** Sum of the reported figures (lower end of any range), in millions. */
export const salaryTotal = salaries.reduce((n, s) => n + s.min, 0);
