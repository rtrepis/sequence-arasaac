import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { trackEvent, type EditLayoutName } from "./analytics";
import { SEQUENCE_LINK_PARAMS } from "@shared/constants/sequenceLinkParams";

/**
 * La consulta de l'adreça sense els paràmetres de l'enllaç de passos: porten
 * text escrit per una persona, que no pot anar a l'analítica
 */
const trackedSearch = (search: string): string => {
  const params = new URLSearchParams(search);
  SEQUENCE_LINK_PARAMS.forEach((name) => params.delete(name));
  const query = params.toString();
  return query === "" ? "" : `?${query}`;
};

// Quant ha de durar una adreça per comptar-la com a pàgina vista. Una
// redirecció (`/create-sequence` → `/ca/create-sequence`) canvia l'adreça
// abans, i la de pas no es compta
const SETTLE_MS = 300;

/**
 * Una vista de pàgina a cada canvi de ruta, també la primera, quan l'adreça ja
 * no canvia. Porta quina pantalla d'edició es veu (`editLayout`): la tria la
 * `App`, perquè `shared/` no pot dependre de `features/`.
 *
 * És l'única que les envia: `index.html` configura GA amb
 * `send_page_view: false`, perquè abans la càrrega en comptava una i aquest hook
 * una altra per a la mateixa pàgina. Al panell de GA4, la mesura millorada ha de
 * tenir apagat «Canvis de pàgina basats en l'historial del navegador», o en
 * comptaria una tercera (vegeu `docs/estandards/analitica.md`).
 */
export const usePageTracking = (editLayout: EditLayoutName): void => {
  const location = useLocation();
  // La pantalla d'edició va amb cada vista de pàgina, però canviar-la no és
  // canviar de pàgina: es llegeix en enviar-la, sense ser una dependència
  const editLayoutRef = useRef(editLayout);
  editLayoutRef.current = editLayout;

  useEffect(() => {
    const path = location.pathname + trackedSearch(location.search);
    const timer = window.setTimeout(() => {
      trackEvent("page_view", {
        page_path: path,
        page_location: window.location.origin + path,
        page_title: document.title,
        edit_layout: editLayoutRef.current,
      });
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search]);
};
