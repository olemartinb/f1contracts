import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Grid } from './components/Grid';
import { isLang, setLang, setPath } from './i18n';
import { loadLang } from './i18n/packs/load';
import './index.css';

// Two pages need JavaScript: the contract grid on the home page (the rest of that page is static HTML) and the grid
// builder, which is loaded only on its own page. The pre-rendered HTML says which language and which app this is
// (data-lang, data-app). The bundle carries only the data these components use (slimData in vite.config.ts).
const docLang = document.documentElement.dataset.lang;
const pageLang = isLang(docLang) ? docLang : 'en';
setLang(pageLang);
const isBuilder = document.documentElement.dataset.app === 'builder';
setPath(isBuilder ? '/grid-builder' : '/');

const root = document.getElementById('root')!;

async function startBuilder() {
  const [{ default: GridBuilder }, { loadExtra }] = await Promise.all([
    import('./pages/GridBuilder'),
    import('./i18n/packs/loadExtra'),
    loadLang(pageLang),
  ]);
  await loadExtra(pageLang);
  hydrateRoot(
    root,
    <StrictMode>
      <GridBuilder />
    </StrictMode>,
  );
}

async function startHome() {
  // The language must be in place before hydrating.
  await loadLang(pageLang);
  const grid = document.getElementById('contract-grid');
  if (grid) {
    hydrateRoot(
      grid,
      <StrictMode>
        <Grid />
      </StrictMode>,
    );
  } else if (import.meta.env.DEV) {
    // `npm run dev` has no pre-rendered HTML: render the whole home page.
    const { default: App } = await import('./App');
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  }
}

// Ad units are static HTML (src/components/AdSlot.tsx); each one needs a push to be filled.
for (const unit of document.querySelectorAll('ins.adsbygoogle')) {
  if (!unit.hasAttribute('data-adsbygoogle-status')) (window.adsbygoogle = window.adsbygoogle || []).push({});
}

void (isBuilder ? startBuilder() : startHome());
