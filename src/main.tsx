import { StrictMode, type ComponentType } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { isLang, setLang, setPath } from './i18n';
import './index.css';

// Interactive pages exist in several languages; the pre-rendered HTML says which language and which
// app this is (data-lang, data-app). The grid builder is loaded only on its own page.
const docLang = document.documentElement.dataset.lang;
setLang(isLang(docLang) ? docLang : 'en');
const isBuilder = document.documentElement.dataset.app === 'builder';
setPath(isBuilder ? '/grid-builder' : '/');

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');
const root = rootElement;

async function start() {
  const Page: ComponentType = isBuilder ? (await import('./pages/GridBuilder')).default : App;
  const app = (
    <StrictMode>
      <Page />
    </StrictMode>
  );
  // Production HTML is pre-rendered at build time (see scripts/prerender.mjs), so hydrate it.
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
void start();
