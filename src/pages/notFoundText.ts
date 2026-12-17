import { lang, type Lang } from '../i18n';

// Shown by the Worker for unknown paths (dist/404.html and dist/<lang>/404.html). Not in the sitemap.
export const NOT_FOUND_TEXT: Record<Lang, { title: string; body: string; home: string }> = {
  en: { title: 'Page not found', body: "This page doesn't exist or has moved.", home: 'Go to the home page' },
  es: { title: 'Página no encontrada', body: 'Esta página no existe o se ha movido.', home: 'Ir a la página de inicio' },
  pt: { title: 'Página não encontrada', body: 'Esta página não existe ou foi movida.', home: 'Ir para a página inicial' },
  de: { title: 'Seite nicht gefunden', body: 'Diese Seite gibt es nicht oder sie wurde verschoben.', home: 'Zur Startseite' },
  nl: { title: 'Pagina niet gevonden', body: 'Deze pagina bestaat niet of is verplaatst.', home: 'Naar de homepage' },
  it: { title: 'Pagina non trovata', body: 'Questa pagina non esiste o è stata spostata.', home: 'Vai alla home page' },
  fr: { title: 'Page introuvable', body: "Cette page n'existe pas ou a été déplacée.", home: "Aller à l'accueil" },
};

export const notFoundTitle = () => NOT_FOUND_TEXT[lang()].title;

