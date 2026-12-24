// Pàgines estàtiques per als cercadors i els models d'IA. S'executa després de
// `vite build` (`npm run build`) i escriu a `dist/`:
//
// - `index.html`: la portada, amb el títol, la descripció i un text que es
//   llegeix sense JavaScript.
// - `app.html`: l'app buida, amb `noindex`. És la que Vercel serveix a totes
//   les rutes que no tenen fitxer propi (l'edició, la vista…).
// - `<idioma>/news/` i `<idioma>/news/<slug>/`: Novetats i cada notícia, amb el
//   text dins de `#root`. React el substitueix en arrencar.
// - `<idioma>/help/`: l'ajuda, una pàgina estàtica sencera, sense l'app.
// - `sitemap.xml`, `llms.txt` i `llms-full.txt`.
//
// Vercel serveix els fitxers abans d'aplicar els `rewrites`: per això aquestes
// pàgines guanyen a `app.html` sense cap regla per a cadascuna. El perquè de
// tot plegat és a `docs/estudis/ESTUDI-seo-noticies.md`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createIntl, createIntlCache } from "@formatjs/intl";
import type { IntlShape } from "@formatjs/intl";
import {
  LANGS_APP,
  DEFAULT_LANGS_APP,
  toMessages,
} from "@sequence-arasaac/i18n";
import type {
  LangsApp,
  SourceCatalog,
  TranslationCatalog,
} from "@sequence-arasaac/i18n";
import {
  localizedNewsSrc,
  newsItems,
  NewsImage,
  NewsItem,
} from "../../src/data/newsItems";
import { SITE_NAME, SITE_URL } from "../../src/configs/siteConfig";
import { HELP } from "./help";
import { HELP_UPDATED, HelpContent, HelpImage } from "./help/types";
import {
  escapeHtml,
  inlineHtml,
  inlineMarkdown,
  jsonLd,
  plainText,
  pngSize,
  staticCss,
} from "./html";

// S'executa com a CommonJS (`package.json` d'aquesta carpeta), com l'API: el
// paquet d'idiomes no es pot importar com a mòdul ES
const WEB_ROOT = path.resolve(__dirname, "../..");
const DIST = path.join(WEB_ROOT, "dist");
const PUBLIC = path.join(WEB_ROOT, "public");
const CATALOGS = path.resolve(WEB_ROOT, "../../packages/i18n/messages/app");

/** La imatge per compartir (1200×630) de les pàgines que no en tenen cap de pròpia */
const OG_IMAGE = "/img/og/sequenciaac.png";

/**
 * L'idioma de les adreces sense idioma (`x-default`): l'anglès, que és el que
 * entén més gent de fora. La portada és en l'idioma per defecte de l'app
 */
const X_DEFAULT: LangsApp = "en";

const OG_LOCALES: Record<LangsApp, string> = {
  ca: "ca_ES",
  en: "en_GB",
  es: "es_ES",
  fr: "fr_FR",
  it: "it_IT",
};

const LANGUAGE_NAMES: Record<LangsApp, string> = {
  ca: "Català",
  en: "English",
  es: "Español",
  fr: "Français",
  it: "Italiano",
};

const absolute = (pathname: string): string => `${SITE_URL}${pathname}`;
// Les pàgines estàtiques són carpetes amb un `index.html`, i les adreces porten
// la barra final: és l'adreça que qualsevol servidor serveix tal qual. Sense la
// barra, segons el servidor (el d'ARASAAC no és nostre), hi pot haver una
// redirecció, i el `canonical` no pot apuntar a una adreça que redirigeix
const newsListPath = (lang: LangsApp): string => `/${lang}/news/`;
const newsPath = (lang: LangsApp, slug: string): string =>
  `/${lang}/news/${slug}/`;
const helpPath = (lang: LangsApp): string => `/${lang}/help/`;

/** Les adreces curtes de l'ajuda: una còpia de la pàgina, amb el `canonical` a la bona */
const HELP_ALIASES: { alias: string; lang: LangsApp }[] = [
  { alias: "ajuda", lang: "ca" },
  { alias: "ayuda", lang: "es" },
  { alias: "help", lang: "en" },
  { alias: "aide", lang: "fr" },
  { alias: "aiuto", lang: "it" },
];
const helpLangs = LANGS_APP.filter((lang) => HELP[lang] !== undefined);

// --- Textos ---

const cache = createIntlCache();
const intls = new Map<LangsApp, IntlShape<string>>();

const intlFor = (lang: LangsApp): IntlShape<string> => {
  const existing = intls.get(lang);
  if (existing) return existing;
  const catalog = JSON.parse(
    readFileSync(path.join(CATALOGS, `${lang}.json`), "utf8"),
  ) as SourceCatalog | TranslationCatalog;
  const intl = createIntl(
    {
      locale: lang,
      defaultLocale: DEFAULT_LANGS_APP,
      messages: toMessages(catalog),
    },
    cache,
  );
  intls.set(lang, intl);
  return intl;
};

const text = (lang: LangsApp, id: string): string =>
  intlFor(lang).formatMessage({ id });

// El text ric de les notícies (`newsRichText.ts`) en HTML: cada tros de text
// s'escapa, i les etiquetes es converteixen en les seves
interface Html {
  html: string;
}
const isHtml = (chunk: unknown): chunk is Html =>
  typeof chunk === "object" && chunk !== null && "html" in chunk;
const join = (chunks: unknown[]): string =>
  chunks
    .map((chunk) => (isHtml(chunk) ? chunk.html : escapeHtml(String(chunk))))
    .join("");
const tag =
  (name: string) =>
  (chunks: unknown[]): Html => ({ html: `<${name}>${join(chunks)}</${name}>` });
const RICH = {
  p: tag("p"),
  b: tag("strong"),
  ul: tag("ul"),
  ol: tag("ol"),
  li: tag("li"),
};

const richText = (lang: LangsApp, id: string): string => {
  // Les etiquetes tornen objectes i no text, perquè `formatMessage` no els
  // ajunti amb el text del costat abans d'escapar-lo. Els tipus de
  // `@formatjs/intl` només hi preveuen text: d'aquí la conversió
  const out: unknown = intlFor(lang).formatMessage(
    { id },
    RICH as unknown as Record<string, (parts: string[]) => string>,
  );
  return Array.isArray(out) ? join(out) : join([out]);
};

/** El text ric com a paràgraf: si no porta cap bloc, va dins d'un `<p>` */
const richBlock = (lang: LangsApp, id: string): string => {
  const html = richText(lang, id);
  return /^<(p|ul|ol)>/.test(html) ? html : `<p>${html}</p>`;
};

// --- Imatges ---

const imageTag = (src: string, alt: string, lazy = true): string => {
  let size = "";
  try {
    const dims = pngSize(readFileSync(path.join(PUBLIC, src)));
    if (dims) size = ` width="${dims.width}" height="${dims.height}"`;
  } catch {
    // Sense la mida, la imatge es veu igual; només pot fer saltar la pàgina
  }
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${size}${
    lazy ? ' loading="lazy"' : ""
  }>`;
};

const newsImage = (lang: LangsApp, image: NewsImage | HelpImage): string =>
  `<figure>${imageTag(localizedNewsSrc(image.src, lang), text(lang, image.altId))}</figure>`;

// --- Capçalera ---

interface HeadOptions {
  lang: LangsApp;
  title: string;
  description: string;
  path: string;
  /** Les versions en altres idiomes de la mateixa pàgina */
  alternates?: { lang: LangsApp; path: string }[];
  image?: string;
  type?: "website" | "article";
  structuredData?: unknown[];
}

const headTags = ({
  lang,
  path: pagePath,
  alternates = [],
  image = OG_IMAGE,
  type = "website",
  structuredData = [],
  title,
  description,
}: HeadOptions): string => {
  const xDefault =
    alternates.find((alternate) => alternate.lang === X_DEFAULT) ??
    alternates[0];
  return [
    `<link rel="canonical" href="${absolute(pagePath)}">`,
    ...alternates.map(
      (alternate) =>
        `<link rel="alternate" hreflang="${alternate.lang}" href="${absolute(alternate.path)}">`,
    ),
    ...(xDefault
      ? [
          `<link rel="alternate" hreflang="x-default" href="${absolute(xDefault.path)}">`,
        ]
      : []),
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${absolute(pagePath)}">`,
    `<meta property="og:image" content="${absolute(image)}">`,
    ...(image === OG_IMAGE
      ? [
          '<meta property="og:image:width" content="1200">',
          '<meta property="og:image:height" content="630">',
        ]
      : []),
    `<meta property="og:locale" content="${OG_LOCALES[lang]}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...structuredData.map(jsonLd),
  ].join("\n    ");
};

/**
 * Una pàgina que després pinta React: la plantilla de `vite build` amb el
 * títol, la descripció i l'idioma de la pàgina, les etiquetes de més i el text
 * dins de `#root`. Les etiquetes per compartir de la plantilla, que són les de
 * la portada, se'n van: cada pàgina hi posa les seves.
 */
const appPage = (template: string, head: HeadOptions, body: string): string =>
  template
    // `data-page`: l'adreça pròpia de la pàgina. Si un servidor la torna a una
    // altra adreça (la portada a totes les rutes de l'app), l'script d'`index.html`
    // la marca `noindex`
    .replace(
      /<html lang="[^"]*"/,
      `<html lang="${head.lang}" data-page="${head.path}"`,
    )
    .replace(
      /<title>[\s\S]*?<\/title>/,
      `<title>${escapeHtml(head.title)}</title>`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${escapeHtml(head.description)}" />`,
    )
    .replace(
      /\s*<meta\s+(property="og:[^"]*"|name="twitter:[^"]*")\s+content="[^"]*"\s*\/?>/g,
      "",
    )
    .replace(
      "</head>",
      `  ${headTags(head)}\n    <style>${staticCss(true)}</style>\n  </head>`,
    )
    // El text ja és dins de `#root`: el del `<noscript>` hi sobraria
    .replace(/\s*<noscript>[\s\S]*?<\/noscript>/, "")
    .replace(
      EMPTY_ROOT,
      `<div id="root"><div class="static-page">${body}</div></div>`,
    );

const staticHeader = (lang: LangsApp): string => {
  const help = HELP[lang] ?? HELP[X_DEFAULT];
  const helpLang = HELP[lang] ? lang : X_DEFAULT;
  return `<header class="band">
  <a class="brand" href="/"><img src="/img/logo.svg" alt="" width="35" height="25"> ${SITE_NAME}</a>
  <nav aria-label="${SITE_NAME}"><ul>
    <li><a href="/${lang}/create-sequence">${escapeHtml(help?.ui.openApp ?? SITE_NAME)}</a></li>
    <li><a href="${newsListPath(lang)}">${escapeHtml(text(lang, "changelog.page.title"))}</a></li>
    <li><a href="${helpPath(helpLang)}"${helpLang === lang ? "" : ` hreflang="${helpLang}"`}>${escapeHtml(help?.ui.help ?? "Help")}</a></li>
  </ul></nav>
</header>`;
};

const attributionFooter = (lang: LangsApp): string => {
  const help = HELP[lang] ?? HELP[X_DEFAULT];
  return help
    ? `<footer><p>${inlineHtml(help.ui.attribution)}</p></footer>`
    : "";
};

// --- Organització del lloc (JSON-LD) ---

const organization = {
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
};

// --- Portada ---

const homeBody = (lang: LangsApp): string => {
  const help = HELP[lang];
  if (!help) throw new Error(`Falta l'ajuda en ${lang} per a la portada`);
  return `${staticHeader(lang)}
<main>
  <h1>${SITE_NAME}</h1>
  ${help.intro.map((paragraph) => `<p>${inlineHtml(paragraph)}</p>`).join("\n  ")}
  <p><a class="cta" href="/${lang}/create-sequence">${escapeHtml(help.ui.openApp)}</a></p>
  <section class="quick" aria-labelledby="quick-start">
    <h2 id="quick-start">${escapeHtml(help.quickStart.title)}</h2>
    <ol>${help.quickStart.steps.map((step) => `<li>${inlineHtml(step)}</li>`).join("")}</ol>
  </section>
  <h2>${escapeHtml(help.ui.help)}</h2>
  <ul>${helpLangs
    .map(
      (helpLang) =>
        `<li><a href="${helpPath(helpLang)}" hreflang="${helpLang}" lang="${helpLang}">${escapeHtml(
          HELP[helpLang]?.title ?? "",
        )}</a></li>`,
    )
    .join("")}</ul>
  <h2>${escapeHtml(text(lang, "changelog.page.title"))}</h2>
  <ul>${newsItems
    .filter((item) => !item.superseded)
    .slice(0, 5)
    .map(
      (item) =>
        `<li><a href="${newsPath(lang, item.slug)}">${escapeHtml(text(lang, item.titleId))}</a></li>`,
    )
    .join("")}</ul>
  <p><a href="${newsListPath(lang)}">${escapeHtml(text(lang, "changelog.page.title"))} →</a></p>
</main>
${attributionFooter(lang)}`;
};

// --- Notícies ---

const formatDate = (lang: LangsApp, date: string): string =>
  new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

const newsListBody = (lang: LangsApp): string => `${staticHeader(lang)}
<main>
  <h1>${escapeHtml(text(lang, "changelog.page.title"))}</h1>
  ${newsItems
    .map(
      (item) => `<article>
    <h2><a href="${newsPath(lang, item.slug)}">${escapeHtml(text(lang, item.titleId))}</a></h2>
    <p class="meta"><time datetime="${item.date}">${formatDate(lang, item.date)}</time>${
      item.superseded
        ? ` · ${escapeHtml(text(lang, "changelog.superseded"))}`
        : ""
    }</p>
    <p>${escapeHtml(text(lang, item.summaryId))}</p>
  </article>`,
    )
    .join("\n  ")}
</main>
${attributionFooter(lang)}`;

const newsBody = (lang: LangsApp, item: NewsItem): string => {
  const steps = (item.steps ?? [])
    .map(
      (step) => `<section>
    ${step.titleId ? `<h2>${escapeHtml(text(lang, step.titleId))}</h2>` : ""}
    ${richBlock(lang, step.descriptionId)}
    ${[step.image, ...(step.moreImages ?? [])].map((image) => newsImage(lang, image)).join("")}
  </section>`,
    )
    .join("\n  ");
  const faq = item.faq
    ? `<section>
    <h2>${escapeHtml(text(lang, item.faq.titleId))}</h2>
    ${item.faq.questions
      .map(
        (question) =>
          `<h3>${escapeHtml(text(lang, question.questionId))}</h3>${richBlock(lang, question.answerId)}`,
      )
      .join("\n    ")}
  </section>`
    : "";
  return `${staticHeader(lang)}
<main>
  <article>
    <h1>${escapeHtml(text(lang, item.titleId))}</h1>
    <p class="meta"><time datetime="${item.date}">${formatDate(lang, item.date)}</time>${
      item.superseded
        ? ` · ${escapeHtml(text(lang, "changelog.superseded"))}`
        : ""
    }</p>
    ${richBlock(lang, item.contentId)}
    ${item.images.map((image) => newsImage(lang, image)).join("")}
    ${steps}
    ${faq}
    ${item.closingId ? richBlock(lang, item.closingId) : ""}
  </article>
  <p><a href="${newsListPath(lang)}">← ${escapeHtml(text(lang, "changelog.page.title"))}</a></p>
</main>
${attributionFooter(lang)}`;
};

// --- Ajuda ---

const helpHowTo = (lang: LangsApp, help: HelpContent) => ({
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: help.title,
  description: help.description,
  inLanguage: lang,
  tool: [{ "@type": "HowToTool", name: SITE_NAME }],
  step: help.quickStart.steps.map((step, index) => ({
    "@type": "HowToStep",
    position: index + 1,
    text: plainText(step),
  })),
});

const helpFaq = (lang: LangsApp, help: HelpContent) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: lang,
  mainEntity: help.faq.questions.map((question) => ({
    "@type": "Question",
    name: question.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: question.answer.map(plainText).join(" "),
    },
  })),
});

/**
 * La vista de pàgina de l'ajuda, que no carrega l'app: el fragment de GA de la
 * plantilla (ja amb l'identificador i el mode que hi ha posat `vite build`) i
 * l'entrada `src/staticPageTracking.ts`, pel nom que li ha donat el build
 */
const analyticsTags = (template: string): string => {
  const ga = template.match(
    /<script>(?:(?!<\/script>)[\s\S])*googletagmanager[\s\S]*?<\/script>/,
  );
  if (!ga) throw new Error("No hi ha el fragment de GA a la plantilla");
  const manifest: unknown = JSON.parse(
    readFileSync(path.join(DIST, ".vite", "manifest.json"), "utf8"),
  );
  const entry =
    typeof manifest === "object" && manifest !== null
      ? (manifest as Record<string, { file?: unknown }>)[
          "src/staticPageTracking.ts"
        ]
      : undefined;
  if (typeof entry?.file !== "string")
    throw new Error(
      "El manifest de vite build no té src/staticPageTracking.ts",
    );
  return `${ga[0]}\n    <script type="module" src="/${entry.file}"></script>`;
};

const helpPage = (
  lang: LangsApp,
  help: HelpContent,
  analytics: string,
): string => {
  const head = headTags({
    lang,
    title: `${help.title} — ${SITE_NAME}`,
    description: help.description,
    path: helpPath(lang),
    alternates: helpLangs.map((helpLang) => ({
      lang: helpLang,
      path: helpPath(helpLang),
    })),
    structuredData: [helpHowTo(lang, help), helpFaq(lang, help)],
  });
  const toc = [
    ...help.sections.map((section) => ({
      id: section.id,
      title: section.title,
    })),
    { id: "preguntes", title: help.faq.title },
  ];
  const sections = help.sections
    .map(
      (
        section,
      ) => `<section id="${section.id}" aria-labelledby="${section.id}-title">
    <h2 id="${section.id}-title">${escapeHtml(section.title)}</h2>
    ${(section.paragraphs ?? []).map((paragraph) => `<p>${inlineHtml(paragraph)}</p>`).join("\n    ")}
    ${section.steps
      .map(
        (step) => `<h3>${escapeHtml(step.title)}</h3>
    ${step.paragraphs.map((paragraph) => `<p>${inlineHtml(paragraph)}</p>`).join("\n    ")}
    ${step.list ? `<ul>${step.list.map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</ul>` : ""}
    ${step.image ? newsImage(lang, step.image) : ""}`,
      )
      .join("\n    ")}
  </section>`,
    )
    .join("\n  ");
  const others = helpLangs.filter((helpLang) => helpLang !== lang);

  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="icon" href="/favicon.png">
    <title>${escapeHtml(help.title)} — ${SITE_NAME}</title>
    <meta name="description" content="${escapeHtml(help.description)}">
    ${head}
    <style>${staticCss(false)}</style>
    ${analytics}
  </head>
  <body class="static-page">
<a class="skip" href="#contingut">${escapeHtml(help.ui.skipLink)}</a>
${staticHeader(lang)}
<main id="contingut">
  <h1>${escapeHtml(help.title)}</h1>
  ${help.intro.map((paragraph) => `<p>${inlineHtml(paragraph)}</p>`).join("\n  ")}
  <p><a class="cta" href="/${lang}/create-sequence">${escapeHtml(help.ui.openApp)}</a></p>
  <section class="quick" aria-labelledby="quick-start">
    <h2 id="quick-start">${escapeHtml(help.quickStart.title)}</h2>
    <ol>${help.quickStart.steps.map((step) => `<li>${inlineHtml(step)}</li>`).join("")}</ol>
  </section>
  <nav class="toc" aria-labelledby="toc-title">
    <h2 id="toc-title">${escapeHtml(help.ui.contents)}</h2>
    <ol>${toc.map((entry) => `<li><a href="#${entry.id}">${escapeHtml(entry.title)}</a></li>`).join("")}</ol>
  </nav>
  ${sections}
  <section id="preguntes" aria-labelledby="preguntes-title">
    <h2 id="preguntes-title">${escapeHtml(help.faq.title)}</h2>
    ${help.faq.questions
      .map(
        (question) => `<h3>${escapeHtml(question.question)}</h3>
    ${question.answer.map((paragraph) => `<p>${inlineHtml(paragraph)}</p>`).join("\n    ")}`,
      )
      .join("\n    ")}
  </section>
</main>
<footer>
  ${
    others.length > 0
      ? `<p>${escapeHtml(help.ui.otherLanguages)} ${others
          .map(
            (other) =>
              `<a href="${helpPath(other)}" hreflang="${other}" lang="${other}">${LANGUAGE_NAMES[other]}</a>`,
          )
          .join(" · ")}</p>`
      : ""
  }
  <p>${inlineHtml(help.ui.attribution)}</p>
</footer>
  </body>
</html>
`;
};

// --- Sitemap ---

interface SitemapEntry {
  path: string;
  lastmod?: string;
  alternates?: { lang: LangsApp; path: string }[];
}

const sitemap = (
  entries: SitemapEntry[],
): string => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map(
    (entry) => `  <url>
    <loc>${absolute(entry.path)}</loc>${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ""}${(
      entry.alternates ?? []
    )
      .map(
        (alternate) =>
          `\n    <xhtml:link rel="alternate" hreflang="${alternate.lang}" href="${absolute(alternate.path)}"/>`,
      )
      .join("")}
  </url>`,
  )
  .join("\n")}
</urlset>
`;

// --- Fitxers per a models d'IA ---

const helpMarkdown = (lang: LangsApp, help: HelpContent): string =>
  [
    `# ${help.title}`,
    ...help.intro.map(inlineMarkdown),
    `## ${help.quickStart.title}`,
    help.quickStart.steps
      .map((step, index) => `${index + 1}. ${inlineMarkdown(step)}`)
      .join("\n"),
    ...help.sections.flatMap((section) => [
      `## ${section.title}`,
      ...(section.paragraphs ?? []).map(inlineMarkdown),
      ...section.steps.flatMap((step) => [
        `### ${step.title}`,
        ...step.paragraphs.map(inlineMarkdown),
        ...(step.list
          ? [step.list.map((item) => `- ${inlineMarkdown(item)}`).join("\n")]
          : []),
        ...(step.image
          ? [
              `![${text(lang, step.image.altId)}](${absolute(localizedNewsSrc(step.image.src, lang))})`,
            ]
          : []),
      ]),
    ]),
    `## ${help.faq.title}`,
    ...help.faq.questions.flatMap((question) => [
      `### ${question.question}`,
      ...question.answer.map(inlineMarkdown),
    ]),
    inlineMarkdown(help.ui.attribution),
  ].join("\n\n");

const llmsTxt = (): string => {
  const en = HELP.en;
  if (!en) throw new Error("Falta l'ajuda en anglès per a llms.txt");
  return `# ${SITE_NAME}

> ${SITE_NAME} is a free web app to create, print and share visual sequences of ARASAAC pictograms for augmentative and alternative communication (AAC). It runs in the browser, needs no account and is available in Catalan, Spanish, English, French and Italian.

Who it is for: teachers, speech and language therapists, occupational therapists, special education staff and families who prepare visual routines, task steps, visual schedules and social stories for people who use AAC.

Key facts:

- Free. No account needed: work is saved automatically in the browser. An optional free account saves documents in the cloud.
- Works on computers, tablets and phones.
- Pictograms come from ARASAAC (author: Sergio Palao; licence: CC BY-NC-SA; source: https://arasaac.org).
- App URL: ${SITE_URL}/ (editor: ${SITE_URL}/en/create-sequence; the first path segment is the interface language: ca, es, en, fr, it).

## How to use it

${en.quickStart.steps.map((step, index) => `${index + 1}. ${plainText(step)}`).join("\n")}

## Open a ready-made sequence from a link

You can send someone straight to a sequence that is already started. Build a link to the editor with these query parameters:

- \`steps\`: the steps, separated by \`|\`. Up to 20 steps of up to 60 characters each. For each step the app looks up the first matching ARASAAC pictogram (the person can change it).
- \`pictos\` (optional): exact ARASAAC pictogram IDs, comma-separated, in the same order as the steps. They take priority over the search. Find IDs at https://arasaac.org or with the ARASAAC API (https://api.arasaac.org/v1/pictograms/{locale}/search/{text}).
- \`title\` (optional): the sequence name.
- \`lang\` (optional): the language of the steps (an ARASAAC language code such as ca, es, en, fr, it, pt, de). It also picks the interface language when it is one of ca, es, en, fr, it.

Rules: nothing is saved automatically; the sequence is added to the document open in that browser (or fills it if it is empty), and the person reviews it and saves it. A step with no pictogram becomes a blank, editable card, and the app announces which steps had no match. URL-encode the values (UTF-8).

Examples:

- ${SITE_URL}/edit?lang=en&title=Morning&steps=Wake%20up|Wash%20face|Get%20dressed|Have%20breakfast
- ${SITE_URL}/edit?lang=ca&steps=Rentar-se%20les%20mans|Eixugar-se
- ${SITE_URL}/es/create-sequence?title=Manos&steps=Lavarse%20las%20manos|Secarse&pictos=<id1>,<id2> (replace <id1>, <id2> with real ARASAAC IDs)
- \`/edit\` redirects to \`/<lang>/create-sequence\` and keeps the parameters.

## The .saac file format

A \`.saac\` file is a SequenciAAC document: a JSON file with all its sequences, their pictograms (ARASAAC IDs, text and per-pictogram changes), the document style (font, borders, colours, numbering) and the page (paper size, orientation, layout). It opens with "Load" and looks the same on any device. A \`.saacstyle\` file stores only a style, to apply it to other documents.

## Docs

${helpLangs
  .map(
    (lang) =>
      `- [${HELP[lang]?.title ?? ""}](${absolute(helpPath(lang))}) (${LANGUAGE_NAMES[lang]})`,
  )
  .join("\n")}
- [What's new](${absolute(newsListPath("en"))}): release notes with screenshots, in five languages
- [Full help in Markdown](${absolute("/llms-full.txt")})
`;
};

// --- Escriptura ---

const EMPTY_ROOT = '<div id="root"></div>';
const NOINDEX = '  <meta name="robots" content="noindex, follow" />\n  ';

const write = (relative: string, content: string): void => {
  const file = path.join(DIST, relative);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
};

const main = (): void => {
  // La plantilla és l'`index.html` de `vite build`. Si el generador ja hi ha
  // passat, és a `app.html`, sense l'etiqueta `robots`
  const built = readFileSync(path.join(DIST, "index.html"), "utf8");
  const template = built.includes(EMPTY_ROOT)
    ? built
    : readFileSync(path.join(DIST, "app.html"), "utf8").replace(NOINDEX, "");
  if (!template.includes(EMPTY_ROOT))
    throw new Error("No hi ha la plantilla de vite build a dist/");

  const analytics = analyticsTags(template);

  // L'app per a totes les rutes sense fitxer propi: no s'indexa
  write("app.html", template.replace("</head>", `${NOINDEX}</head>`));

  const home = DEFAULT_LANGS_APP;
  write(
    "index.html",
    appPage(
      template,
      {
        lang: home,
        title: text(home, "seo.home.title"),
        description: text(home, "seo.home.description"),
        path: "/",
      },
      homeBody(home),
    ),
  );

  const entries: SitemapEntry[] = [{ path: "/" }];
  const newsAlternates = (slug?: string) =>
    LANGS_APP.map((lang) => ({
      lang,
      path: slug ? newsPath(lang, slug) : newsListPath(lang),
    }));

  for (const lang of LANGS_APP) {
    write(
      `${lang}/news/index.html`,
      appPage(
        template,
        {
          lang,
          title: `${text(lang, "changelog.page.title")} — ${SITE_NAME}`,
          description: text(lang, "seo.news.description"),
          path: newsListPath(lang),
          alternates: newsAlternates(),
        },
        newsListBody(lang),
      ),
    );
    entries.push({
      path: newsListPath(lang),
      lastmod: newsItems
        .map((item) => item.date)
        .sort()
        .at(-1),
      alternates: newsAlternates(),
    });

    for (const item of newsItems) {
      const title = text(lang, item.titleId);
      const description = text(lang, item.summaryId);
      const image = localizedNewsSrc(item.coverImage, lang);
      write(
        `${lang}/news/${item.slug}/index.html`,
        appPage(
          template,
          {
            lang,
            title: `${title} — ${SITE_NAME}`,
            description,
            path: newsPath(lang, item.slug),
            alternates: newsAlternates(item.slug),
            image,
            type: "article",
            structuredData: [
              {
                "@context": "https://schema.org",
                "@type": "BlogPosting",
                headline: title,
                description,
                datePublished: item.date,
                inLanguage: lang,
                image: absolute(image),
                url: absolute(newsPath(lang, item.slug)),
                author: organization,
                publisher: organization,
              },
            ],
          },
          newsBody(lang, item),
        ),
      );
      entries.push({
        path: newsPath(lang, item.slug),
        lastmod: item.date,
        alternates: newsAlternates(item.slug),
      });
    }
  }

  for (const lang of helpLangs) {
    const help = HELP[lang];
    if (!help) continue;
    write(`${lang}/help/index.html`, helpPage(lang, help, analytics));
    HELP_ALIASES.filter((alias) => alias.lang === lang).forEach(({ alias }) =>
      write(`${alias}/index.html`, helpPage(lang, help, analytics)),
    );
    entries.push({
      path: helpPath(lang),
      lastmod: HELP_UPDATED,
      alternates: helpLangs.map((helpLang) => ({
        lang: helpLang,
        path: helpPath(helpLang),
      })),
    });
  }

  write("sitemap.xml", sitemap(entries));
  write("llms.txt", llmsTxt());
  write(
    "llms-full.txt",
    helpLangs
      .map((lang) => {
        const help = HELP[lang];
        return help ? helpMarkdown(lang, help) : "";
      })
      .join("\n\n---\n\n") + "\n",
  );

  console.log(
    `seo: ${entries.length} pàgines al sitemap, ajuda en ${helpLangs.join(", ")}`,
  );
};

main();
