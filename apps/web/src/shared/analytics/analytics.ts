// L'analítica d'ús (Google Analytics 4 i PostHog): l'única llista dels
// esdeveniments que l'app envia i l'única funció que els envia.
//
// Cada esdeveniment diu quin ús es fa d'una funcionalitat, no qui la fa servir:
// mai no hi va text que hagi escrit l'usuari (paraules cercades, vocabulari,
// títols, noms de seqüència), ni cap identificador seu. Només categories i
// números. Els paràmetres s'han de registrar com a dimensions personalitzades al
// panell de GA4 per poder-los veure als informes (vegeu
// `docs/estandards/analitica.md`).
//
// Els noms van en `snake_case`, com els recomanats per GA4, i els valors «sí o
// no» com a text (`"yes"`/`"no"`): GA4 desa els booleans com a text igualment.

import { captureInPostHog } from "./posthog";

type YesNo = "yes" | "no";

/** La pantalla d'edició: la nova o la d'abans (`useEditLayout`) */
export type EditLayoutName = "new" | "classic";

/** Els esdeveniments, amb els paràmetres de cadascun. */
export interface AnalyticsEvents {
  /**
   * Una vista de pàgina: l'envia `usePageTracking` a cada canvi de ruta.
   * `edit_layout`: la pantalla que es veu, la nova o la d'abans (B42); al mòbil,
   * sempre la nova. Les pàgines d'ajuda, estàtiques, l'envien sense
   * (`staticPageTracking.ts`): no hi ha cap pantalla d'edició.
   */
  page_view: {
    page_path: string;
    page_location: string;
    page_title: string;
    edit_layout?: EditLayoutName;
  };

  // --- Pictogrames ---
  /** La cerca màgica: una frase que es converteix en pictogrames */
  magic_search: { search_mode: "words" | "ai"; word_count: number };
  /**
   * Una paraula cercada a ARASAAC. `origin`: des de la cerca màgica, des
   * d'una targeta o un pas d'un enllaç de passos (`?steps=`); `result`: d'on
   * surt el pictograma.
   */
  pictogram_search: {
    origin: "magic" | "card" | "link";
    result: "arasaac" | "vocabulary" | "not_found";
  };
  /** S'ha posat una imatge pròpia (a una targeta o al vocabulari personal) */
  image_upload: Record<string, never>;
  /** S'ha obert i tancat l'editor d'un pictograma */
  pictogram_edit: Record<string, never>;
  /**
   * El text d'un pictograma ha canviat: dins de l'editor o escrivint-lo
   * directament a la targeta. Només que ha canviat, mai el text.
   */
  pictogram_text_edit: { via: "editor" | "card" };
  /** S'ha desat una paraula al vocabulari personal */
  vocabulary_word_save: { custom_image: YesNo };

  // --- Seqüències, pàgines i estils ---
  /** Una seqüència nova o duplicada; `sequence_count`, quantes en té ara el document */
  /** `link`: la seqüència d'un enllaç de passos (`?steps=`) */
  sequence_add: {
    method: "new" | "duplicate" | "link";
    sequence_count: number;
  };
  /** Una plantilla aplicada a una pàgina (`template`, l'identificador de la plantilla) */
  template_apply: { template: string };
  /** Un bloc de text afegit a una pàgina */
  text_block_add: Record<string, never>;
  /**
   * Un estil triat a la Galeria d'estils. `style`: `base`, `mine` (el meu
   * estil), `file` (d'un fitxer) o `app_<clau>` (un dels de l'app).
   */
  style_choose: { target: "sequence" | "block"; style: string };

  // --- El meu estil i les preferències de pàgina (Configuració) ---
  /**
   * Un ajust del meu estil canviat al panell «El meu estil», en tancar la
   * configuració: un esdeveniment per ajust (`font`, `border_in`, `skin`…).
   */
  my_style_edit: { setting: string };
  /** El meu estil substituït sencer: per un de la Galeria o per un fitxer d'estil */
  my_style_set: { source: "gallery" | "file" };
  /**
   * Una preferència de pàgina dels documents nous canviada (panell de la vista
   * de Configuració), en tancar-la: un per ajust (`pageSize`, `disposition`…).
   * Mai el valor: l'autor és text de l'usuari.
   */
  page_preference_edit: { setting: string };

  // --- La pàgina del document (columna de la vista) ---
  /** El paper, l'orientació o la direcció del document, amb el valor triat */
  page_setup_change: {
    setting: "paper" | "orientation" | "direction";
    value: string;
  };
  /** La disposició d'una pàgina: simple, columnes, files o lliure */
  page_disposition_change: {
    disposition: "auto" | "columns" | "rows" | "free";
  };
  /** La direcció o l'espai entre seqüències d'una pàgina concreta */
  page_setting_change: { setting: "direction" | "gap" };

  // --- Els blocs (columna de la vista, nivell «Bloc», i el full) ---
  /**
   * La mida, l'espai o l'alineació dels pictogrames, en deixar anar el control.
   * `scope`: d'una seqüència (pàgina automàtica), d'un bloc, o de tots els
   * blocs de la pàgina («Igual a tots els blocs»).
   */
  pictogram_view_change: {
    setting: "size" | "space" | "alignment_h" | "alignment_v";
    scope: "sequence" | "block" | "page";
  };
  /** Un ajust d'un bloc de text. `text`: s'hi ha escrit (mai què) */
  text_block_change: {
    setting: "text" | "font_size" | "bold" | "alignment_h" | "alignment_v";
  };
  /** Una acció sobre un bloc del full o de la columna */
  block_action: {
    action:
      | "move"
      | "resize"
      | "columns"
      | "make_common"
      | "remove_common"
      | "copy_to_page"
      | "remove"
      | "reset_pictograms"
      | "add_to_page"
      | "uniform_on"
      | "uniform_off";
    /** `unknown`: un bloc d'un fitxer més nou, que aquesta versió no entén */
    block_kind: "sequence" | "text" | "unknown";
  };

  // --- Fitxers ---
  file_save: { kind: "document" | "style" };
  /** `intent`, què s'ha volgut obrir; `result`, què s'hi ha trobat */
  file_open: {
    intent: "document" | "style";
    result: "document" | "style" | "invalid";
  };

  // --- Vista: el resultat de la feina ---
  print: { paper: string; orientation: string };
  pdf_download: { paper: string; orientation: string; page_count: number };
  fullscreen_enter: Record<string, never>;

  // --- Visita guiada ---
  tour_start: { tour: "edit" | "view"; trigger: "auto" | "menu" };
  tour_close: { tour: "edit" | "view"; finished: YesNo };
}

export type AnalyticsEventName = keyof AnalyticsEvents;

// Els esdeveniments sense paràmetres es criden només amb el nom
type ParamsArg<N extends AnalyticsEventName> =
  AnalyticsEvents[N] extends Record<string, never> ? [] : [AnalyticsEvents[N]];

type GtagParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (
      command: "config" | "event" | "js" | "set",
      target: string | Date,
      params?: GtagParams,
    ) => void;
  }
}

// Els paràmetres de la vista de pàgina que a PostHog van amb el seu nom propi
const PAGE_KEYS = new Set(["page_path", "page_location", "page_title"]);

/**
 * La vista de pàgina per a PostHog: l'adreça del router com a `$current_url` i
 * `$pathname`, i els altres paràmetres (`edit_layout`) tal com són
 */
const pageViewForPostHog = (
  params: unknown,
): Record<string, unknown> | undefined => {
  if (typeof params !== "object" || params === null) return undefined;
  const rest = Object.fromEntries(
    Object.entries(params).filter(([key]) => !PAGE_KEYS.has(key)),
  );
  if (!("page_location" in params) || typeof params.page_location !== "string")
    return rest;
  return {
    ...rest,
    $current_url: params.page_location,
    $pathname: new URL(params.page_location).pathname,
  };
};

/** Converteix un sí o no en el valor que s'envia */
export const yesNo = (value: boolean): YesNo => (value ? "yes" : "no");

/**
 * Envia un esdeveniment a GA4 i a PostHog. Si un dels dos no s'ha carregat
 * (sense identificador, en local, bloquejat pel navegador, als tests), aquell
 * no rep res: l'analítica no pot trencar ni omplir la consola de cap acció de
 * l'usuari.
 *
 * A PostHog, la vista de pàgina va amb el seu nom propi (`$pageview`) i amb
 * l'adreça que diu el router (`$current_url`), no la que PostHog llegiria del
 * navegador quan l'envia; els altres paràmetres (`edit_layout`) hi van igual.
 */
export const trackEvent = <N extends AnalyticsEventName>(
  name: N,
  ...params: ParamsArg<N>
): void => {
  if (typeof window === "undefined") return;
  if (name === "page_view")
    captureInPostHog("$pageview", pageViewForPostHog(params[0]));
  else captureInPostHog(name, params[0]);
  if (typeof window.gtag === "function") window.gtag("event", name, params[0]);
};
