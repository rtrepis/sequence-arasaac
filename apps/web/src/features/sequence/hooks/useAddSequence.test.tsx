// El límit de seqüències d'un document (B45): estricte, a 20. Arribat al
// màxim no se n'afegeix cap més, i el botó no es desactiva mai.
import React from "react";
import { describe, expect, it } from "vitest";
import { createAppStore } from "@app/store";
import {
  renderWithProviders,
  screen,
  userEvent,
} from "@/test/renderWithProviders";
import { documentStateFixture } from "@/test/fixtures/document";
import { loadDocumentSaacActionCreator } from "@features/sequence/store/documentSlice";
import AppNavigationDrawer from "@components/AppNavigationDrawer/AppNavigationDrawer";
import useAddSequence, { MAX_SEQUENCES } from "./useAddSequence";

const AddButton = (): React.ReactElement => {
  const addSequence = useAddSequence();
  return (
    <button type="button" onClick={addSequence}>
      add
    </button>
  );
};

const storeWith = (amount: number) => {
  const store = createAppStore();
  store.dispatch(
    loadDocumentSaacActionCreator({
      ...documentStateFixture(),
      content: Object.fromEntries(
        Array.from({ length: amount }, (_, key) => [key, []]),
      ),
    }),
  );
  return store;
};

const amountOf = (store: ReturnType<typeof createAppStore>) =>
  Object.keys(store.getState().document.content).length;

describe("useAddSequence", () => {
  it("per sota del màxim, n'afegeix una i l'obre", async () => {
    const store = storeWith(MAX_SEQUENCES - 1);
    renderWithProviders(<AddButton />, { store });
    await userEvent.click(screen.getByRole("button", { name: "add" }));
    expect(amountOf(store)).toBe(MAX_SEQUENCES);
    expect(store.getState().document.activeSAAC).toBe(MAX_SEQUENCES - 1);
  });

  it("al màxim no n'afegeix cap, i el botó continua actiu", async () => {
    const store = storeWith(MAX_SEQUENCES);
    renderWithProviders(<AddButton />, { store });
    const button = screen.getByRole("button", { name: "add" });
    await userEvent.click(button);
    expect(amountOf(store)).toBe(MAX_SEQUENCES);
    expect(button).toBeEnabled();
  });

  it("a prop del màxim, el menú lateral diu quantes n'hi ha", () => {
    renderWithProviders(
      <AppNavigationDrawer
        open={false}
        onClose={() => undefined}
        docked="full"
      />,
      { store: storeWith(17) },
    );
    expect(
      screen.getAllByText(`Sequences · 17 of ${MAX_SEQUENCES}`)[0],
    ).toBeInTheDocument();
  });
});
