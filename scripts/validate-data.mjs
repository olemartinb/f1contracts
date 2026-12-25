// Build step: checks that the data files in src/data agree with each other, so a bad edit fails the build
// instead of rendering a broken page (e.g. a change that names an unknown driver renders without a link).
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Another data folder can be given as an argument (tests/validate.test.mjs).
const dir = process.argv[2] ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data');
const load = async (f) => JSON.parse(await readFile(path.join(dir, f), 'utf8'));
const [f1, changes, teamInfo, principals, reserves, juniors, rumours, salaries, careers, past, seasons] = await Promise.all(
  ['f1data', 'changes', 'teamInfo', 'principals', 'reserves', 'juniors', 'rumours', 'salaries', 'careers', 'pastDrivers', 'seasons'].map((n) =>
    load(`${n}.json`),
  ),
);

const errors = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warnings = [];
// Real calendar dates only: 2026-02-30 and 2026-13 would be shown as another day or as "Invalid Date".
const realDate = (s) => new Date(`${s}T12:00:00Z`).toJSON()?.slice(0, 10) === s;
const DAY = { test: (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && realDate(s) };
const MONTH = { test: (s) => DAY.test(s) || (/^\d{4}-\d{2}$/.test(s) && realDate(`${s}-01`)) };
const now = process.env.TODAY ?? new Date().toISOString().slice(0, 10);
const isUrl = (u) => typeof u === 'string' && /^https:\/\/[^\s]+$/.test(u);
const checkSource = (file, where, s) => {
  if (!s || !s.label || !isUrl(s.url)) err(file, `${where}: source needs a label and an https url`);
};
const dupes = (list) => list.filter((x, i) => list.indexOf(x) !== i);

// Teams and current drivers
const teamIds = new Set(f1.teams.map((t) => t.id));
const driverIds = new Set(f1.drivers.map((d) => d.id));
const pastIds = new Set(past.drivers.map((d) => d.id));
for (const id of dupes(f1.teams.map((t) => t.id))) err('f1data.json', `duplicate team id ${id}`);
for (const id of dupes(f1.drivers.map((d) => d.id))) err('f1data.json', `duplicate driver id ${id}`);
for (const id of dupes(past.drivers.map((d) => d.id))) err('pastDrivers.json', `duplicate driver id ${id}`);
if (!DAY.test(f1.updated)) err('f1data.json', `"updated" must be YYYY-MM-DD`);
if (!(f1.currentSeason <= f1.nextSeason)) err('f1data.json', 'currentSeason must not be after nextSeason');
for (const d of f1.drivers) {
  if (!teamIds.has(d.team)) err('f1data.json', `${d.id}: unknown team ${d.team}`);
  if (!Number.isInteger(d.contractEnd)) err('f1data.json', `${d.id}: contractEnd must be a year`);
  else if (d.status !== 'leaving' && d.contractEnd < f1.nextSeason) err('f1data.json', `${d.id}: contractEnd ${d.contractEnd} is before the ${f1.nextSeason} season`);
  if (d.optionYear !== undefined && !(d.optionYear > d.contractEnd)) err('f1data.json', `${d.id}: optionYear must be after contractEnd`);
  if (!['signed', 'unsigned', 'leaving'].includes(d.status)) err('f1data.json', `${d.id}: unknown status ${d.status}`);
  if (!['official', 'reported'].includes(d.basis)) err('f1data.json', `${d.id}: unknown basis ${d.basis}`);
  if (d.updated && !DAY.test(d.updated)) err('f1data.json', `${d.id}: "updated" must be YYYY-MM-DD`);
  checkSource('f1data.json', d.id, d.source);
}

const grid = f1.drivers.filter((d) => d.status !== 'leaving');
for (const n of dupes(grid.map((d) => d.number).filter(Boolean))) err('f1data.json', `two drivers have number ${n}`);
for (const id of teamIds) {
  const n = grid.filter((d) => d.team === id).length;
  if (n > 2) err('f1data.json', `${id} has ${n} drivers; mark the one who goes as "leaving"`);
}

// Contract changes: the key "date|driver-or-team" must point at a real page
for (const c of changes.entries) {
  const where = `${c.date} ${c.driver ?? c.team ?? ''}`;
  if (!MONTH.test(c.date)) err('changes.json', `${where}: date must be YYYY-MM or YYYY-MM-DD`);
  if (c.driver && !driverIds.has(c.driver) && !pastIds.has(c.driver)) err('changes.json', `${where}: unknown driver ${c.driver}`);
  if (c.team && !teamIds.has(c.team)) err('changes.json', `${where}: unknown team ${c.team}`);
  if (!c.driver && !c.team) err('changes.json', `${where}: needs a driver or a team`);
  checkSource('changes.json', where, c.source);
}
// Translations and alert emails are looked up by this key, so a second change with the same one would show the wrong text.
for (const k of dupes(changes.entries.map((c) => `${c.date}|${c.driver ?? c.team ?? ''}`))) err('changes.json', `two changes for ${k}: merge them`);
// Month-only dates sit anywhere within their month.
const dates = changes.entries.map((c) => c.date.slice(0, 7));
if (dates.some((d, i) => i > 0 && d > dates[i - 1])) err('changes.json', 'entries must be newest first');

// Team facts, principals, reserves: one entry per team
const infoIds = Object.keys(teamInfo).filter((k) => !k.startsWith('_'));
for (const id of teamIds) if (!infoIds.includes(id)) err('teamInfo.json', `missing team ${id}`);
for (const id of infoIds) if (!teamIds.has(id)) err('teamInfo.json', `unknown team ${id}`);
for (const id of teamIds) if (!reserves.teams[id]) err('reserves.json', `missing team ${id}`);
for (const id of Object.keys(reserves.teams)) if (!teamIds.has(id)) err('reserves.json', `unknown team ${id}`);
for (const [id, r] of Object.entries(reserves.teams)) for (const s of r.sources ?? []) checkSource('reserves.json', id, s);
for (const id of dupes(principals.principals.map((p) => p.id))) err('principals.json', `duplicate id ${id}`);
for (const p of principals.principals) {
  if (!teamIds.has(p.team)) err('principals.json', `${p.id}: unknown team ${p.team}`);
  else if (teamInfo[p.team]?.principal !== p.name) err('principals.json', `${p.id}: name differs from teamInfo.json (${teamInfo[p.team]?.principal})`);
  if (!['principal', 'advisor', 'interim'].includes(p.title)) err('principals.json', `${p.id}: unknown title ${p.title}`);
  for (const s of p.sources ?? []) checkSource('principals.json', p.id, s);
}
for (const p of principals.former) {
  if (!teamIds.has(p.team)) err('principals.json', `${p.id}: unknown team ${p.team}`);
  if (principals.principals.some((c) => c.id === p.id)) err('principals.json', `${p.id}: both current and former`);
  if (!MONTH.test(p.since) || !MONTH.test(p.until) || p.until < p.since) err('principals.json', `${p.id}: bad since/until`);
  if (!['personal', 'replaced', 'handover'].includes(p.reason)) err('principals.json', `${p.id}: unknown reason ${p.reason}`);
  if (p.next && !['none', 'stays'].includes(p.next)) err('principals.json', `${p.id}: unknown next ${p.next}`);
  if (!p.sources?.length) err('principals.json', `${p.id}: no source`);
  for (const s of p.sources ?? []) checkSource('principals.json', p.id, s);
}
for (const id of dupes(principals.former.map((p) => p.id))) err('principals.json', `duplicate former id ${id}`);
for (const id of teamIds) if (!principals.principals.some((p) => p.team === id)) err('principals.json', `no principal for ${id}`);

// Everything else that refers to a driver id
for (const s of salaries.drivers) if (!driverIds.has(s.id)) err('salaries.json', `unknown driver ${s.id}`);
for (const id of Object.keys(careers).filter((k) => !k.startsWith('_')))
  if (!driverIds.has(id) && !pastIds.has(id)) err('careers.json', `unknown driver ${id}`);
for (const d of juniors.drivers) if (!teamIds.has(d.academy)) err('juniors.json', `${d.name}: unknown academy ${d.academy}`);
for (const n of dupes(juniors.f1Academy.map((d) => d.name))) err('juniors.json', `f1Academy: duplicate ${n}`);
for (const d of juniors.f1Academy) checkSource('juniors.json', d.name, d.source);
for (const g of juniors.graduated ?? []) if (g.id && !driverIds.has(g.id)) err('juniors.json', `graduated: unknown driver ${g.id}`);
for (const id of dupes(rumours.rumours.map((r) => r.id))) err('rumours.json', `duplicate id ${id}`);
for (const r of rumours.rumours) {
  if (!DAY.test(r.date) && !MONTH.test(r.date)) err('rumours.json', `${r.id}: bad date ${r.date}`);
  for (const s of r.sources ?? []) checkSource('rumours.json', r.id, s);
}
for (const p of past.drivers) for (const s of p.sources ?? []) checkSource('pastDrivers.json', p.id, s);

// Things that become due as time passes. Warnings, so they never stop an unrelated deploy.
for (const p of principals.principals)
  if (p.successor?.confirmed && now >= `${p.successor.season}-01-01`)
    warnings.push(`principals.json: ${p.successor.name} should have taken over from ${p.name} (${p.team}); check it, then update principals.json and teamInfo.json`);
if (f1.currentSeason < f1.nextSeason && now >= `${f1.nextSeason}-03-15`) warnings.push(`f1data.json: the ${f1.nextSeason} season has started; set currentSeason to ${f1.nextSeason} (README, "Season start")`);
if (f1.currentSeason === f1.nextSeason && now >= `${f1.nextSeason}-12-15`) warnings.push(`f1data.json: the ${f1.nextSeason} season is over; archive it and move nextSeason forward (README, "Season end")`);
if (!seasons[f1.nextSeason - 1]) err('seasons.json', `missing the ${f1.nextSeason - 1} season, which ${f1.nextSeason} is compared with`);

for (const w of warnings) console.warn(`WARNING ${w}`);
if (errors.length) {
  console.error(`Data check failed (${errors.length}):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log('Data check passed');
