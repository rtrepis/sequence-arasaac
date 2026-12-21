import { describe, expect, it, vi } from "vitest";
import { carregaLexic } from "@sequence-arasaac/linguistics";
import lexicData from "@sequence-arasaac/linguistics/src/catala/lexic-ca.json";
import {
  renderWithProviders,
  screen,
  userEvent,
  within,
} from "@/test/renderWithProviders";
import { createAppStore } from "@app/store";
import { FeedbackSnackbar } from "@/context/FeedbackContext";
import PictogramCard from "@components/PictogramCard/PictogramCard";
import { documentStateFixture, pictogramFixture } from "@/test/fixtures/document";
import { sequenceTextLevelChangedActionCreator } from "@features/sequence/store/documentSlice";
import { updateLangSettingsActionCreator } from "@features/user-settings/store/uiSlice";
import { selectSequenceCardDefaults } from "@features/sequence/style/styleSelectors";
import SettingCardTextLevel from "../SettingCardTextLevel";
import SequenceTextLevelDialog from "../SequenceTextLevelDialog";
import SequenceTextLevelRow from "../SequenceTextLevelRow";

// El lèxic de debò, sense fetch: a l'app és un fitxer a part
vi.mock("@features/text-level/lexic/loadLexic", () => ({
  loadLexic: () => Promise.resolve(carregaLexic(lexicData)),
}));

const washHands = pictogramFixture({
  text: undefined,
  img: {
    searched: { word: "rentar-se les mans", bestIdPicts: [2566] },
    selectedId: 2566,
    settings: {},
    category: "verb",
  },
});

const storeWith = (pictogram = washHands) =>
  createAppStore({
    document: { ...documentStateFixture([pictogram]) },
  });

const renderCard = (store: ReturnType<typeof createAppStore>) =>
  renderWithProviders(
    <PictogramCard
      pictogram={store.getState().document.content[0][0]}
      view="complete"
      defaults={selectSequenceCardDefaults(store.getState())(0)}
      sequenceKey={0}
    />,
    { store },
  );

describe("el text de la targeta segons el nivell", () => {
  it("sense nivell, hauria de ser la paraula d'ARASAAC", () => {
    renderCard(storeWith());
    expect(screen.getByText("rentar-se les mans")).toBeInTheDocument();
  });

  it("amb nivell, hauria de ser la frase, sense tocar la paraula", async () => {
    const store = storeWith();
    store.dispatch(
      sequenceTextLevelChangedActionCreator({
        key: 0,
        textLevel: { level: "N3" },
      }),
    );
    renderCard(store);
    expect(await screen.findByText("Em rento les mans")).toBeInTheDocument();
    expect(store.getState().document.content[0][0].img.searched.word).toBe(
      "rentar-se les mans",
    );
  });

  it("un text escrit a mà hauria de manar sempre", async () => {
    const store = storeWith({ ...washHands, text: "Mans netes!" });
    store.dispatch(
      sequenceTextLevelChangedActionCreator({
        key: 0,
        textLevel: { level: "N4" },
      }),
    );
    renderCard(store);
    expect(await screen.findByText("Mans netes!")).toBeInTheDocument();
  });
});

describe("el nivell per defecte, al panell d'usuari", () => {
  it("no hauria de sortir si la cerca no és en català", () => {
    renderWithProviders(<SettingCardTextLevel />);
    expect(screen.queryByText("Card text")).not.toBeInTheDocument();
  });

  it("hauria de desar el nivell triat a les preferències", async () => {
    const store = createAppStore();
    store.dispatch(
      updateLangSettingsActionCreator({ app: "en", search: "ca" }),
    );
    renderWithProviders(<SettingCardTextLevel />, { store });

    await userEvent.click(screen.getByRole("combobox", { name: "Card text" }));
    await userEvent.click(
      within(screen.getByRole("listbox")).getByText("Short sentence"),
    );
    expect(store.getState().ui.defaultTextLevel).toEqual({
      level: "N3",
      person: "1s",
    });
    expect(
      await screen.findByText("Example: “Em rento les mans”"),
    ).toBeInTheDocument();
  });

  it("qui cerca en valencià hauria de rebre les frases en valencià", async () => {
    const store = createAppStore();
    store.dispatch(
      updateLangSettingsActionCreator({ app: "en", search: "val" }),
    );
    renderWithProviders(<SettingCardTextLevel />, { store });

    await userEvent.click(screen.getByRole("combobox", { name: "Card text" }));
    await userEvent.click(
      within(screen.getByRole("listbox")).getByText("Short sentence"),
    );
    expect(store.getState().ui.defaultTextLevel?.variety).toBe("valencia");
  });
});

describe("el diàleg del nivell d'una seqüència", () => {
  it("hauria d'aplicar el nivell i oferir «Desfés»", async () => {
    const store = storeWith();
    const onClose = vi.fn();
    renderWithProviders(
      <SequenceTextLevelDialog
        sequenceKey={0}
        name="Matí"
        open
        onClose={onClose}
      />,
      { store },
    );

    await userEvent.click(screen.getByRole("combobox", { name: "Card text" }));
    await userEvent.click(
      within(screen.getByRole("listbox")).getByText("One word"),
    );
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onClose).toHaveBeenCalled();
    expect(store.getState().document.sequenceTextLevels?.[0]).toEqual({
      level: "N1",
    });
    expect(store.getState().style.undoSnackbar?.source).toBe(
      "sequenceTextLevel",
    );
  });

  it("sense canvis, hauria de dir-ho", async () => {
    const store = storeWith();
    // L'avís el pinta l'app (`FeedbackSnackbar`), no el diàleg
    renderWithProviders(
      <>
        <SequenceTextLevelDialog
          sequenceKey={0}
          name="Matí"
          open
          onClose={() => undefined}
        />
        <FeedbackSnackbar />
      </>,
      { store },
    );
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(
      await screen.findByText("The sequence already had this text."),
    ).toBeInTheDocument();
  });
});

describe("la fila del nivell a la columna de la vista", () => {
  it("hauria d'avisar dels verbs que no ha sabut conjugar, i no dels noms", async () => {
    const store = createAppStore({
      document: {
        ...documentStateFixture([
          washHands,
          pictogramFixture({
            indexSequence: 1,
            text: undefined,
            img: {
              searched: { word: "poma", bestIdPicts: [2462] },
              selectedId: 2462,
              settings: {},
              category: "noun",
            },
          }),
          pictogramFixture({
            indexSequence: 2,
            text: undefined,
            img: {
              searched: { word: "xibecar", bestIdPicts: [1] },
              selectedId: 1,
              settings: {},
              category: "verb",
            },
          }),
        ]),
        sequenceTextLevels: { 0: { level: "N3" } },
      },
    });
    renderWithProviders(<SequenceTextLevelRow sequenceKey={0} />, { store });
    expect(
      await screen.findByText(
        "1 card has simpler text: the sentence couldn't be built.",
      ),
    ).toBeInTheDocument();
  });
});
