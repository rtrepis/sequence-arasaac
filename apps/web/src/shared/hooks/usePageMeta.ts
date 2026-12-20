import { useEffect } from "react";
import { SITE_URL } from "@/configs/siteConfig";

export interface PageMeta {
  /** El títol de la pestanya, sencer */
  title: string;
  /** La descripció per als cercadors; si no n'hi ha, es deixa la que hi ha */
  description?: string;
  /**
   * Si la pàgina s'ha d'indexar. L'edició i la vista no: depenen del que hi ha
   * al navegador de cadascú i no hi ha res a trobar-hi
   */
  indexable: boolean;
  /** El camí de l'adreça bona (`/ca/news`), per a l'etiqueta `canonical` */
  path?: string;
}

const setMeta = (selector: string, attribute: string, value: string | null) => {
  const existing = document.head.querySelector<HTMLMetaElement>(selector);
  if (value === null) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.content = value;
    return;
  }
  const meta = document.createElement("meta");
  meta.setAttribute(attribute, selector.match(/"(.+)"/)?.[1] ?? "");
  meta.content = value;
  document.head.appendChild(meta);
};

/**
 * Posa el títol, la descripció, l'etiqueta `robots` i el `canonical` de la
 * pàgina. Les pàgines públiques ja arriben amb tot això de l'HTML estàtic
 * (`scripts/seo/prerender.ts`); això les manté al dia quan es navega per dins
 * de l'app, d'una pàgina a una altra, sense tornar a carregar.
 */
export const applyPageMeta = ({
  title,
  description,
  indexable,
  path,
}: PageMeta): void => {
  document.title = title;
  if (description !== undefined) {
    setMeta('meta[name="description"]', "name", description);
    setMeta('meta[property="og:description"]', "property", description);
  }
  setMeta('meta[property="og:title"]', "property", title);
  setMeta('meta[name="robots"]', "name", indexable ? null : "noindex, follow");

  const canonical = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!indexable || path === undefined) {
    canonical?.remove();
    return;
  }
  const href = `${SITE_URL}${path}`;
  if (canonical) {
    canonical.href = href;
    return;
  }
  const link = document.createElement("link");
  link.rel = "canonical";
  link.href = href;
  document.head.appendChild(link);
};

/** `applyPageMeta` cada cop que canvia alguna de les dades */
const usePageMeta = ({ title, description, indexable, path }: PageMeta) => {
  useEffect(() => {
    applyPageMeta({ title, description, indexable, path });
  }, [title, description, indexable, path]);
};

export default usePageMeta;
