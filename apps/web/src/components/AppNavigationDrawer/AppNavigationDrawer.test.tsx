// El menú lateral de la vista nova, com el d'un xat: el logotip dalt, les
// seqüències del document al mig, i la configuració i el compte a baix, en un
// sol botó. Plegat, només les icones, amb el nom al nom accessible. S'obre i es
// tanca amb la pestanya de la vora.
import { describe, expect, it } from "vitest";
import { createAppStore } from "@app/store";
import {
  renderWithProviders,
  screen,
  userEvent,
  within,
} from "@/test/renderWithProviders";
import AppNavigationDrawer from "./AppNavigationDrawer";

const noop = () => undefined;

describe("AppNavigationDrawer fix", () => {
  it("hi ha les seqüències del document, i afegir-ne és a la barra de baix", () => {
    const store = createAppStore();
    renderWithProviders(
      <AppNavigationDrawer open={false} onClose={noop} docked="full" />,
      { store },
    );
    const amount = Object.keys(store.getState().document.content).length;
    const nav = screen.getAllByRole("navigation", { name: "Menu" })[0];
    const list = within(nav).getByRole("list", { name: "Document sequences" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(amount);
    expect(
      within(nav).queryByRole("button", { name: "Add sequence" }),
    ).not.toBeInTheDocument();
  });

  it("plegat, cada icona té el seu nom, i la llista de seqüències no hi és", () => {
    renderWithProviders(
      <AppNavigationDrawer
        open={false}
        onClose={noop}
        docked="mini"
        onToggleDocked={noop}
      />,
    );
    const nav = screen.getAllByRole("navigation", { name: "Menu" })[0];
    for (const name of ["Edit", "View"])
      expect(within(nav).getByRole("button", { name })).toBeInTheDocument();
    // La pestanya, a la vora del menú
    expect(
      screen.getByRole("button", { name: "Expand menu" }),
    ).toBeInTheDocument();
    expect(
      within(nav).queryByRole("list", { name: "Document sequences" }),
    ).not.toBeInTheDocument();
  });

  it("el botó de baix obre la configuració, un apartat per entrada", async () => {
    renderWithProviders(
      <AppNavigationDrawer open={false} onClose={noop} docked="full" />,
    );
    const nav = screen.getAllByRole("navigation", { name: "Menu" })[0];
    await userEvent.click(
      within(nav).getByRole("button", { name: "Settings" }),
    );
    const menu = screen.getByRole("menu");
    expect(within(menu).getAllByRole("menuitem").length).toBeGreaterThan(1);
  });
});
