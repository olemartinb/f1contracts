// Matching and ranking for the site search. No DOM here.
import { fold } from '../fold';

/** One search result, as stored in /search-index.json. */
export interface Entry {
  /** Page path. */
  u: string;
  /** Name shown. */
  n: string;
  /** Line under the name, e.g. "Ferrari". */
  d: string;
  /** Extra words that should match (race number, team nicknames). */
  a?: string;
  /** Contract end year as shown ("2030+" with an option), absent for teams, pages and people who have left. */
  y?: string;
  /** Label under the year, e.g. "Reported". */
  b?: string;
  /** Team colour. */
  c?: string;
  /** Teams come first when they match equally well. */
  k?: 1;
  /** Offered before anything is typed. */
  s?: 1;
}

export interface SearchIndex {
  ui: { hint: string; none: string; count: string; one: string };
  items: Entry[];
}

/** True when `a` can be turned into the start of `b` with at most `max` typos. */
function nearPrefix(a: string, b: string, max: number) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return Math.min(...row) <= max;
}

/** Best matches first, equally good ones in index order. Every word typed must match the start of a word in the name, team or nickname. */
export function search(items: Entry[], query: string): Entry[] {
  const q = fold(query);
  if (!q) return [];
  const words = q.split(' ');
  const scan = (matches: (typed: string, word: string) => boolean) => {
    const hits: { e: Entry; score: number }[] = [];
    for (const e of items) {
      const name = fold(e.n);
      const nameWords = name.split(' ');
      const rest = fold(`${e.d} ${e.a ?? ''}`).split(' ');
      let score = name === q ? -2 : name.startsWith(q) ? -1 : 0;
      const ok = words.every((w) => {
        if (nameWords.some((n) => matches(w, n))) return true;
        score += e.k ? 0 : 2;
        return rest.some((r) => matches(w, r));
      });
      if (ok) hits.push({ e, score: score * 2 - (e.k ?? 0) });
    }
    return hits.sort((x, y) => x.score - y.score).map((h) => h.e);
  };
  const exact = scan((typed, word) => word.startsWith(typed));
  if (exact.length) return exact;
  // Nothing found: allow a typo or two in longer words ("verstapen", "leclrec").
  return scan((typed, word) => (typed.length < 4 ? word.startsWith(typed) : nearPrefix(typed, word, typed.length < 7 ? 1 : 2)));
}
