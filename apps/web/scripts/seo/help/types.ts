// La forma del contingut de la pàgina d'ajuda (`/<idioma>/help`). Un fitxer per
// idioma, amb la mateixa estructura: el generador en fa l'HTML estàtic, el
// JSON-LD i el Markdown de `llms-full.txt`.
//
// El text admet un Markdown mínim i res més: `**negreta**`, `` `codi` `` i
// `[enllaç](/adreça)`. Així el mateix text serveix per a l'HTML i per al
// Markdown sense cap biblioteca.

/** Una captura de l'app: les de les notícies, en l'idioma de la pàgina */
export interface HelpImage {
  /** Ruta amb `{locale}`, com a `newsItems.ts` */
  src: string;
  /** La clau del text alternatiu al catàleg de l'app: el mateix de la notícia */
  altId: string;
}

export interface HelpStep {
  title: string;
  paragraphs: string[];
  list?: string[];
  image?: HelpImage;
}

export interface HelpSection {
  /** L'ancora de l'apartat (`#imprimir`): igual en tots els idiomes */
  id: string;
  title: string;
  paragraphs?: string[];
  steps: HelpStep[];
}

export interface HelpQuestion {
  question: string;
  answer: string[];
}

export interface HelpContent {
  /** El `<title>` i el `<h1>` */
  title: string;
  /** La meta description: entre 140 i 160 caràcters */
  description: string;
  intro: string[];
  /** Els passos curts (3–5): la portada estàtica, el JSON-LD `HowTo` i `llms.txt` */
  quickStart: { title: string; steps: string[] };
  sections: HelpSection[];
  faq: { title: string; questions: HelpQuestion[] };
  /** Els textos de la pàgina que no són contingut */
  ui: {
    skipLink: string;
    openApp: string;
    news: string;
    help: string;
    languages: string;
    contents: string;
    attribution: string;
    /** Introducció dels enllaços a l'ajuda dels altres idiomes */
    otherLanguages: string;
  };
}

/** L'última revisió del contingut de l'ajuda: va al sitemap (`lastmod`) */
export const HELP_UPDATED = "2026-12-20";

/** Un enllaç d'exemple «frase → seqüència», relatiu a l'arrel del lloc */
export const sequenceLinkExample = (
  locale: string,
  steps: string[],
  title?: string,
): string => {
  const params = new URLSearchParams();
  params.set("steps", steps.join("|"));
  if (title !== undefined) params.set("title", title);
  // Els espais com a `%20` i la barra sense codificar: més llegible
  return `/${locale}/create-sequence?${params
    .toString()
    .replace(/\+/g, "%20")
    .replace(/%7C/g, "|")}`;
};

/** L'enllaç d'exemple en Markdown, amb el text que es veu llegible (sense `%20`) */
export const sequenceLinkMarkdown = (
  locale: string,
  steps: string[],
  title?: string,
): string => {
  const url = sequenceLinkExample(locale, steps, title);
  return `[${decodeURIComponent(url)}](${url})`;
};
