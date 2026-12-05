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
  const box = (await bar.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(Math.round(box.y + box.height)).toBe(viewport.height);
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
    page.getByRole("menuitem", { name: "Treu aquesta seqüència" }),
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
