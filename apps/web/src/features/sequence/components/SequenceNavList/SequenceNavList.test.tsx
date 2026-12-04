// Les seqüències del document al menú lateral, com les converses d'un xat:
// el nom (o «Seqüència N»), quants pictogrames té, l'oberta marcada, i triar-ne
// una l'obre.
import { describe, expect, it, vi } from "vitest";
import { createAppStore } from "@app/store";
import {
  renderWithProviders,
  screen,
  userEvent,
  within,
} from "@/test/renderWithProviders";
import {
  documentStateFixture,
  sequenceFixture,
} from "@/test/fixtures/document";
import { loadDocumentSaacActionCreator } from "@features/sequence/store/documentSlice";
import SequenceNavList from "./SequenceNavList";

const storeWithThree = () => {
  const store = createAppStore();
  store.dispatch(
    loadDocumentSaacActionCreator({
      ...documentStateFixture(),
      content: { 0: sequenceFixture(2), 1: [], 2: sequenceFixture(1) },
      sequenceNames: { 0: "Matí" },
    }),
  );
  return store;
};

describe("SequenceNavList", () => {
  it("diu cada seqüència amb el seu nom i quants pictogrames té", () => {
    renderWithProviders(
      <SequenceNavList onSelected={() => undefined} showActive />,
      { store: storeWithThree() },
    );
    const list = screen.getByRole("list", { name: "Document sequences" });
    const items = within(list).getAllByRole("button");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Matí");
    expect(items[0]).toHaveTextContent("2 pictograms");
    expect(items[1]).toHaveTextContent("No pictograms");
    expect(items[2]).toHaveTextContent("1 pictogram");
    // L'oberta, marcada
    expect(items[0]).toHaveAttribute("aria-current", "page");
  });

  it("triar-ne una l'obre i avisa qui la pinta", async () => {
    const store = storeWithThree();
    const onSelected = vi.fn();
    renderWithProviders(
      <SequenceNavList onSelected={onSelected} showActive />,
      { store },
    );
    await userEvent.click(screen.getAllByRole("button")[2]);
    expect(store.getState().document.activeSAAC).toBe(2);
    expect(onSelected).toHaveBeenCalledTimes(1);
  });

  it("fora de l'edició no en marca cap", () => {
    renderWithProviders(
      <SequenceNavList onSelected={() => undefined} showActive={false} />,
      { store: storeWithThree() },
    );
    for (const item of screen.getAllByRole("button"))
      expect(item).not.toHaveAttribute("aria-current");
  });
});
