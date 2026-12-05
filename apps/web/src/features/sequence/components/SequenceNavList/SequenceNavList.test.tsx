// Les seqüències del document al menú lateral, com les converses d'un xat:
// el nom (o «Seqüència N»), quants pictogrames té, l'oberta marcada, i triar-ne
// una l'obre. Cada una té el seu «⋯» amb les accions de la seqüència.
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
    // El botó de cada seqüència (sense el seu «⋯»)
    const items = within(list)
      .getAllByRole("listitem")
      .map((item) => within(item).getAllByRole("button")[0]);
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
    await userEvent.click(screen.getByRole("button", { name: /^Sequence 3/ }));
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

  it("el «⋯» d'una seqüència la treu, amb confirmació si té pictogrames", async () => {
    const store = storeWithThree();
    renderWithProviders(
      <SequenceNavList onSelected={() => undefined} showActive />,
      { store },
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Actions for “Matí”" }),
    );
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Remove this sequence" }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Remove sequence" }),
    );
    expect(Object.keys(store.getState().document.content)).toHaveLength(2);
  });

  it("el «⋯» canvia el nom i obre la galeria", async () => {
    const store = storeWithThree();
    renderWithProviders(
      <SequenceNavList onSelected={() => undefined} showActive />,
      { store },
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Actions for “Sequence 2”" }),
    );
    await userEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
    await userEvent.type(
      screen.getByRole("textbox", { name: "Sequence name" }),
      "Tarda{Enter}",
    );
    expect(store.getState().document.sequenceNames?.[1]).toBe("Tarda");

    await userEvent.click(
      await screen.findByRole("button", { name: "Actions for “Tarda”" }),
    );
    await userEvent.click(
      screen.getByRole("menuitem", { name: /Style: .* — Change…/ }),
    );
    expect(
      screen.getByRole("dialog", { name: /Style gallery/ }),
    ).toBeInTheDocument();
  });
});
