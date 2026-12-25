// The data check must stop bad edits. Each case changes one thing in a copy of src/data.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = fileURLToPath(new URL('..', import.meta.url));
function validate(file, edit, today) {
  const dir = mkdtempSync(path.join(tmpdir(), 'f1c-data-'));
  try {
    cpSync(path.join(root, 'src/data'), dir, { recursive: true });
    if (file) {
      const data = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
      edit(data);
      writeFileSync(path.join(dir, file), JSON.stringify(data));
    }
    const env = { ...process.env, ...(today ? { TODAY: today } : {}) };
    const r = spawnSync(process.execPath, [path.join(root, 'scripts/validate-data.mjs'), dir], { encoding: 'utf8', env });
    return { ok: r.status === 0, out: r.stdout + r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('the real data passes', () => {
  const r = validate();
  assert.ok(r.ok, r.out);
});

const racing = (d) => d.drivers.filter((x) => x.status !== 'leaving');
const bad = [
  ['a day that does not exist', 'f1data.json', (d) => (d.drivers[0].updated = '2026-02-30'), /"updated" must be/],
  ['a month that does not exist', 'changes.json', (d) => (d.entries[0].date = '2026-13'), /date must be/],
  ['an expired contract', 'f1data.json', (d) => (racing(d)[0].contractEnd = d.nextSeason - 1), /is before the/],
  ['an option inside the contract', 'f1data.json', (d) => (d.drivers[0].optionYear = d.drivers[0].contractEnd), /optionYear must be after/],
  ['an unknown status', 'f1data.json', (d) => (d.drivers[0].status = 'gone'), /unknown status/],
  ['an unknown basis', 'f1data.json', (d) => (d.drivers[0].basis = 'rumour'), /unknown basis/],
  ['a shared car number', 'f1data.json', (d) => (racing(d)[0].number = racing(d)[1].number), /two drivers have number/],
  ['three drivers in one team', 'f1data.json', (d) => (racing(d).at(-1).team = racing(d)[0].team), /has 3 drivers/],
  ['two changes with the same key', 'changes.json', (d) => d.entries.unshift({ ...d.entries[0], text: 'Other news.' }), /two changes for/],
];
for (const [name, file, edit, message] of bad) {
  test(`stops ${name}`, () => {
    const r = validate(file, edit);
    assert.equal(r.ok, false);
    assert.match(r.out, message);
  });
}

test('reminds about a confirmed successor once the season starts, without stopping the build', () => {
  const edit = (d) => (d.principals[0].successor = { name: 'New Boss', season: 2040, confirmed: true });
  assert.doesNotMatch(validate('principals.json', edit, '2039-12-31').out, /New Boss/);
  const after = validate('principals.json', edit, '2040-01-01');
  assert.match(after.out, /New Boss should have taken over/);
  assert.ok(after.ok, after.out);
});
