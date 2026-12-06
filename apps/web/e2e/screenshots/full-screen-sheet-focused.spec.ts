import { test, expect, type Locator } from "@playwright/test";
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
} from "./demoDocument";

// Captures de la notícia «full-screen-sheet» (N-4 de `docs/plans/PLA-noticies.md`):
// l'interruptor «Pantalla sencera», el full amb la forma de la pantalla i la
// pantalla completa, que ara només hi és amb la pantalla sencera. Tots dos, a
// la barra de baix de la vista nova. Una tanda
// per idioma, sobre el document de demostració (fixture 19).
//
// Executar amb el servidor de desenvolupament engegat:
//   npx playwright test e2e/screenshots/full-screen-sheet-focused.spec.ts

const NEWS_DIR = "full-screen-sheet";

test.use({ locale: "ca-ES", viewport: { width: 1280, height: 800 } });

const out = (locale: Locale, name: string): string =>
  `${NEWS_DIR}/${locale}/${name}.png`;

/** On ha d'anar el cursor, des del centre de `from`, per caure damunt de `to` */
const offsetTo = async (
  from: Locator,
  to: Locator,
  dx = 0,
  dy = 0,
): Promise<{ x: number; y: number }> => {
  const a = await from.boundingBox();
  const b = await to.boundingBox();
  if (!a || !b) throw new Error("Element no trobat per al cursor");
  return {
    x: b.x + b.width / 2 + dx - (a.x + a.width / 2),
    y: b.y + b.height / 2 + dy - (a.y + a.height / 2),
  };
};

for (const locale of LOCALES) {
  test(`full-screen-sheet (${locale}): captures de la notícia`, async ({
    page,
  }) => {
    fs.mkdirSync(path.join(IMG_DIR, NEWS_DIR, locale), { recursive: true });
    // Una pantalla de 16:9, la més habitual: Chromium sense cap no fa cas de
    // l'opció `screen` de Playwright, i es canvia `window.screen` a mà
    await page.addInitScript(() => {
      Object.defineProperty(Screen.prototype, "width", { get: () => 1920 });
      Object.defineProperty(Screen.prototype, "height", { get: () => 1080 });
    });
    await useNewView(page);
    await mockArasaac(page);
    await serveGoogleFonts(page);
    await openDemo(page, locale);
    await gotoView(page);
    await page
      .getByRole("button", {
        name: t(locale, "features.sequence.style.notice.close"),
      })
      .click();
    await waitNoSnackbar(page);

    // 1. L'interruptor, a la barra de baix de la vista: la captura va
    // centrada a la barra, i el cursor, damunt de l'interruptor
    const bar = page.getByTestId("view-actions-bar");
    const fullSheet = bar.getByRole("checkbox", {
      name: t(locale, "pages.viewSequence.fullScreen.label"),
    });
    await fullSheet.check();
    await waitNoSnackbar(page);
    await page.waitForTimeout(800);
    const onSwitch = await offsetTo(bar, fullSheet, 6, 6);
    // L'ajuda de l'interruptor surt en aturar-s'hi el ratolí
    await fullSheet.hover();
    await page.waitForTimeout(1200);
    await shot(page, bar, out(locale, "interruptor"), {
      size: { width: 900, height: 300 },
      mouseOffset: onSwitch,
    });
    await shot(page, bar, out(locale, "portada"), {
      size: COVER,
      highlight: true,
      mouseOffset: onSwitch,
    });
    // El rètol d'ajuda de l'interruptor no ha de sortir a les captures que venen
    await page.mouse.move(1, 1);
    await page.waitForTimeout(400);

    // 2. El full pren la forma de la pantalla: la pàgina lliure, amb els blocs
    await page
      .locator("#view-page-2")
      .evaluate((element) => element.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(500);
    await shot(page, page.locator("#view-page-frame-2"), out(locale, "full"), {
      size: { width: 900, height: 560 },
      noCursor: true,
    });

    // 3. La pantalla completa, amb el botó de la barra de baix. Comença per la
    // pàgina que es mira: la primera
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    const button = bar.getByRole("button", {
      name: t(locale, "pages.viewSequence.tooltip.fullscreen"),
    });
    await shot(page, bar, out(locale, "boto"), {
      size: { width: 900, height: 300 },
      mouseOffset: await offsetTo(bar, button, 4, 6),
    });
    await button.click();
    await expect
      .poll(() => page.evaluate(() => document.fullscreenElement?.id ?? ""))
      .toBe("view-pages");
    // A la pàgina lliure, amb el rètol: la fletxa de la vora, des del teclat
    const next = page.getByRole("button", {
      name: t(locale, "features.freeLayout.page.nextPage"),
    });
    for (let turn = 0; turn < 2; turn++) {
      await next.press("Enter");
      await page.waitForTimeout(700);
    }
    await page.mouse.move(640, 790);
    await page.waitForTimeout(2500);
    await page.screenshot({
      path: path.join(IMG_DIR, out(locale, "pantalla-completa")),
    });
    await page.keyboard.press("Escape");
  });
}
