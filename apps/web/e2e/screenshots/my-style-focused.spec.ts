import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  COVER,
  IMG_DIR,
  mockArasaac,
  serveGoogleFonts,
  shot,
  waitNoSnackbar,
} from "./newsShot";
import {
  LOCALES,
  type Locale,
  gotoView,
  openDemo,
  t,
  useNewView,
  word,
} from "./demoDocument";

// Captures de la notícia «my-style» (N-2 de `docs/plans/PLA-noticies.md`,
// reescrita amb el pas 13 de `docs/plans/PLA-estils.md`): la Galeria d'estils
// d'una seqüència, El meu estil a la configuració i l'estil d'un sol bloc a la
// vista. Una tanda per idioma, sobre el document de demostració (fixture 19),
// amb la vista nova.
//
// Executar amb el servidor de desenvolupament engegat:
//   npx playwright test e2e/screenshots/my-style-focused.spec.ts

const NEWS_DIR = "my-style";

test.use({ locale: "ca-ES", viewport: { width: 1280, height: 900 } });

const out = (locale: Locale, name: string): string =>
  `${NEWS_DIR}/${locale}/${name}.png`;

/** Tria un estil de la galeria oberta, pel nom */
const chooseStyle = async (
  page: Page,
  locale: Locale,
  key: string,
): Promise<void> => {
  const gallery = page.getByRole("dialog", {
    name: t(locale, "features.sequence.styleGallery.title"),
  });
  await gallery
    .getByRole("button", { name: t(locale, key), exact: true })
    .click();
  await expect(gallery).toBeHidden();
  await waitNoSnackbar(page);
};

for (const locale of LOCALES) {
  test(`my-style (${locale}): captures de la notícia`, async ({ page }) => {
    fs.mkdirSync(path.join(IMG_DIR, NEWS_DIR, locale), { recursive: true });
    await useNewView(page);
    await mockArasaac(page);
    await serveGoogleFonts(page);
    await openDemo(page, locale);
    await page
      .getByRole("button", {
        name: t(locale, "features.sequence.style.notice.close"),
      })
      .click();
    await waitNoSnackbar(page);

    // 1. La Galeria d'estils de la seqüència, des del botó de la capçalera
    const styleButton = page.getByTestId("sequence-style");
    await styleButton.click();
    const gallery = page.getByRole("dialog", {
      name: t(locale, "features.sequence.styleGallery.title"),
    });
    await expect(gallery).toBeVisible();
    await page.waitForTimeout(600);
    await shot(page, gallery, out(locale, "galeria"), { noCursor: true });
    // La seqüència «Matí», per retallar
    await chooseStyle(
      page,
      locale,
      "features.sequence.styleGallery.appStyle.toCut",
    );
    await page.mouse.move(1, 1);
    await page.waitForTimeout(500);
    await shot(
      page,
      page.locator('[data-testid="card-pictogram"]').nth(1),
      out(locale, "sequencia"),
      { size: { width: 600, height: 360 }, noCursor: true },
    );

    // 2. El meu estil, a les Configuracions del menú
    await page
      .getByRole("button", {
        name: t(locale, "components.defaultSettings.settings.title"),
        exact: true,
      })
      .click();
    await page
      .getByRole("menuitem", {
        name: t(locale, "components.defaultSettings.tab.pictograms"),
      })
      .click();
    const settings = page.getByRole("dialog");
    await expect(settings).toBeVisible();
    await page.waitForTimeout(900);
    await page.screenshot({
      path: path.join(IMG_DIR, out(locale, "configuracio")),
    });
    await page.keyboard.press("Escape");
    await expect(settings).toBeHidden();

    // 3. A la vista, un sol bloc amb un altre estil: «Piscina», a la pàgina
    // lliure, amb la Clau Fitzgerald
    await gotoView(page);
    await page
      .locator("#view-page-2")
      .evaluate((element) => element.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(500);
    await page
      .locator("#view-page-2")
      .getByRole("button", {
        name: new RegExp(`^${word(locale, "Piscina")}, `),
      })
      .click();
    await page
      .getByRole("button", {
        name: t(locale, "features.freeLayout.levels.blockStyleChange"),
      })
      .click();
    await chooseStyle(
      page,
      locale,
      "features.sequence.styleGallery.appStyle.categoryColor",
    );
    await page.mouse.move(1, 1);
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(IMG_DIR, out(locale, "bloc")) });
    // La portada: la pàgina amb dos estils, a la proporció de les portades
    const width = 833;
    await page.screenshot({
      path: path.join(IMG_DIR, out(locale, "portada")),
      clip: {
        x: 70,
        y: 320,
        width,
        height: Math.round((width * COVER.height) / COVER.width),
      },
    });
  });
}
