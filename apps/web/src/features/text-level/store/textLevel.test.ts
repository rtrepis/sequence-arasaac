import { describe, expect, it } from "vitest";
import { createAppStore } from "@app/store";
import {
  removeSequenceActionCreator,
  sequenceCopiedActionCreator,
  sequenceTextLevelChangedActionCreator,
} from "@features/sequence/store/documentSlice";
import {
  selectCanUndoStyle,
  undoStyleChangeThunk,
} from "@features/sequence/store/styleSlice";
import { documentStateFixture, sequenceFixture } from "@/test/fixtures/document";
import { addNewSequenceThunk } from "@features/free-layout/store/freeLayoutThunks";
import { updateDefaultTextLevelActionCreator } from "@features/user-settings/store/uiSlice";
import { changeSequenceTextLevelThunk } from "./textLevelThunks";

const storeWithTwoSequences = () =>
  createAppStore({
    document: {
      ...documentStateFixture(),
      content: { 0: sequenceFixture(2), 1: sequenceFixture(1) },
    },
  });

describe("el nivell del text de cada seqüència", () => {
  it("hauria de desar-lo i treure'l", () => {
    const store = storeWithTwoSequences();
    store.dispatch(
      sequenceTextLevelChangedActionCreator({
        key: 1,
        textLevel: { level: "N3", person: "2s" },
      }),
    );
    expect(store.getState().document.sequenceTextLevels).toEqual({
      1: { level: "N3", person: "2s" },
    });

    store.dispatch(sequenceTextLevelChangedActionCreator({ key: 1 }));
    expect(store.getState().document.sequenceTextLevels?.[1]).toBeUndefined();
  });

  it("hauria d'anar amb la còpia d'una seqüència", () => {
    const store = storeWithTwoSequences();
    store.dispatch(
      sequenceTextLevelChangedActionCreator({ key: 0, textLevel: { level: "N1" } }),
    );
    store.dispatch(sequenceCopiedActionCreator({ from: 0, to: 2, count: 2 }));
    expect(store.getState().document.sequenceTextLevels?.[2]).toEqual({
      level: "N1",
    });
  });

  it("hauria de seguir la seqüència quan se'n treu una d'abans", () => {
    const store = storeWithTwoSequences();
    store.dispatch(
      sequenceTextLevelChangedActionCreator({ key: 1, textLevel: { level: "N2" } }),
    );
    store.dispatch(removeSequenceActionCreator(0));
    expect(store.getState().document.sequenceTextLevels).toEqual({
      0: { level: "N2" },
    });
  });

  it("hauria de poder-se desfer amb el snackbar de l'estil", () => {
    const store = storeWithTwoSequences();
    store.dispatch(
      changeSequenceTextLevelThunk(0, { level: "N4", tense: "futur" }),
    );
    expect(store.getState().document.sequenceTextLevels?.[0]?.level).toBe("N4");
    expect(store.getState().style.undoSnackbar?.source).toBe(
      "sequenceTextLevel",
    );
    expect(selectCanUndoStyle(store.getState())).toBe(true);

    store.dispatch(undoStyleChangeThunk());
    expect(store.getState().document.sequenceTextLevels?.[0]).toBeUndefined();
  });
});

describe("el nivell per defecte de les preferències", () => {
  it("una seqüència nova hauria de néixer amb una còpia del nivell", () => {
    const store = storeWithTwoSequences();
    store.dispatch(updateDefaultTextLevelActionCreator({ level: "N3" }));
    store.dispatch(addNewSequenceThunk(2));
    expect(store.getState().document.sequenceTextLevels?.[2]).toEqual({
      level: "N3",
    });
    // Les que ja hi eren no canvien
    expect(store.getState().document.sequenceTextLevels?.[0]).toBeUndefined();
  });

  it("sense nivell per defecte, la seqüència nova no en té", () => {
    const store = storeWithTwoSequences();
    store.dispatch(addNewSequenceThunk(2));
    expect(store.getState().document.sequenceTextLevels?.[2]).toBeUndefined();
  });
});
