import { test, expect, devices, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { DEVICE_SCALE, OUT_DIR, POST, postShot, type ShotLocale } from "./linkedinShot";
import {
  IMG_DIR,
  mockArasaac,
  phoneScreen,
  phoneShot,
  serveGoogleFonts,
  waitNoSnackbar,
} from "../screenshots/newsShot";
import {
  gotoView,
  openDemo,
  t,
  useNewView,
  word,
} from "../screenshots/demoDocument";

// Captures per a les publicacions de LinkedIn de la versió 2.5.0, en castellà i
// anglès, sobre el document de demostració de Novetats. Els textos són a
// `publicacions-2.5.0.md`, i les imatges, a `img/<idioma>/2.5.0-*.png`.
//
// Executar amb el servidor engegat com la release, amb els comptes apagats:
//   VITE_ACCOUNTS_ENABLED=false npx vite
//   npx playwright test e2e/linkedin/linkedin-2.5.0.spec.ts

const LOCALES: ShotLocale[] = ["es", "en"];
const BROWSER_LOCALE: Record<ShotLocale, string> = { es: "es-ES", en: "en-GB" };

/** Obre la demostració amb la vista nova, sense avisos ni rètols d'ajuda */
const openClean = async (page: Page, locale: ShotLocale): Promise<void> => {
  await useNewView(page);
  await mockArasaac(page);
  await serveGoogleFonts(page);
  await openDemo(page, locale);
  await page.addStyleTag({
    content: ".MuiTooltip-popper { visibility: hidden !important; }",
  });
  await page
    .getByRole("button", {
      name: t(locale, "features.sequence.style.notice.close"),
    })
    .click();
  await waitNoSnackbar(page);
  await page.waitForTimeout(500);
};

const scrollToPage = async (page: Page, index: number): Promise<void> => {
  await page
    .locator(`#view-page-${index}`)
    .evaluate((element) => element.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(500);
};

for (const locale of LOCALES) {
  test.describe(`linkedin 2.5.0 ${locale}`, () => {
    test.use({
      locale: BROWSER_LOCALE[locale],
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: DEVICE_SCALE,
    });

    test("1-edicio", async ({ page, browser }) => {
      await openClean(page, locale);
      await page.mouse.move(1, 1);
      await postShot(
        browser,
        page,
        page.locator("body"),
        locale,
        "2.5.0-1-edicio.png",
        { width: 1280, height: 900 },
      );
    });

    test("2-pagines", async ({ page, browser }) => {
      await openClean(page, locale);
      await gotoView(page);
      // La pàgina lliure: un rètol a dalt i dues seqüències, cada una al seu lloc
      await scrollToPage(page, 2);
      await page.mouse.move(1, 1);
      await postShot(
        browser,
        page,
        page.locator("#view-page-frame-2"),
        locale,
        "2.5.0-2-pagines.png",
        { width: 820, height: 560 },
      );
    });

    test("3-estils", async ({ page, browser }) => {
      await openClean(page, locale);
      await page.getByTestId("sequence-style").click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.waitForTimeout(600);
      await page.mouse.move(1, 1);
      await postShot(
        browser,
        page,
        page.locator(".MuiDialog-paper"),
        locale,
        "2.5.0-3-estils.png",
        { width: 640, height: 600 },
      );
    });

    test("4-mobil", async ({ page, browser }) => {
      const { defaultBrowserType: _browser, ...pixel } = devices["Pixel 7"];
      const context = await browser.newContext({
        ...pixel,
        locale: BROWSER_LOCALE[locale],
      });
      const phone = await context.newPage();
      await openClean(phone, locale);
      const edit = await phoneScreen(phone);
      await gotoView(phone);
      await phone.waitForTimeout(1200);
      const block = phone
        .getByTestId("view-sheet-area")
        .getByRole("button", { name: new RegExp(`^${word(locale, "Matí")}, `) })
        .first();
      await block.tap();
      await expect(
        phone.getByRole("region", {
          name: t(locale, "pages.viewSequence.mobile.settings"),
        }),
      ).toHaveAttribute("data-snap", "half");
      await phone.waitForTimeout(700);
      const view = await phoneScreen(phone);
      const file = path.join(OUT_DIR, locale, "2.5.0-4-mobil.png");
      fs.mkdirSync(path.dirname(file), { recursive: true });
      // `phoneShot` pinta a doble densitat: la meitat de la mida de publicació
      await phoneShot(page, [edit, view], path.relative(IMG_DIR, file), {
        width: POST.width / 2,
        height: POST.height / 2,
      });
      await context.close();
    });

    test("5-presenta", async ({ page, browser }) => {
      await page.addInitScript(() => {
        Object.defineProperty(Screen.prototype, "width", { get: () => 1920 });
        Object.defineProperty(Screen.prototype, "height", { get: () => 1080 });
      });
      // Finestra baixa: el full i el botó «Presenta» surten de costat
      await page.setViewportSize({ width: 1200, height: 700 });
      await openClean(page, locale);
      await gotoView(page);
      const aside = page.getByTestId("view-settings-aside");
      const size = aside.getByRole("combobox", {
        name: t(locale, "pages.viewSequence.pageSize.label"),
      });
      if (!(await size.isVisible()))
        await aside
          .getByRole("button", {
            name: new RegExp(
              `^${t(locale, "pages.viewSequence.levels.document")}`,
            ),
          })
          .first()
          .click();
      await size.click();
      await page
        .getByRole("option", {
          name: t(locale, "pages.viewSequence.fullScreen.label"),
          exact: true,
        })
        .click();
      await waitNoSnackbar(page);
      await page.mouse.move(1, 1);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(800);
      // La pàgina lliure amb la forma de la pantalla i, a baix, «Presenta»
      await scrollToPage(page, 2);
      await postShot(
        browser,
        page,
        page.getByTestId("view-actions-bar"),
        locale,
        "2.5.0-5-presenta.png",
        { width: 780, height: 700 },
      );
    });

    test("6-ordre-cerca", async ({ page, browser }) => {
      await openClean(page, locale);
      await page
        .getByRole("button", {
          name: t(locale, "components.defaultSettings.settings.title"),
          exact: true,
        })
        .first()
        .click();
      await page
        .getByRole("menuitem", {
          name: t(locale, "components.defaultSettings.tab.user"),
        })
        .click();
      const group = page.getByRole("dialog").getByRole("group", {
        name: t(locale, "components.settingCardSearchOrder.ariaLabel"),
      });
      await group
        .getByRole("button", {
          name: t(locale, "components.settingCardSearchOrder.schematicFirst"),
        })
        .click();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(600);
      await postShot(
        browser,
        page,
        group.locator("xpath=../.."),
        locale,
        "2.5.0-6-ordre-cerca.png",
        { width: 598, height: 236 },
      );
    });
  });
}
