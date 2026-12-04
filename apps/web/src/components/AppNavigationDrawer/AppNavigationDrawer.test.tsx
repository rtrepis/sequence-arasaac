// El menú lateral, com el d'un xat: «Afegeix una seqüència» dalt, les
// seqüències del document al mig, i la configuració i el compte a baix, en un
// sol botó. Plegat, només les icones, amb el nom al nom accessible.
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
  it("«Add sequence» afegeix una seqüència al document, l'obre i surt a la llista", async () => {
    const store = createAppStore();
    renderWithProviders(
      <AppNavigationDrawer open={false} onClose={noop} docked="full" />,
      { store },
    );
    const before = Object.keys(store.getState().document.content).length;
    const nav = screen.getAllByRole("navigation", { name: "Menu" })[0];

    await userEvent.click(
      within(nav).getByRole("button", { name: "Add sequence" }),
    );

    expect(Object.keys(store.getState().document.content)).toHaveLength(
      before + 1,
    );
    expect(store.getState().document.activeSAAC).toBe(before);
    const list = within(nav).getByRole("list", { name: "Document sequences" });
    expect(within(list).getAllByRole("button")).toHaveLength(before + 1);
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
    for (const name of ["Expand menu", "Add sequence", "Edit", "View"])
      expect(within(nav).getByRole("button", { name })).toBeInTheDocument();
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
