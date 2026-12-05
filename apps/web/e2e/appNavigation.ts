import { expect, type Page } from "@playwright/test";

// Com es mou una prova per l'app en totes dues vistes
// (`docs/plans/PLA-vista-nova.md`): la vella té la barra de dalt, amb el
// logotip que obre el calaix i l'enllaç a la Vista; la nova (sempre al mòbil)
// no té barra, i tot és al menú lateral, que al mòbil s'obre amb la pestanya.

/**
 * Obre el menú de l'app: el calaix del logotip (vista vella) o el menú lateral
 * (nova). A l'escriptori, el menú lateral de la nova ja és obert. Les proves
 * que carreguen un fitxer el fan servir per tenir a punt el selector de
 * fitxers, que munta el menú.
 */
export const openAppMenu = async (page: Page): Promise<void> => {
  const logo = page.getByRole("button", { name: "Menú principal" });
  const tab = page.getByRole("button", { name: "Desplega el menú" });
  const sidebar = page
    .getByRole("navigation", { name: "Menú" })
    .filter({ visible: true });
  await expect(logo.or(tab).or(sidebar).first()).toBeVisible();
  if (await logo.isVisible()) await logo.click();
  else if (!(await sidebar.count())) await tab.first().click();
};

/** Va a la pàgina de vista: per l'enllaç de dalt (vella) o pel menú (nova). */
export const goToView = async (page: Page): Promise<void> => {
  const link = page.locator('a[href$="view-sequence"]').first();
  const tab = page.getByRole("button", { name: "Desplega el menú" });
  const sidebar = page
    .getByRole("navigation", { name: "Menú" })
    .filter({ visible: true });
  await expect(link.or(tab).or(sidebar).first()).toBeVisible();
  if (await link.isVisible()) {
    await link.click();
    return;
  }
  if (!(await sidebar.count())) await tab.first().click();
  await sidebar.first().getByRole("button", { name: "Vista" }).click();
};
