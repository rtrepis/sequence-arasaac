import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackEvent } from "./analytics";

/**
 * Una vista de pàgina a cada canvi de ruta, també la primera.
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
    trackEvent("page_view", {
      page_path: location.pathname + location.search,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);
};
