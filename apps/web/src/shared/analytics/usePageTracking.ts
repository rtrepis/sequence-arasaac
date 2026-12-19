import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackEvent } from "./analytics";

// Quant ha de durar una adreça per comptar-la com a pàgina vista. Una
// redirecció (`/create-sequence` → `/ca/create-sequence`) canvia l'adreça
// abans, i la de pas no es compta
const SETTLE_MS = 300;

/**
 * Una vista de pàgina a cada canvi de ruta, també la primera, quan l'adreça ja
 * no canvia.
 *
 * És l'única que les envia: `index.html` configura GA amb
 * `send_page_view: false`, perquè abans la càrrega en comptava una i aquest hook
 * una altra per a la mateixa pàgina. Al panell de GA4, la mesura millorada ha de
 * tenir apagat «Canvis de pàgina basats en l'historial del navegador», o en
 * comptaria una tercera (vegeu `docs/estandards/analitica.md`).
 */
export const usePageTracking = (): void => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname + location.search;
    const timer = window.setTimeout(() => {
      trackEvent("page_view", {
        page_path: path,
        page_location: window.location.origin + path,
        page_title: document.title,
      });
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search]);
};
