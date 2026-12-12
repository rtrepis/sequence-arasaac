import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { COVER, IMG_DIR, mockArasaac, shot, waitNoSnackbar } from "./newsShot";
import { LOCALES, type Locale, openDemo, t, useNewView } from "./demoDocument";

// Captures de la notícia «search-order»: on és l'ajust (el menú de
// Configuracions, entrada «Usuari») i l'ajust «Ordre de la cerca» amb
// «Esquemàtics» triat. Una tanda per idioma, sobre el document de demostració.
//
// No s'hi ensenyen resultats de cerca: els pictogrames que el repositori
// serveix sense xarxa no tenen parelles esquemàtic/descriptiu de la mateixa
// paraula, i una captura amb la xarxa d'ARASAAC canviaria cada vegada.
//
// Les captures són les de la release, que surt amb els comptes apagats: el
// menú no hi ha de portar «Vocabulari personal» ni «Inicia sessió».
// Executar amb el servidor de desenvolupament engegat així:
//   VITE_ACCOUNTS_ENABLED=false npx vite
//   npx playwright test e2e/screenshots/search-order-focused.spec.ts

const NEWS_DIR = "search-order";

test.use({ viewport: { width: 1280, height: 800 } });

// L'idioma del navegador, el de cada versió: l'idioma de cerca, que surt a la
// captura just a sobre de l'ajust, el pren d'aquí la primera vegada
const BROWSER_LOCALE: Record<Locale, string> = {
  ca: "ca-ES",
  es: "es-ES",
  en: "en-GB",
  fr: "fr-FR",
  it: "it-IT",
};

const out = (locale: Locale, name: string): string =>
  `${NEWS_DIR}/${locale}/${name}.png`;

for (const locale of LOCALES) {
  test.describe(locale, () => {
    test.use({ locale: BROWSER_LOCALE[locale] });
    test(`search-order (${locale}): captures de la notícia`, async ({
      page,
    }) => {
      fs.mkdirSync(path.join(IMG_DIR, NEWS_DIR, locale), { recursive: true });
      await useNewView(page);
      await mockArasaac(page);
      await openDemo(page, locale);
      await waitNoSnackbar(page);

      // 1. El botó de Configuracions, al peu del menú lateral, amb el menú obert
      const settingsLabel = t(
        locale,
        "components.defaultSettings.settings.title",
      );
      await page
        .getByRole("button", { name: settingsLabel, exact: true })
        .first()
        .click();
      const menu = page.getByRole("menu");
      await expect(menu).toBeVisible();
      const userItem = menu.getByRole("menuitem", {
        name: t(locale, "components.defaultSettings.tab.user"),
      });
      await userItem.hover();
      await page.waitForTimeout(400);
      // El cursor, damunt de «Usuari»
      const menuBox = await menu.boundingBox();
      const itemBox = await userItem.boundingBox();
      if (!menuBox || !itemBox) throw new Error("Menú no trobat per al cursor");
      await shot(page, menu, out(locale, "menu"), {
        size: { width: 700, height: 420 },
        mouseOffset: {
          x: itemBox.x + 60 - (menuBox.x + menuBox.width / 2),
          y: itemBox.y + itemBox.height / 2 - (menuBox.y + menuBox.height / 2),
        },
      });
      await userItem.click();

      // 2. L'ajust, al panell «Usuari», amb «Esquemàtics» triat
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const group = dialog.getByRole("group", {
        name: t(locale, "components.settingCardSearchOrder.ariaLabel"),
      });
      await group.scrollIntoViewIfNeeded();
      const schematic = group.getByRole("button", {
        name: t(locale, "components.settingCardSearchOrder.schematicFirst"),
      });
      await schematic.click();
      await page.waitForTimeout(500);
      // La fila sencera: el títol, els tres botons i l'explicació de sota
      const row = group.locator("xpath=../..");
      await shot(page, row, out(locale, "ajust"), {
        size: { width: 700, height: 360 },
        mouseOffset: await (async () => {
          const a = await row.boundingBox();
          const b = await schematic.boundingBox();
          if (!a || !b) throw new Error("Element no trobat per al cursor");
          return {
            // A la vora dreta del botó, a dalt: el cursor no ha de tapar ni el
            // nom de l'opció ni l'explicació de sota
            x: b.x + b.width - 8 - (a.x + a.width / 2),
            y: b.y + 10 - (a.y + a.height / 2),
          };
        })(),
      });
      await shot(page, row, out(locale, "portada"), {
        size: COVER,
        highlight: true,
        noCursor: true,
      });
    });
  });
}
