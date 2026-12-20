// La vista de pàgina de les pàgines estàtiques que no carreguen l'app (l'ajuda).
// Les fa `scripts/seo/prerender.ts`, que hi posa aquest fitxer (una entrada més
// del build, vegeu `vite.config.ts`) i el fragment de GA d'`index.html`. Les
// mateixes condicions que a l'app: només a la web publicada (vegeu
// `docs/estandards/analitica.md`).
import { trackEvent } from "@shared/analytics/analytics";
import { initPostHog } from "@shared/analytics/posthog";

initPostHog();
// Sense la consulta de l'adreça: en aquestes pàgines no en porta cap de nostra
trackEvent("page_view", {
  page_path: window.location.pathname,
  page_location: window.location.origin + window.location.pathname,
  page_title: document.title,
});
