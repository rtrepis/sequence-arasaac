// L'adreça pública de l'app: la de les etiquetes `canonical`, del sitemap i
// dels fitxers per a models d'IA. La fan servir l'app i el generador de
// pàgines estàtiques (`scripts/seo/`), i per això no depèn de cap variable
// d'entorn de Vite. `sequenciaac.vercel.app` serveix el mateix, i el
// `canonical` diu a Google quina de les dues adreces és la bona.
export const SITE_URL = "https://sequenciaac.arasaac.org";

export const SITE_NAME = "SequenciAAC";

/**
 * L'adreça de la pàgina d'ajuda, estàtica (la fa `scripts/seo/prerender.ts`).
 * Amb la barra final: és una carpeta amb un `index.html`, i així la serveix
 * qualsevol servidor sense configurar-hi res
 */
export const helpPath = (locale: string): string => `/${locale}/help/`;
