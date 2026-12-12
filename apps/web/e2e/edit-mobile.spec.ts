import { test, expect, devices, type Page } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

// L'edició al mòbil (pla dels estils, pas 8; proves de §10.5): una seqüència
// per pantalla, sense pestanyes. Al mòbil la vista és sempre la nova
// (`AppShell`): les seqüències es trien al menú lateral, que s'obre amb la
// pestanya de la vora, i cadascuna hi té el seu «⋯»; la cerca és a baix i puja
// amb el teclat (D22). Objectius tàctils de 44 px.

const FIXTURE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "test",
  "fixtures",
  "saac",
  "20-estil-de-sequencia.saac",
);

const { defaultBrowserType: _browser, ...pixel } = devices["Pixel 7"];
test.use({ ...pixel, locale: "ca-ES" });

test.beforeEach(async ({ page }) => {
  await page.route("https://fonts.googleapis.com/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/css", body: "" }),
  );
  await page.route("https://fonts.gstatic.com/**", (route) => route.abort());
  await page.route("https://**.arasaac.org/**", (route) => route.abort());
});

/** Obre la fixture 20: «Matí», «Sequence 2» (sense nom) i «Nit». */
const open = async (page: Page): Promise<void> => {
  await page.goto("/ca/create-sequence", { waitUntil: "domcontentloaded" });
  await page.locator('input[type="file"]').first().setInputFiles(FIXTURE);
  await expect(page.getByText("Fitxer carregat correctament")).toBeVisible();
};

const heading = (page: Page) =>
  page.getByTestId("sequence-header").getByRole("heading");

test("sense pestanyes ni comptador: la capçalera, la graella i la cerca a baix", async ({
  page,
}) => {
  await open(page);
  await expect(heading(page)).toHaveText("Matí");
  await expect(
    page.getByRole("tablist", { name: "Número de seqüència" }),
  ).toHaveCount(0);
  await expect(page.getByText("Pictogrames:")).toHaveCount(0);
  const bar = page.getByTestId("edit-bottom-bar");
  await expect(
    bar.getByRole("combobox", { name: /Cerca màgica/ }),
  ).toBeVisible();
  // La cerca s'asseu damunt de la barra de baix (Edició, Vista i l'estat), que
  // és a baix de tot
  const box = (await bar.boundingBox())!;
  const nav = (await page.getByTestId("mobile-nav-bar").boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(Math.round(box.y + box.height)).toBe(Math.round(nav.y));
  expect(Math.round(nav.y + nav.height)).toBe(viewport.height);
});

test("la barra de baix porta a la vista i a l'edició, i hi viu el botó d'estat", async ({
  page,
}) => {
  await open(page);
  const nav = page.getByRole("navigation", { name: "Edició i vista" });
  const edit = nav.getByRole("link", { name: "Edició" });
  const view = nav.getByRole("link", { name: "Vista" });
  await expect(edit).toHaveAttribute("aria-current", "page");
  await expect(view).not.toHaveAttribute("aria-current", "page");

  // Un sol botó d'estat, i és a la barra: el que sura al racó no hi és
  const status = page.getByRole("button", { name: /^On es desa la feina/ });
  await expect(status).toHaveCount(1);
  await expect(
    nav.getByRole("button", { name: /^On es desa la feina/ }),
  ).toBeVisible();

  // Diana tàctil dels dos destins
  for (const link of [edit, view]) {
    const box = (await link.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
  }

  await view.click();
  await expect(page).toHaveURL(/\/view-sequence/);
  await expect(view).toHaveAttribute("aria-current", "page");
  // A la vista, el panell d'ajustos plegat s'asseu damunt de la barra
  const sheet = page.locator("[role=region][data-snap]");
  await expect(sheet).toHaveAttribute("data-snap", "collapsed");
  const navBox = (await nav.boundingBox())!;
  const header = (await page
    .getByTestId("app-bottom-sheet-header")
    .boundingBox())!;
  expect(Math.round(header.y + header.height)).toBeLessThanOrEqual(
    Math.round(navBox.y),
  );

  await edit.click();
  await expect(page).toHaveURL(/\/create-sequence/);
});

/** Obre el menú lateral amb la pestanya de la vora de la pantalla */
const openSidebar = async (page: Page) => {
  await page.getByRole("button", { name: "Desplega el menú" }).click();
  return page.getByRole("list", { name: "Seqüències del document" });
};

test("les seqüències es trien al menú lateral, que s'obre amb la pestanya", async ({
  page,
}) => {
  await open(page);
  // Sense barra de dalt ni logotip
  await expect(
    page.getByRole("button", { name: "Menú principal" }),
  ).toHaveCount(0);
  const list = await openSidebar(page);
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await list.getByRole("button", { name: /^Nit/ }).click();
  await expect(heading(page)).toHaveText("Nit");
  // Triar-ne una tanca el menú
  await expect(list).toBeHidden();
});

test("el «⋯» de cada seqüència és al menú lateral, i no a la capçalera", async ({
  page,
}) => {
  await open(page);
  await expect(
    page.getByTestId("sequence-header").getByRole("button", {
      name: /^Accions de/,
    }),
  ).toHaveCount(0);
  const list = await openSidebar(page);
  await list.getByRole("button", { name: /^Accions de «Matí»/ }).click();
  await expect(
    page.getByRole("menuitem", { name: "Elimina la seqüència" }),
  ).toBeVisible();
});

test("la barra de baix puja amb el teclat (viewport visible simulat)", async ({
  page,
}) => {
  await open(page);
  // Safari d'iOS no encongeix la finestra: el teclat tapa 300 px de baix
  await page.evaluate(() => {
    const visual = window.visualViewport!;
    Object.defineProperty(visual, "height", {
      configurable: true,
      get: () => window.innerHeight - 300,
    });
    visual.dispatchEvent(new Event("resize"));
  });
  const bar = page.getByTestId("edit-bottom-bar");
  await expect
    .poll(async () => {
      const box = (await bar.boundingBox())!;
      return Math.round(page.viewportSize()!.height - (box.y + box.height));
    })
    .toBe(300);
});

test("tots els controls de la capçalera fan 44 px com a mínim", async ({
  page,
}) => {
  await open(page);
  const header = page.getByTestId("sequence-header");
  for (const name of [/^Estil:/, /Canvia el nom$/]) {
    const box = (await header.getByRole("button", { name }).boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});

test("el «+» s'obre cap amunt i afegeix un pictograma buit o una seqüència", async ({
  page,
}) => {
  await open(page);
  const bar = page.getByTestId("edit-bottom-bar");
  const plus = bar.getByRole("button", { name: "Afegeix" });
  const plusBox = (await plus.boundingBox())!;
  expect(plusBox.width).toBeGreaterThanOrEqual(44);

  // Amb el menú obert, la resta és aria-hidden: es compta abans
  // «Matí» té dos pictogrames
  const cards = page
    .getByRole("main")
    .getByRole("button", { name: /pictograma \d+/i });
  await expect(cards).toHaveCount(2);
  await plus.click();
  const menu = page.getByRole("menu");
  const menuBox = (await menu.boundingBox())!;
  expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(plusBox.y + 1);
  await menu.getByRole("menuitem", { name: "Afegeix un pictograma" }).click();
  await expect(cards).toHaveCount(3);

  await plus.click();
  await page.getByRole("menuitem", { name: "Afegeix una seqüència" }).click();
  await expect(heading(page)).toHaveText("Seqüència 4");
});

test("la visita de la vista es pot fer sencera amb el dit: «Següent» sempre és a la pantalla (B50)", async ({
  page,
}) => {
  // La visita de l'edició ja vista; la de la vista, no: surt sola en arribar-hi
  await page.addInitScript(() =>
    localStorage.setItem("guidedTourSeen", '["edit"]'),
  );
  await open(page);
  await page
    .getByTestId("mobile-nav-bar")
    .getByRole("link", { name: "Vista" })
    .click();
  const tour = page.getByTestId("guided-tour");
  await expect(tour).toBeVisible();

  const next = tour.getByRole("button", { name: "Següent" });
  // Al full de la vista, que ocupa gairebé tota la pantalla, la targeta no hi
  // cap ni a sobre ni a sota: es queda dins de la pantalla, damunt del full
  while ((await next.count()) > 0) {
    await expect(next).toBeInViewport({ ratio: 1 });
    await next.click();
  }
  await expect(tour.getByRole("button", { name: "Fet" })).toBeInViewport({
    ratio: 1,
  });
});
