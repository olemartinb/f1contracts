// /grid-builder: an interactive prediction of next-but-one season's grid. Pre-rendered with the drivers
// already signed for that season, then hydrated in the browser (src/main.tsx).
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { data, gridDrivers, leavingDrivers } from '../data';
import { juniors, rumours } from '../data/history';
import { t } from '../i18n';
import { tx } from '../i18n/extra';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { inkOn } from '../color';

const YEAR = data.nextSeason + 1;
const STORE = `f1c-builder-${YEAR}`;

interface Entry {
  key: string;
  name: string;
  group: 'signed' | 'other' | 'junior';
  color?: string;
}

const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

const signedFor = (d: (typeof gridDrivers)[number]) => d.status !== 'leaving' && (d.contractEnd >= YEAR || !!d.optionBeyond);

function buildPool(): Entry[] {
  const seen = new Set<string>();
  const out: Entry[] = [];
  const add = (e: Entry) => {
    if (seen.has(e.name)) return;
    seen.add(e.name);
    out.push(e);
  };
  const teamColor = (id: string) => data.teams.find((tm) => tm.id === id)?.color;
  for (const d of gridDrivers) add({ key: d.id, name: d.name, group: signedFor(d) ? 'signed' : 'other', color: teamColor(d.team) });
  for (const d of leavingDrivers) add({ key: d.id, name: d.name, group: 'other' });
  for (const j of juniors) add({ key: slug(j.name), name: j.name, group: 'junior' });
  for (const r of rumours) if (!r.driverId) add({ key: slug(r.driver), name: r.driver, group: 'junior' });
  return out;
}

const POOL = buildPool();
const BY_KEY = new Map(POOL.map((e) => [e.key, e]));

function initialSeats(): (string | null)[] {
  return data.teams.flatMap((tm) => {
    const ds = gridDrivers.filter((d) => d.team === tm.id && signedFor(d)).map((d) => d.id);
    return [ds[0] ?? null, ds[1] ?? null];
  });
}

function load(): (string | null)[] | undefined {
  try {
    const raw = localStorage.getItem(STORE);
    const seats: unknown = raw ? JSON.parse(raw) : undefined;
    // A driver who has left the lists since leaves an empty seat; the rest of the visitor's grid is kept.
    if (Array.isArray(seats) && seats.length === data.teams.length * 2) return seats.map((k) => (BY_KEY.has(k) ? k : null));
  } catch {
    /* storage unavailable */
  }
  return undefined;
}

export default function GridBuilderPage() {
  const tr = t();
  const b = tx().builder;
  const [seats, setSeats] = useState<(string | null)[]>(initialSeats);
  const [picked, setPicked] = useState<string | null>(null);
  /** An empty seat tapped first: the next driver picked goes there. */
  const [target, setTarget] = useState<number | null>(null);
  const pool = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = load();
    if (saved) setSeats(saved);
  }, []);

  const save = (next: (string | null)[]) => {
    setSeats(next);
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };

  const placeAt = (i: number) => {
    if (!picked) {
      if (seats[i]) {
        setPicked(seats[i]);
        setTarget(null);
      } else {
        setTarget(i);
        pool.current?.scrollIntoView({ block: 'start' });
      }
      return;
    }
    const next = seats.map((k) => (k === picked ? null : k));
    next[i] = picked;
    save(next);
    setPicked(null);
  };
  const pick = (key: string) => {
    if (target === null) {
      setPicked(picked === key ? null : key);
      return;
    }
    save(seats.map((k, i) => (i === target ? key : k)));
    document.getElementById(`seat-${target}`)?.focus({ preventScroll: true });
    document.getElementById(`seat-${target}`)?.scrollIntoView({ block: 'center' });
    setTarget(null);
  };
  const clearAt = (i: number) => save(seats.map((k, j) => (j === i ? null : k)));
  const reset = () => {
    setPicked(null);
    setTarget(null);
    save(initialSeats());
  };

  const seated = new Set(seats.filter(Boolean));
  const free = POOL.filter((e) => !seated.has(e.key));
  const groups: [string, Entry[]][] = [
    [b.signed(YEAR), free.filter((e) => e.group === 'signed')],
    [b.others, free.filter((e) => e.group === 'other')],
    [b.juniors, free.filter((e) => e.group === 'junior')],
  ];
  const pickedName = picked ? BY_KEY.get(picked)?.name : undefined;

  return (
    <Page crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: b.h1b(YEAR), href: '/grid-builder' }]}>
      <Eyebrow>{b.eyebrow}</Eyebrow>
      <PageTitle main={b.h1} outline={b.h1b(YEAR)} />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{b.lede(YEAR)}</p>
      <noscript>
        <p className="mt-4 border-l-4 border-flag pl-3 text-sm">{b.noscript}</p>
      </noscript>

      <div className="sticky top-14 z-10 -mx-4 mt-8 border-b border-line bg-tar/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-h-[1.5rem] text-sm font-semibold text-flag" aria-live="polite">
            {pickedName ? b.pick(pickedName) : target !== null ? b.choose(data.teams[Math.floor(target / 2)].name) : ''}
          </p>
          <button type="button" onClick={reset} className="border-2 border-line px-3 py-2.5 text-sm font-semibold hover:border-paint">
            {b.reset}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {data.teams.map((tm, ti) => (
          <div key={tm.id} className="border-2 border-line bg-tar2">
            <p className="border-l-4 px-3 py-2 font-cond text-lg font-black uppercase italic" style={{ borderLeftColor: tm.color }}>
              {tm.name}
            </p>
            <div className="grid grid-cols-2 gap-2 px-3 pb-3">
              {[0, 1].map((slot) => {
                const i = ti * 2 + slot;
                const k = seats[i];
                const e = k ? BY_KEY.get(k) : undefined;
                return (
                  <div key={slot} className="relative">
                    <button
                      type="button"
                      id={`seat-${i}`}
                      onClick={() => placeAt(i)}
                      aria-label={e ? `${tm.name}: ${e.name}` : `${tm.name}: ${b.empty}`}
                      className={`flex min-h-[3rem] w-full items-center px-2 py-1.5 text-left text-sm font-semibold ${
                        e ? '' : 'border-2 border-dashed border-line text-muted'
                      } ${picked && picked === k ? 'outline outline-2 outline-flag' : ''} ${(picked && !e) || target === i ? 'border-flag text-flag' : ''}`}
                      style={e ? { background: tm.color, color: inkOn(tm.color) } : undefined}
                    >
                      <span className={`leading-tight ${e ? 'pr-8' : ''}`}>{e ? e.name : b.empty}</span>
                    </button>
                    {e && (
                      <button
                        type="button"
                        onClick={() => clearAt(i)}
                        aria-label={`${tm.name}: ${e.name} ✕`}
                        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center"
                        style={{ color: inkOn(tm.color) }}
                      >
                        <X className="h-4 w-4" aria-hidden />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div ref={pool} className="scroll-mt-32">
        <H2>{b.pool}</H2>
      </div>
      {groups.map(([title, list]) =>
        list.length ? (
          <div key={title} className="mb-6">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-paint">{title}</h3>
            <ul className="flex flex-wrap gap-2">
              {list.map((e) => (
                <li key={e.key}>
                  <button
                    type="button"
                    onClick={() => pick(e.key)}
                    aria-pressed={picked === e.key}
                    className={`border-2 px-3 py-2.5 text-sm font-semibold ${
                      picked === e.key ? 'border-flag bg-flag text-tar' : 'border-line hover:border-paint'
                    }`}
                    style={e.color && picked !== e.key ? { borderLeftColor: e.color, borderLeftWidth: 6 } : undefined}
                  >
                    {e.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null,
      )}
    </Page>
  );
}
