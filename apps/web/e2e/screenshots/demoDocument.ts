import { expect, type Page } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// El document de demostració de les notícies de pàgines (N-1), el meu estil
// (N-2), la vista al mòbil (N-3) i la pantalla sencera (N-4): la fixture
// `19-demostracio-noticies.saac`, la mateixa per a totes (D4 de
// `docs/plans/PLA-noticies.md`). El contingut del document no es tradueix a l'app,
// però cada versió de la notícia l'ha d'ensenyar en el seu idioma: aquí se'n
// tradueixen els títols, les paraules i el rètol abans d'obrir-lo.

export const LOCALES = ["ca", "es", "en", "fr", "it"] as const;
export type Locale = (typeof LOCALES)[number];

const FIXTURE = path.join(
  process.cwd(),
  "test/fixtures/saac/19-demostracio-noticies.saac",
);

const messages = Object.fromEntries(
  LOCALES.map((locale) => [
    locale,
    JSON.parse(
      fs.readFileSync(
        path.join(
          process.cwd(),
          "../../packages/i18n/messages/app",
          `${locale}.json`,
        ),
        "utf8",
      ),
    ) as Record<string, string | { message: string }>,
  ]),
) as Record<Locale, Record<string, string | { message: string }>>;

/** El text real de l'app, en aquest idioma */
export const t = (locale: Locale, key: string): string => {
  // El català porta text i descripció; els altres idiomes, només el text
  const entry = messages[locale][key];
  if (entry === undefined) throw new Error(`Clau no trobada: ${key}`);
  return typeof entry === "string" ? entry : entry.message;
};

// Les paraules del document, del català a cada idioma
const WORDS: Record<string, Record<Locale, string>> = {
  Dissabte: { ca: "Dissabte", es: "Sábado", en: "Saturday", fr: "Samedi", it: "Sabato" },
  Matí: { ca: "Matí", es: "Mañana", en: "Morning", fr: "Matin", it: "Mattina" },
  Pati: { ca: "Pati", es: "Patio", en: "Playground", fr: "Récré", it: "Cortile" },
  Piscina: { ca: "Piscina", es: "Piscina", en: "Pool", fr: "Piscine", it: "Piscina" },
  dormir: { ca: "dormir", es: "dormir", en: "sleep", fr: "dormir", it: "dormire" },
  menjar: { ca: "menjar", es: "comer", en: "eat", fr: "manger", it: "mangiare" },
  beure: { ca: "beure", es: "beber", en: "drink", fr: "boire", it: "bere" },
  córrer: { ca: "córrer", es: "correr", en: "run", fr: "courir", it: "correre" },
  saltar: { ca: "saltar", es: "saltar", en: "jump", fr: "sauter", it: "saltare" },
  nedar: { ca: "nedar", es: "nadar", en: "swim", fr: "nager", it: "nuotare" },
  Nit: { ca: "Nit", es: "Noche", en: "Night", fr: "Nuit", it: "Notte" },
};

/** Una paraula del document, en aquest idioma */
export const word = (locale: Locale, catalan: string): string =>
  WORDS[catalan]?.[locale] ?? catalan;

interface DemoPictogram {
  word: string;
}
interface DemoSequence {
  title: string;
  pictograms: DemoPictogram[];
}
interface DemoBlock {
  kind: string;
  text?: string;
}
interface DemoFilePictogram extends DemoPictogram {
  id: string;
  category: string;
  cross: boolean;
  image: Record<string, unknown>;
}
export interface DemoFile {
  meta: { title: string };
  page: { sheets: { blocks: DemoBlock[] }[] } & Record<string, unknown>;
  sequences: (DemoSequence & { id?: string })[];
}

const pictogram = (id: string, catalan: string, image: number): DemoFilePictogram => ({
  id,
  word: catalan,
  category: "verb",
  cross: false,
  image: {
    source: "arasaac",
    id: image,
    alternatives: [image],
    variants: ["skin", "hair", "color"],
  },
});

/**
 * Afegeix al document una seqüència que no és a cap pàgina («Nit»), per
 * ensenyar «Sense col·locar». Va abans de traduir: les paraules en català.
 */
export const withUnplaced = (document: DemoFile): void => {
  document.sequences.push({
    id: "seq_nit",
    title: "Nit",
    pictograms: [pictogram("p_8", "menjar", 2349), pictogram("p_9", "dormir", 6479)],
  });
};

/**
 * El document en aquest idioma. `edit` en permet retocar una còpia abans de
 * traduir-la (una notícia que necessita el document en pantalla sencera, per
 * exemple): les paraules que hi afegeixi, en català.
 */
export const demoDocument = (
  locale: Locale,
  edit: (document: DemoFile) => void = () => undefined,
): string => {
  const document = JSON.parse(fs.readFileSync(FIXTURE, "utf8")) as DemoFile;
  edit(document);
  document.meta.title = word(locale, document.meta.title);
  document.sequences.forEach((sequence) => {
    sequence.title = word(locale, sequence.title);
    sequence.pictograms.forEach((pictogram) => {
      pictogram.word = word(locale, pictogram.word);
    });
  });
  document.page.sheets.forEach((sheet) =>
    sheet.blocks.forEach((block) => {
      if (block.kind === "text" && block.text)
        block.text = word(locale, block.text);
    }),
  );
  // Fora de la carpeta del test: amb accents a la ruta, el selector de
  // fitxers no rebia el fitxer
  const file = path.join(os.tmpdir(), `sequenciaac-demo-${locale}.saac`);
  fs.writeFileSync(file, JSON.stringify(document));
  return file;
};

/**
 * Obre el document de demostració a l'editor, en aquest idioma, i espera que
 * marxi l'avís de «Fitxer carregat».
 */
export const openDemo = async (
  page: Page,
  locale: Locale,
  edit?: (document: DemoFile) => void,
): Promise<void> => {
  await page.goto(`/${locale}/create-sequence`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles(demoDocument(locale, edit));
  await expect(page.locator(".MuiSnackbar-root")).toHaveCount(1, {
    timeout: 15000,
  });
  await expect(page.locator(".MuiSnackbar-root")).toHaveCount(0, {
    timeout: 15000,
  });
};

/**
 * Les captures de la release ensenyen la vista nova, la de per defecte, sense
 * la visita guiada al davant (el `storageState` de les proves fixa la d'abans
 * i la dona per vista). Va abans d'`openDemo`.
 */
export const useNewView = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    localStorage.setItem("editLayout", "new");
    localStorage.setItem("guidedTourSeen", JSON.stringify(["edit", "view"]));
  });
};

/**
 * Va a l'edició o a la vista sense recarregar la pàgina, com ho fa el menú:
 * a la vista nova l'entrada és un botó del menú lateral, que al mòbil és
 * tancat. El router escolta `popstate`.
 */
export const gotoSection = async (
  page: Page,
  section: "create-sequence" | "view-sequence",
): Promise<void> => {
  await page.evaluate((target) => {
    const path = window.location.pathname.replace(
      /(create|view)-sequence$/,
      target,
    );
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, section);
};

/** Va a la vista des de l'editor i espera el primer full. */
export const gotoView = async (page: Page): Promise<void> => {
  const link = page.locator('a[href$="view-sequence"]');
  if ((await link.count()) > 0) await link.first().click();
  else await gotoSection(page, "view-sequence");
  await expect(page.locator("#view-page-frame-0")).toBeVisible();
};
