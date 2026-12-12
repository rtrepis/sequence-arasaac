// Dades de les novetats per mostrar al carousel de la pàgina principal

export type NewsCategory = "nova" | "millora" | "correccio";

export interface NewsImage {
  /**
   * Ruta de la imatge. Si porta `{locale}`, és una captura per idioma: cada
   * versió de la notícia ensenya l'app en el seu idioma (vegeu
   * `localizedNewsSrc`)
   */
  src: string;
  altId: string;
}

export interface NewsStep {
  image: NewsImage;
  /** Imatges de més del mateix pas, sota la primera */
  moreImages?: NewsImage[];
  /** Títol del pas, quan la notícia es llegeix per apartats */
  titleId?: string;
  descriptionId: string;
  video?: string;
}

/** Una pregunta freqüent i la seva resposta */
export interface NewsQuestion {
  questionId: string;
  answerId: string;
}

export interface NewsItem {
  slug: string;
  titleId: string;
  summaryId: string;
  contentId: string;
  coverImage: string;
  images: NewsImage[];
  steps?: NewsStep[];
  date: string;
  category: NewsCategory;
  /** Preguntes freqüents, al final de la notícia, amb el seu títol */
  faq?: { titleId: string; questions: NewsQuestion[] };
  /** Paràgraf de tancament, després de tot */
  closingId?: string;
  /**
   * La notícia explica un camí que ja no existeix: surt del carrusel i es
   * queda a Novetats amb l'etiqueta «Superada» i un avís (`docs/plans/PLA-noticies.md`, §5)
   */
  superseded?: NewsSuperseded;
}

/** Com queda una notícia que l'app ja ha deixat enrere */
export interface NewsSuperseded {
  /** El `slug` de la notícia que explica com és ara, si n'hi ha */
  replacedBy?: string;
}

/** La ruta d'una imatge de notícia en l'idioma de qui la llegeix */
export const localizedNewsSrc = (src: string, locale: string): string =>
  src.replace("{locale}", locale);

const DOCUMENTS = "/img/news/documents-everywhere/{locale}";
const documentsImage = (name: string, alt: string): NewsImage => ({
  src: `${DOCUMENTS}/${name}.png`,
  altId: `news.documents-everywhere.${alt}.alt`,
});
const documentsId = (key: string): string => `news.documents-everywhere.${key}`;

const EDIT_TEXT = "/img/news/edit-text-on-card/{locale}";
const editTextImage = (name: string, step: number): NewsImage => ({
  src: `${EDIT_TEXT}/${name}.png`,
  altId: `news.edit-text-on-card.step${step}.alt`,
});
const editTextId = (key: string): string => `news.edit-text-on-card.${key}`;

const NEW_LAYOUT = "/img/news/new-layout/{locale}";
const newLayoutImage = (name: string, step: number): NewsImage => ({
  src: `${NEW_LAYOUT}/${name}.png`,
  altId: `news.new-layout.step${step}.alt`,
});
const newLayoutId = (key: string): string => `news.new-layout.${key}`;

const PAGES = "/img/news/pages-and-blocks/{locale}";
const pagesImage = (name: string, alt: string): NewsImage => ({
  src: `${PAGES}/${name}.png`,
  altId: `news.pages-and-blocks.${alt}.alt`,
});
const pagesId = (key: string): string => `news.pages-and-blocks.${key}`;

const MY_STYLE = "/img/news/my-style/{locale}";
const myStyleImage = (name: string, alt: string): NewsImage => ({
  src: `${MY_STYLE}/${name}.png`,
  altId: `news.my-style.${alt}.alt`,
});
const myStyleId = (key: string): string => `news.my-style.${key}`;

const MOBILE = "/img/news/mobile-view/{locale}";
const mobileImage = (name: string, step: number): NewsImage => ({
  src: `${MOBILE}/${name}.png`,
  altId: `news.mobile-view.step${step}.alt`,
});
const mobileId = (key: string): string => `news.mobile-view.${key}`;

const SCREEN = "/img/news/full-screen-sheet/{locale}";
const screenImage = (name: string, alt: string): NewsImage => ({
  src: `${SCREEN}/${name}.png`,
  altId: `news.full-screen-sheet.${alt}.alt`,
});
const screenId = (key: string): string => `news.full-screen-sheet.${key}`;

const REORDER = "/img/news/reorder-pictograms/{locale}";
const reorderImage = (name: string, alt: string): NewsImage => ({
  src: `${REORDER}/${name}.png`,
  altId: `news.reorder-pictograms.${alt}.alt`,
});
const reorderId = (key: string): string => `news.reorder-pictograms.${key}`;

const TEXT_FIT = "/img/news/text-fit/{locale}";
const textFitImage = (name: string, step: number): NewsImage => ({
  src: `${TEXT_FIT}/${name}.png`,
  altId: `news.text-fit.step${step}.alt`,
});
const textFitId = (key: string): string => `news.text-fit.${key}`;

const PRINT = "/img/news/print-matches-preview/{locale}";
const printImage = (name: string, step: number): NewsImage => ({
  src: `${PRINT}/${name}.png`,
  altId: `news.print-matches-preview.step${step}.alt`,
});
const printId = (key: string): string => `news.print-matches-preview.${key}`;

const SEARCH_ORDER = "/img/news/search-order/{locale}";
const searchOrderImage = (name: string, step: number): NewsImage => ({
  src: `${SEARCH_ORDER}/${name}.png`,
  altId: `news.search-order.step${step}.alt`,
});
const searchOrderId = (key: string): string => `news.search-order.${key}`;

export const newsItems: NewsItem[] = [
  {
    // L'ajust «Ordre de la cerca»: primer els pictogrames esquemàtics o els
    // descriptius. Surt amb la release 2.5.0
    slug: "search-order",
    titleId: searchOrderId("title"),
    summaryId: searchOrderId("summary"),
    contentId: searchOrderId("content"),
    coverImage: `${SEARCH_ORDER}/portada.png`,
    images: [],
    steps: [
      {
        descriptionId: searchOrderId("step1.description"),
        image: searchOrderImage("menu", 1),
      },
      {
        descriptionId: searchOrderId("step2.description"),
        image: searchOrderImage("ajust", 2),
      },
    ],
    date: "2026-12-10",
    category: "millora",
  },
  {
    // La vista nova, la de per defecte des d'aquesta release (V12 de
    // `docs/plans/PLA-vista-nova.md`), i la visita guiada que l'ensenya
    slug: "new-layout",
    titleId: newLayoutId("title"),
    summaryId: newLayoutId("summary"),
    contentId: newLayoutId("content"),
    coverImage: `${NEW_LAYOUT}/portada.png`,
    images: [],
    steps: [
      {
        titleId: newLayoutId("step1.title"),
        descriptionId: newLayoutId("step1.description"),
        image: newLayoutImage("edicio", 1),
      },
      {
        titleId: newLayoutId("step2.title"),
        descriptionId: newLayoutId("step2.description"),
        image: newLayoutImage("sequencies", 2),
      },
      {
        titleId: newLayoutId("step3.title"),
        descriptionId: newLayoutId("step3.description"),
        image: newLayoutImage("galeria", 3),
      },
      {
        titleId: newLayoutId("step4.title"),
        descriptionId: newLayoutId("step4.description"),
        image: newLayoutImage("afegeix", 4),
      },
      {
        titleId: newLayoutId("step5.title"),
        descriptionId: newLayoutId("step5.description"),
        image: newLayoutImage("vista", 5),
      },
      {
        titleId: newLayoutId("step6.title"),
        descriptionId: newLayoutId("step6.description"),
        image: newLayoutImage("mobil", 6),
      },
      {
        titleId: newLayoutId("step7.title"),
        descriptionId: newLayoutId("step7.description"),
        image: newLayoutImage("visita", 7),
      },
    ],
    closingId: newLayoutId("closing"),
    // El dia de la release (D6 de `docs/plans/PLA-noticies.md`)
    date: "2026-12-06",
    category: "nova",
  },
  {
    slug: "pages-and-blocks",
    titleId: pagesId("title"),
    summaryId: pagesId("summary"),
    contentId: pagesId("content"),
    coverImage: `${PAGES}/portada.png`,
    images: [],
    steps: [
      {
        titleId: pagesId("step1.title"),
        descriptionId: pagesId("step1.description"),
        image: pagesImage("menu-pagina", "pageMenu"),
      },
      {
        titleId: pagesId("step2.title"),
        descriptionId: pagesId("step2.description"),
        image: pagesImage("columnes", "columns"),
        moreImages: [pagesImage("files", "rows"), pagesImage("lliure", "free")],
      },
      {
        titleId: pagesId("step3.title"),
        descriptionId: pagesId("step3.description"),
        image: pagesImage("plantilles", "templates"),
      },
      {
        titleId: pagesId("step4.title"),
        descriptionId: pagesId("step4.description"),
        image: pagesImage("moure-bloc", "moveBlock"),
      },
      {
        titleId: pagesId("step5.title"),
        descriptionId: pagesId("step5.description"),
        image: pagesImage("retol", "label"),
      },
      {
        titleId: pagesId("step6.title"),
        descriptionId: pagesId("step6.description"),
        image: pagesImage("menu-bloc", "blockMenu"),
        moreImages: [pagesImage("sense-collocar", "unplaced")],
      },
      {
        titleId: pagesId("step7.title"),
        descriptionId: pagesId("step7.description"),
        image: pagesImage("configuracio", "settings"),
      },
    ],
    faq: {
      titleId: pagesId("faq.title"),
      questions: [1, 2, 3].map((n) => ({
        questionId: pagesId(`faq.q${n}`),
        answerId: pagesId(`faq.a${n}`),
      })),
    },
    closingId: pagesId("closing"),
    // El dia de la release (D6 de `docs/plans/PLA-noticies.md`)
    date: "2026-12-06",
    category: "nova",
  },
  {
    slug: "my-style",
    titleId: myStyleId("title"),
    summaryId: myStyleId("summary"),
    contentId: myStyleId("content"),
    coverImage: `${MY_STYLE}/portada.png`,
    images: [],
    steps: [
      {
        descriptionId: myStyleId("step1.description"),
        image: myStyleImage("galeria", "step1"),
        moreImages: [myStyleImage("sequencia", "step1.after")],
      },
      {
        descriptionId: myStyleId("step2.description"),
        image: myStyleImage("configuracio", "step2"),
      },
      {
        descriptionId: myStyleId("step3.description"),
        image: myStyleImage("bloc", "step3"),
      },
    ],
    closingId: myStyleId("closing"),
    // El dia de la release (D6 de `docs/plans/PLA-noticies.md`)
    date: "2026-12-06",
    category: "nova",
  },
  {
    slug: "mobile-view",
    titleId: mobileId("title"),
    summaryId: mobileId("summary"),
    contentId: mobileId("content"),
    coverImage: `${MOBILE}/portada.png`,
    images: [],
    steps: [
      {
        descriptionId: mobileId("step1.description"),
        image: mobileImage("full", 1),
      },
      {
        descriptionId: mobileId("step2.description"),
        image: mobileImage("ajustos", 2),
      },
      {
        descriptionId: mobileId("step3.description"),
        image: mobileImage("passar-pagina", 3),
      },
      {
        descriptionId: mobileId("step4.description"),
        image: mobileImage("girat", 4),
      },
    ],
    closingId: mobileId("closing"),
    // El dia de la release (D6 de `docs/plans/PLA-noticies.md`)
    date: "2026-12-06",
    category: "nova",
  },
  {
    slug: "full-screen-sheet",
    titleId: screenId("title"),
    summaryId: screenId("summary"),
    contentId: screenId("content"),
    coverImage: `${SCREEN}/portada.png`,
    images: [],
    steps: [
      {
        descriptionId: screenId("step1.description"),
        image: screenImage("mida", "step1"),
      },
      {
        descriptionId: screenId("step2.description"),
        image: screenImage("full", "step2"),
      },
      {
        descriptionId: screenId("step3.description"),
        image: screenImage("boto", "step3"),
        moreImages: [screenImage("pantalla-completa", "step3.screen")],
      },
    ],
    closingId: screenId("closing"),
    // El dia de la release (D6 de `docs/plans/PLA-noticies.md`)
    date: "2026-12-06",
    category: "millora",
  },
  {
    slug: "reorder-pictograms",
    titleId: reorderId("title"),
    summaryId: reorderId("summary"),
    contentId: reorderId("content"),
    coverImage: `${REORDER}/portada.png`,
    images: [],
    steps: [
      {
        descriptionId: reorderId("step1.description"),
        image: reorderImage("arrossegant", "step1"),
        moreImages: [reorderImage("nou-ordre", "step1.after")],
      },
      {
        descriptionId: reorderId("step2.description"),
        image: reorderImage("amb-el-dit", "step2"),
      },
      {
        descriptionId: reorderId("step3.description"),
        image: reorderImage("enganxa", "step3"),
      },
    ],
    // El dia de la release (D6 de `docs/plans/PLA-noticies.md`)
    date: "2026-12-06",
    category: "nova",
  },
  {
    slug: "text-fit",
    titleId: textFitId("title"),
    summaryId: textFitId("summary"),
    contentId: textFitId("content"),
    coverImage: `${TEXT_FIT}/portada.png`,
    images: [],
    steps: [
      {
        descriptionId: textFitId("step1.description"),
        image: textFitImage("marca", 1),
      },
      {
        descriptionId: textFitId("step2.description"),
        image: textFitImage("opcions", 2),
      },
      {
        descriptionId: textFitId("step3.description"),
        image: textFitImage("cap", 3),
      },
    ],
    // El dia de la release (D6 de `docs/plans/PLA-noticies.md`)
    date: "2026-12-06",
    category: "millora",
  },
  {
    slug: "print-matches-preview",
    titleId: printId("title"),
    summaryId: printId("summary"),
    contentId: printId("content"),
    coverImage: `${PRINT}/portada.png`,
    images: [],
    steps: [
      {
        descriptionId: printId("step1.description"),
        image: printImage("full", 1),
      },
      {
        descriptionId: printId("step2.description"),
        image: printImage("paper", 2),
      },
      {
        descriptionId: printId("step3.description"),
        image: printImage("llicencia", 3),
      },
    ],
    // El dia de la release (D6 de `docs/plans/PLA-noticies.md`)
    date: "2026-12-06",
    category: "correccio",
  },
  {
    slug: "edit-text-on-card",
    titleId: editTextId("title"),
    summaryId: editTextId("summary"),
    contentId: editTextId("content"),
    coverImage: `${EDIT_TEXT}/portada.png`,
    images: [],
    steps: [
      {
        descriptionId: editTextId("step1.description"),
        image: editTextImage("escriure", 1),
      },
      {
        descriptionId: editTextId("step2.description"),
        image: editTextImage("desat", 2),
      },
      {
        descriptionId: editTextId("step3.description"),
        image: editTextImage("menu", 3),
      },
    ],
    closingId: editTextId("closing"),
    date: "2026-10-03",
    category: "nova",
  },
  {
    slug: "documents-everywhere",
    titleId: documentsId("title"),
    summaryId: documentsId("summary"),
    contentId: documentsId("content"),
    coverImage: `${DOCUMENTS}/portada.png`,
    images: [],
    steps: [
      {
        titleId: documentsId("step1.title"),
        descriptionId: documentsId("step1.description"),
        image: documentsImage("desar", "save"),
      },
      {
        titleId: documentsId("step2.title"),
        descriptionId: documentsId("step2.description"),
        image: documentsImage("fitxer-estil", "styleFile"),
      },
      {
        titleId: documentsId("step3.title"),
        descriptionId: documentsId("step3.description"),
        image: documentsImage("estil-pictograma", "styleHeader"),
        moreImages: [
          documentsImage("marca-graella", "gridMark"),
          documentsImage("menu-restableix", "resetMenu"),
        ],
      },
      {
        titleId: documentsId("step4.title"),
        descriptionId: documentsId("step4.description"),
        image: documentsImage("avis-antic", "oldDocument"),
      },
      {
        titleId: documentsId("step5.title"),
        descriptionId: documentsId("step5.description"),
        image: documentsImage("estructura", "structure"),
      },
    ],
    faq: {
      titleId: documentsId("faq.title"),
      questions: [1, 2, 3, 4, 5].map((n) => ({
        questionId: documentsId(`faq.q${n}`),
        answerId: documentsId(`faq.a${n}`),
      })),
    },
    closingId: documentsId("closing"),
    date: "2026-10-01",
    // L'«estil general» i «aplicar-lo a qualsevol document» ja no hi són:
    // l'estil va amb cada seqüència (`docs/plans/PLA-estils.md`)
    superseded: { replacedBy: "my-style" },
    category: "nova",
  },
  {
    slug: "autosave-draft",
    titleId: "news.autosave-draft.title",
    summaryId: "news.autosave-draft.summary",
    contentId: "news.autosave-draft.content",
    coverImage: "/img/news/autosave-draft.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/autosave-draft-step1.png",
          altId: "news.autosave-draft.step1.alt",
        },
        descriptionId: "news.autosave-draft.step1.description",
      },
      {
        image: {
          src: "/img/news/autosave-draft-step2.png",
          altId: "news.autosave-draft.step2.alt",
        },
        descriptionId: "news.autosave-draft.step2.description",
      },
    ],
    date: "2026-09-04",
    category: "millora",
  },
  {
    slug: "pictogram-actions-touch",
    titleId: "news.pictogram-actions-touch.title",
    summaryId: "news.pictogram-actions-touch.summary",
    contentId: "news.pictogram-actions-touch.content",
    coverImage: "/img/news/pictogram-actions-touch.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/pictogram-actions-touch-step1.png",
          altId: "news.pictogram-actions-touch.step1.alt",
        },
        descriptionId: "news.pictogram-actions-touch.step1.description",
      },
      {
        image: {
          src: "/img/news/pictogram-actions-touch-step2.png",
          altId: "news.pictogram-actions-touch.step2.alt",
        },
        descriptionId: "news.pictogram-actions-touch.step2.description",
      },
    ],
    date: "2026-09-04",
    category: "correccio",
  },
  {
    slug: "search-suggestions",
    titleId: "news.search-suggestions.title",
    summaryId: "news.search-suggestions.summary",
    contentId: "news.search-suggestions.content",
    coverImage: "/img/news/search-suggestions.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/search-suggestions-step1.png",
          altId: "news.search-suggestions.step1.alt",
        },
        descriptionId: "news.search-suggestions.step1.description",
      },
      {
        image: {
          src: "/img/news/search-suggestions-step2.png",
          altId: "news.search-suggestions.step2.alt",
        },
        descriptionId: "news.search-suggestions.step2.description",
      },
    ],
    date: "2026-09-04",
    category: "millora",
  },
  {
    slug: "user-preferences",
    titleId: "news.user-preferences.title",
    summaryId: "news.user-preferences.summary",
    contentId: "news.user-preferences.content",
    coverImage: "/img/news/user-preferences.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/user-preferences-step1.png",
          altId: "news.user-preferences.step1.alt",
        },
        descriptionId: "news.user-preferences.step1.description",
      },
      {
        image: {
          src: "/img/news/user-preferences-step2.png",
          altId: "news.user-preferences.step2.alt",
        },
        descriptionId: "news.user-preferences.step2.description",
      },
    ],
    date: "2026-09-04",
    category: "nova",
    // Superada: «Configuració» ja no és una entrada del menú (`docs/plans/PLA-noticies.md`, §5)
    superseded: {},
  },
  {
    slug: "pdf-quality",
    titleId: "news.pdf-quality.title",
    summaryId: "news.pdf-quality.summary",
    contentId: "news.pdf-quality.content",
    coverImage: "/img/news/pdf-quality.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/pdf-quality-step1.png",
          altId: "news.pdf-quality.step1.alt",
        },
        descriptionId: "news.pdf-quality.step1.description",
      },
      {
        image: {
          src: "/img/news/pdf-quality-step2.png",
          altId: "news.pdf-quality.step2.alt",
        },
        descriptionId: "news.pdf-quality.step2.description",
      },
    ],
    date: "2026-09-04",
    category: "correccio",
  },
  {
    slug: "safe-delete",
    titleId: "news.safe-delete.title",
    summaryId: "news.safe-delete.summary",
    contentId: "news.safe-delete.content",
    coverImage: "/img/news/safe-delete.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/safe-delete-step1.png",
          altId: "news.safe-delete.step1.alt",
        },
        descriptionId: "news.safe-delete.step1.description",
      },
      {
        image: {
          src: "/img/news/safe-delete-step2.png",
          altId: "news.safe-delete.step2.alt",
        },
        descriptionId: "news.safe-delete.step2.description",
      },
    ],
    date: "2026-09-04",
    category: "millora",
  },
  {
    slug: "download-pdf",
    titleId: "news.download-pdf.title",
    summaryId: "news.download-pdf.summary",
    contentId: "news.download-pdf.content",
    coverImage: "/img/news/download-pdf.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/download-pdf-step1.png",
          altId: "news.download-pdf.step1.alt",
        },
        descriptionId: "news.download-pdf.step1.description",
      },
      {
        image: {
          src: "/img/news/download-pdf-step2.png",
          altId: "news.download-pdf.step2.alt",
        },
        descriptionId: "news.download-pdf.step2.description",
      },
    ],
    date: "2026-03-13",
    category: "millora",
  },
  {
    slug: "new-languages",
    titleId: "news.new-languages.title",
    summaryId: "news.new-languages.summary",
    contentId: "news.new-languages.content",
    coverImage: "/img/news/new-languages.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/new-languages-step1.png",
          altId: "news.new-languages.step1.alt",
        },
        descriptionId: "news.new-languages.step1.description",
      },
      {
        image: {
          src: "/img/news/new-languages-step2.png",
          altId: "news.new-languages.step2.alt",
        },
        descriptionId: "news.new-languages.step2.description",
      },
      {
        image: {
          src: "/img/news/new-languages-step3.png",
          altId: "news.new-languages.step3.alt",
        },
        descriptionId: "news.new-languages.step3.description",
      },
    ],
    date: "2026-03-13",
    category: "nova",
    // Superada: «Configuració» ja no és una entrada del menú (`docs/plans/PLA-noticies.md`, §5)
    superseded: {},
  },
  {
    slug: "save-improvements",
    titleId: "news.save-improvements.title",
    summaryId: "news.save-improvements.summary",
    contentId: "news.save-improvements.content",
    coverImage: "/img/news/save-improvements.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/save-improvements-step1.png",
          altId: "news.save-improvements.step1.alt",
        },
        descriptionId: "news.save-improvements.step1.description",
      },
      {
        image: {
          src: "/img/news/save-improvements-step2.png",
          altId: "news.save-improvements.step2.alt",
        },
        descriptionId: "news.save-improvements.step2.description",
      },
      {
        image: {
          src: "/img/news/save-improvements-step3.png",
          altId: "news.save-improvements.step3.alt",
        },
        descriptionId: "news.save-improvements.step3.description",
      },
    ],
    date: "2026-02-28",
    category: "millora",
  },
  {
    slug: "number-font",
    titleId: "news.number-font.title",
    summaryId: "news.number-font.summary",
    contentId: "news.number-font.content",
    coverImage: "/img/news/number-font.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/number-font-step1.png",
          altId: "news.number-font.step1.alt",
        },
        descriptionId: "news.number-font.step1.description",
      },
      {
        image: {
          src: "/img/news/number-font-step2.png",
          altId: "news.number-font.step2.alt",
        },
        descriptionId: "news.number-font.step2.description",
      },
      {
        image: {
          src: "/img/news/number-font-step3.png",
          altId: "news.number-font.step3.alt",
        },
        descriptionId: "news.number-font.step3.description",
      },
    ],
    date: "2026-02-27",
    category: "millora",
    // Superada: «Configuració» ja no és una entrada del menú (`docs/plans/PLA-noticies.md`, §5)
    superseded: {},
  },
  {
    slug: "logo-menu",
    titleId: "news.logo-menu.title",
    summaryId: "news.logo-menu.summary",
    contentId: "news.logo-menu.content",
    coverImage: "/img/news/logo-menu.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/logo-menu-step1.png",
          altId: "news.logo-menu.step1.alt",
        },
        descriptionId: "news.logo-menu.step1.description",
      },
      {
        image: {
          src: "/img/news/logo-menu-step2.png",
          altId: "news.logo-menu.step2.alt",
        },
        descriptionId: "news.logo-menu.step2.description",
      },
      {
        image: {
          src: "/img/news/logo-menu-step3.png",
          altId: "news.logo-menu.step3.alt",
        },
        descriptionId: "news.logo-menu.step3.description",
      },
    ],
    date: "2026-02-24",
    category: "nova",
    // Superada: «Configuració» ja no és una entrada del menú (`docs/plans/PLA-noticies.md`, §5)
    superseded: {},
  },
  {
    slug: "view-improvements",
    titleId: "news.view-improvements.title",
    summaryId: "news.view-improvements.summary",
    contentId: "news.view-improvements.content",
    coverImage: "/img/news/view-improvements.png",
    images: [],
    steps: [
      {
        image: {
          src: "/img/news/view-improvements-step1.png",
          altId: "news.view-improvements.step1.alt",
        },
        descriptionId: "news.view-improvements.step1.description",
      },
      {
        image: {
          src: "/img/news/view-improvements-step2.png",
          altId: "news.view-improvements.step2.alt",
        },
        descriptionId: "news.view-improvements.step2.description",
      },
      {
        image: {
          src: "/img/news/view-improvements-step3.png",
          altId: "news.view-improvements.step3.alt",
        },
        descriptionId: "news.view-improvements.step3.description",
      },
    ],
    date: "2026-02-24",
    category: "millora",
    // Superada: explica la columna de la vista d'abans (`docs/plans/PLA-noticies.md`, §5)
    superseded: { replacedBy: "pages-and-blocks" },
  },
  {
    slug: "multiple-sequences",
    titleId: "news.multiple-sequences.title",
    summaryId: "news.multiple-sequences.summary",
    contentId: "news.multiple-sequences.content",
    coverImage: "/img/news/multiple-sequences.png",
    images: [
      {
        src: "/img/news/multiple-sequences-1.png",
        altId: "news.multiple-sequences.img1.alt",
      },
      {
        src: "/img/news/multiple-sequences-2.png",
        altId: "news.multiple-sequences.img2.alt",
      },
    ],
    steps: [
      {
        image: {
          src: "/img/news/multiple-sequences-step1.png",
          altId: "news.multiple-sequences.step1.alt",
        },
        descriptionId: "news.multiple-sequences.step1.description",
      },
      {
        image: {
          src: "/img/news/multiple-sequences-step2.png",
          altId: "news.multiple-sequences.step2.alt",
        },
        descriptionId: "news.multiple-sequences.step2.description",
      },
      {
        image: {
          src: "/img/news/multiple-sequences-step3.png",
          altId: "news.multiple-sequences.step3.alt",
        },
        descriptionId: "news.multiple-sequences.step3.description",
      },
      {
        image: {
          src: "/img/news/multiple-sequences-step4.png",
          altId: "news.multiple-sequences.step4.alt",
        },
        descriptionId: "news.multiple-sequences.step4.description",
      },
    ],
    date: "2026-02-15",
    category: "nova",
    // Superada: explica la columna de la vista d'abans (`docs/plans/PLA-noticies.md`, §5)
    superseded: { replacedBy: "pages-and-blocks" },
  },
];

/**
 * Les notícies del carrusel de la pantalla d'inici: les superades no hi
 * surten, perquè hi semblarien vigents
 */
export const carouselNews = (items: NewsItem[] = newsItems): NewsItem[] =>
  items.filter((item) => !item.superseded);
