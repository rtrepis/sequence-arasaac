import { test, expect, Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

// El calaix de l'edició d'abans: un apartat de la configuració per entrada,
// que obre el diàleg directament allà, i «Document nou», com al botó d'estat.
// I el menú lateral de l'edició nova, amb les seqüències del document.

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(HERE, "..", "test", "fixtures", "saac");

test.use({ locale: "ca-ES" });

test.beforeEach(async ({ page }) => {
  await page.route("https://**.arasaac.org/**", (route) => route.abort());
});

const openMenu = async (page: Page): Promise<void> => {
  await page.getByRole("button", { name: "Menú principal" }).click();
};

test("cada apartat de la configuració és una entrada que hi va directe", async ({
  page,
}) => {
  await page.goto("/ca/create-sequence", { waitUntil: "domcontentloaded" });

  for (const tab of ["El meu estil", "Pàgina i disposició", "Usuari"]) {
    await openMenu(page);
    await page.getByRole("button", { name: tab, exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Configuracions" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("tab", { name: tab })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await dialog.getByRole("button", { name: "Tanca" }).click();
    await expect(dialog).toBeHidden();
  }
});

test("«Document nou» pregunta si la feina no té còpia, com el botó d'estat", async ({
  page,
}) => {
  await page.goto("/ca/create-sequence", { waitUntil: "domcontentloaded" });

  // Amb el document buit no hi ha res a buidar
  await openMenu(page);
  await expect(
    page.getByRole("button", { name: "Document nou" }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");

  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles(path.join(FIXTURES, "02-diverses-pestanyes.saac"));
  await expect(page.getByText("Fitxer carregat correctament")).toBeVisible();
  // Una pestanya més: feina que el fitxer obert no té
  await page
    .getByRole("button", { name: /Afegeix una seqüència/ })
    .first()
    .click();

  await openMenu(page);
  await page.getByRole("button", { name: "Document nou" }).click();
  const confirm = page.getByRole("dialog");
  await expect(confirm).toBeVisible();
  await confirm.getByRole("button", { name: "Cancel·la" }).click();
  await expect(confirm).toBeHidden();
});

test.describe("amb l'edició nova", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("editLayout", "new"));
  });

  /** El menú lateral fix de l'escriptori */
  const sidebar = (page: Page) =>
    page.getByRole("navigation", { name: "Menú" }).first();

  test("sense barra de dalt: el menú lateral és obert, amb el logotip i les seqüències", async ({
    page,
  }) => {
    await page.goto("/ca/create-sequence", { waitUntil: "domcontentloaded" });
    // Ni el logotip que obre el calaix ni Edició i Vista a dalt: són al menú
    await expect(
      page.getByRole("button", { name: "Menú principal" }),
    ).toHaveCount(0);
    await expect(page.getByRole("tab", { name: "Vista" })).toHaveCount(0);
    await expect(sidebar(page).getByText("SequenciAAC")).toBeVisible();
    await page
      .locator('input[type="file"]')
      .first()
      .setInputFiles(path.join(FIXTURES, "20-estil-de-sequencia.saac"));
    await expect(page.getByText("Fitxer carregat correctament")).toBeVisible();

    const list = sidebar(page).getByRole("list", {
      name: "Seqüències del document",
    });
    await expect(list.getByRole("listitem")).toHaveCount(3);
    await list.getByRole("button", { name: /^Nit/ }).click();
    await expect(
      page.getByTestId("sequence-header").getByRole("heading"),
    ).toHaveText("Nit");

    // Afegir-ne és al «+» de la barra de baix, no al menú
    await expect(
      sidebar(page).getByRole("button", { name: "Afegeix una seqüència" }),
    ).toHaveCount(0);
    await page
      .getByTestId("edit-bottom-bar")
      .getByRole("button", { name: "Afegeix" })
      .click();
    await page.getByRole("menuitem", { name: "Afegeix una seqüència" }).click();
    await expect(list.getByRole("listitem")).toHaveCount(4);
  });

  test("la pestanya plega el menú a la tira d'icones i el torna a obrir", async ({
    page,
  }) => {
    await page.goto("/ca/create-sequence", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Plega el menú" }).click();
    await expect(sidebar(page).getByText("SequenciAAC")).toHaveCount(0);
    await page.getByRole("button", { name: "Desplega el menú" }).click();
    await expect(sidebar(page).getByText("SequenciAAC")).toBeVisible();
  });

  test("les línies de sobre de la configuració i de la cerca quadren", async ({
    page,
  }) => {
    await page.goto("/ca/create-sequence", { waitUntil: "domcontentloaded" });
    const settings = sidebar(page).getByRole("button", {
      name: "Configuracions",
    });
    const footer = settings.locator("xpath=ancestor::ul[1]");
    const bar = page.getByTestId("edit-bottom-bar");
    await expect
      .poll(async () => {
        const a = (await footer.boundingBox())!;
        const b = (await bar.boundingBox())!;
        return Math.round(a.y) - Math.round(b.y);
      })
      .toBe(0);
  });

  test("a la vista, el menú es plega, la columna d'ajustos s'obre i les accions són a baix; a l'edició, el menú torna obert", async ({
    page,
  }) => {
    await page.goto("/ca/create-sequence", { waitUntil: "domcontentloaded" });
    await expect(sidebar(page).getByText("SequenciAAC")).toBeVisible();

    await sidebar(page).getByRole("button", { name: "Vista" }).click();
    await expect(page).toHaveURL(/view-sequence/);
    // El menú, a la tira d'icones; la columna d'ajustos, desplegada
    await expect(sidebar(page).getByText("SequenciAAC")).toHaveCount(0);
    await expect(page.getByTestId("view-settings-aside")).toBeVisible();
    // Les sortides, a la barra de baix, i la seva línia quadra amb la del peu
    // del menú
    const bar = page.getByTestId("view-actions-bar");
    await expect(bar.getByRole("button", { name: "Imprimeix" })).toBeVisible();
    await expect(
      bar.getByRole("button", { name: "Descarrega el PDF" }),
    ).toBeVisible();
    const footer = sidebar(page)
      .getByRole("button", { name: "Configuracions" })
      .locator("xpath=ancestor::ul[1]");
    await expect
      .poll(async () => {
        const a = (await footer.boundingBox())!;
        const b = (await bar.boundingBox())!;
        return Math.round(a.y) - Math.round(b.y);
      })
      .toBe(0);

    // La pestanya plega la columna, i la barra s'eixampla fins a la vora
    await page
      .getByRole("button", { name: "Amaga els ajustos de la vista" })
      .click();
    await expect(page.getByTestId("view-settings-aside")).toBeHidden();
    await page
      .getByRole("button", { name: "Mostra els ajustos de la vista" })
      .click();
    await expect(page.getByTestId("view-settings-aside")).toBeVisible();

    await sidebar(page)
      .getByRole("button", { name: "Edició", exact: true })
      .click();
    await expect(page).toHaveURL(/create-sequence/);
    await expect(sidebar(page).getByText("SequenciAAC")).toBeVisible();
  });

  test("tornar a l'edició d'abans, des del menú, torna el logotip", async ({
    page,
  }) => {
    await page.goto("/ca/create-sequence", { waitUntil: "domcontentloaded" });
    await sidebar(page)
      .getByRole("button", { name: "Torna a l'edició d'abans" })
      .click();
    await expect(
      page.getByRole("button", { name: "Menú principal" }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Menú" })).toHaveCount(0);
  });
});
