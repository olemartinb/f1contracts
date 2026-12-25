// Site search, loaded on every page as a small separate script (not part of the React app). The search links
// ([data-search]) work without it: they go to the list of drivers. The index is fetched the first
// time the search opens.
import { search, type Entry, type SearchIndex } from './rank';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const e = document.createElement(tag);
  e.className = className;
  e.textContent = text;
  return e;
};

/** Rows shown at most; the status line still gives the full count. */
const LIMIT = 50;

let index: Promise<SearchIndex> | undefined;
let indexUrl = '';
const load = () =>
  (index ??= fetch(indexUrl)
    .then((r) => (r.ok ? (r.json() as Promise<SearchIndex>) : Promise.reject(new Error(`HTTP ${r.status}`))))
    .catch((err) => {
      index = undefined; // try again next time
      throw err;
    }));

function row(e: Entry) {
  const li = el('li');
  const a = el('a', 'flex min-h-[56px] items-center gap-3 px-4 py-2 hover:bg-tar2 focus-visible:bg-tar2 focus-visible:-outline-offset-2');
  a.href = e.u;
  const bar = el('span', 'h-9 w-1.5 shrink-0');
  bar.style.background = e.c ?? '#474A50';
  const text = el('span', 'min-w-0 flex-1');
  text.append(el('span', 'block font-semibold leading-tight', e.n));
  if (e.d) text.append(el('span', 'block text-sm text-muted', e.d));
  a.append(bar, text);
  if (e.y !== undefined) {
    const end = el('span', 'shrink-0 text-right');
    end.append(el('span', 'block font-cond text-2xl font-black italic leading-none tabular-nums', e.y), el('span', 'block text-xs text-muted', e.b));
    a.append(' ', end);
  }
  li.append(a);
  return li;
}

function build(label: string, closeLabel: string, fallback: string) {
  const dialog = el('dialog', 'search-dialog');
  dialog.setAttribute('aria-label', label);
  const form = el('form', 'flex shrink-0 items-center gap-2 border-b-2 border-line p-2');
  form.setAttribute('role', 'search');
  const input = el('input', 'h-12 min-w-0 flex-1 border-2 border-edge bg-tar px-3 text-base text-paint placeholder:text-muted focus:border-flag focus:outline-none');
  input.type = 'search';
  input.placeholder = label;
  input.setAttribute('aria-label', label);
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.enterKeyHint = 'go';
  const close = el('button', 'h-12 shrink-0 px-3 text-sm font-semibold hover:text-flag', closeLabel);
  close.type = 'button';
  form.append(input, close);
  const status = el('p', 'shrink-0 px-4 pb-1 pt-3 text-sm text-muted');
  status.setAttribute('role', 'status');
  const list = el('ul', 'min-h-0 flex-1 divide-y divide-line overflow-y-auto overscroll-contain');
  dialog.append(form, status, list);
  document.body.append(dialog);

  const links = () => [...list.querySelectorAll('a')];
  const render = async () => {
    try {
      const { ui, items } = await load();
      const typed = input.value.trim();
      // Before anything is typed, offer the drivers on the grid.
      const found = typed ? search(items, typed) : items.filter((e) => e.s);
      status.textContent = !typed ? ui.hint : !found.length ? ui.none : found.length === 1 ? ui.one : ui.count.replace('{n}', String(found.length));
      list.replaceChildren(...found.slice(0, LIMIT).map((e) => row(e)));
      list.scrollTop = 0;
    } catch {
      // Offline or blocked: the list of drivers still works.
      status.replaceChildren();
      const a = el('a', 'underline underline-offset-2', label);
      a.href = fallback;
      status.append(a);
    }
  };

  input.addEventListener('input', render);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await render(); // Enter can come before the index has loaded
    if (input.value.trim()) links()[0]?.click();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close(); // outside the panel
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const all = [input, ...links()];
    const at = all.indexOf(document.activeElement as HTMLInputElement);
    all[Math.min(all.length - 1, Math.max(0, at + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
  });
  return () => {
    if (dialog.open) return;
    dialog.showModal();
    input.select();
    input.focus();
    void render();
  };
}

let open: (() => void) | undefined;
const show = (trigger: HTMLElement) => {
  indexUrl = trigger.dataset.index!;
  (open ??= build(trigger.dataset.search!, trigger.dataset.close!, trigger.getAttribute('href')!))();
};

if (typeof HTMLDialogElement !== 'undefined') {
  document.addEventListener('click', (e) => {
    const trigger = (e.target as Element).closest<HTMLElement>('[data-search]');
    if (!trigger || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    show(trigger);
  });
  // "/" opens the search, as on many sites, unless the visitor is typing.
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('input, select, textarea')) return;
    const trigger = document.querySelector<HTMLElement>('[data-search]');
    if (!trigger) return;
    e.preventDefault();
    show(trigger);
  });
}
