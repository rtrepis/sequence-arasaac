import { test, expect, devices, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  COVER,
  IMG_DIR,
  STEP,
  mockArasaac,
  phoneScreen,
  phoneShot,
  serveGoogleFonts,
  shot,
  waitNoSnackbar,
} from "./newsShot";
import {
  LOCALES,
  type Locale,
  gotoSection,
  gotoView,
  openDemo,
  t,
  useNewView,
  word,
} from "./demoDocument";

// Captures de la notícia «new-layout»: l'Edició i la Vista noves (V12 de
// `docs/plans/PLA-vista-nova.md`), el menú amb les seqüències, la capçalera, la
// barra de baix, la vista, el mòbil i la visita guiada. Una tanda per idioma,
// sobre el document de demostració (fixture 19).
//
// Executar amb el servidor de desenvolupament engegat:
//   npx playwright test e2e/screenshots/new-layout-focused.spec.ts

const NEWS_DIR = "new-layout";

test.use({ locale: "ca-ES", viewport: { width: 1280, height: 800 } });

const out = (locale: Locale, name: string): string =>
  `${NEWS_DIR}/${locale}/${name}.png`;

/** Tanca l'avís «Aquest document té el seu propi estil» */
const closeStyleNotice = async (page: Page, locale: Locale): Promise<void> => {
  await page
    .getByRole("button", {
      name: t(locale, "features.sequence.style.notice.close"),
    })
    .click();
  await waitNoSnackbar(page);
};

/** Una captura de tota la finestra */
const windowShot = async (page: Page, name: string): Promise<void> => {
  await page.mouse.move(1, 1);
  await page.screenshot({ path: path.join(IMG_DIR, name) });
};

for (const locale of LOCALES) {
  test(`new-layout (${locale}): captures de la notícia`, async ({
    page,
    browser,
  }) => {
    fs.mkdirSync(path.join(IMG_DIR, NEWS_DIR, locale), { recursive: true });
    await useNewView(page);
    await mockArasaac(page);
    await serveGoogleFonts(page);
    await openDemo(page, locale);
    // Un rètol d'ajuda que queda obert per on ha passat el ratolí taparia el
    // que s'ensenya
    await page.addStyleTag({
      content: ".MuiTooltip-popper { visibility: hidden !important; }",
    });
    await closeStyleNotice(page, locale);
    await page.waitForTimeout(500);

    // 1. L'edició sencera
    await windowShot(page, out(locale, "edicio"));

    // 2. El «⋯» d'una seqüència, al menú
    const name = word(locale, "Matí");
    await page
      .getByRole("button", {
        name: t(locale, "features.sequence.header.sequenceActions").replace(
          "{name}",
          name,
        ),
      })
      .click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await page.waitForTimeout(400);
    await shot(page, menu, out(locale, "sequencies"), { noCursor: true });
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();

    // 3. El botó d'estil de la capçalera obre la Galeria d'estils
    await page.getByTestId("sequence-style").click();
    const gallery = page.getByRole("dialog");
    await expect(gallery).toBeVisible();
    await page.waitForTimeout(600);
    await shot(page, gallery, out(locale, "galeria"), { noCursor: true });
    await page.keyboard.press("Escape");
    await expect(gallery).toBeHidden();

    // 4. La barra de baix, amb el «+» obert
    await page
      .getByTestId("edit-bottom-bar")
      .getByRole("button", {
        name: t(locale, "features.sequence.bottomBar.add"),
      })
      .click();
    const addMenu = page.getByRole("menu");
    await expect(addMenu).toBeVisible();
    await page.waitForTimeout(400);
    await shot(
      page,
      page.getByTestId("edit-bottom-bar"),
      out(locale, "afegeix"),
      {
        size: { width: 900, height: 300 },
        noCursor: true,
      },
    );
    await page.keyboard.press("Escape");
    await expect(addMenu).toBeHidden();

    // 5. La vista: el menú plegat, la columna a la dreta i les accions a baix
    await gotoView(page);
    await page.waitForTimeout(1200);
    await windowShot(page, out(locale, "vista"));

    // 6. La visita guiada, des del menú, al pas del menú
    await gotoSection(page, "create-sequence");
    await expect(page.getByTestId("edit-bottom-bar")).toBeVisible();
    await page.waitForTimeout(800);
    await page
      .getByRole("button", { name: t(locale, "features.guidedTour.menuEntry") })
      .click();
    const tour = page.getByRole("dialog", {
      name: t(locale, "features.guidedTour.name"),
    });
    await expect(tour).toBeVisible();
    await tour
      .getByRole("button", { name: t(locale, "features.guidedTour.next") })
      .click();
    await expect(tour).toContainText(
      t(locale, "features.guidedTour.edit.menu.title"),
    );
    await page.waitForTimeout(500);
    await windowShot(page, out(locale, "visita"));
    // La portada: el menú il·luminat i la targeta del pas
    await page.screenshot({
      path: path.join(IMG_DIR, out(locale, "portada")),
      clip: { x: 0, y: 255, width: COVER.width, height: COVER.height },
    });
    await page.keyboard.press("Escape");

    // 7. Al mòbil: l'edició i la vista, dins del marc de telèfon
    const { defaultBrowserType: _browser, ...pixel } = devices["Pixel 7"];
    const context = await browser.newContext({ ...pixel, locale: "ca-ES" });
    const phone = await context.newPage();
    await useNewView(phone);
    await mockArasaac(phone);
    await serveGoogleFonts(phone);
    await openDemo(phone, locale);
    // El toc emulat deixa oberts els rètols d'ajuda, cosa que amb el dit de
    // debò no passa: és soroll de l'entorn de proves
    await phone.addStyleTag({
      content: ".MuiTooltip-popper { visibility: hidden !important; }",
    });
    await closeStyleNotice(phone, locale);
    await phone.waitForTimeout(500);
    const edit = await phoneScreen(phone);
    await gotoView(phone);
    await phone.waitForTimeout(1200);
    const view = await phoneScreen(phone);
    await phoneShot(page, [edit, view], out(locale, "mobil"), STEP);
    await context.close();
  });
}
