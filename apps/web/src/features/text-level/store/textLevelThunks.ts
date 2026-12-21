import type { TextLevel } from "@sequence-arasaac/shared-types";
import type { AppThunk } from "@app/store";
import { sequenceTextLevelChangedActionCreator } from "@features/sequence/store/documentSlice";
import { undoableStyleChangeThunk } from "@features/sequence/store/styleSlice";

/**
 * Canvia el nivell del text d'una seqüència (`null`: la paraula d'ARASAAC) i
 * el deixa a punt de desfer amb el mateix snackbar que l'estil: la instantània
 * de l'estil ja porta els nivells.
 */
export const changeSequenceTextLevelThunk =
  (sequenceKey: number, textLevel: TextLevel | null): AppThunk =>
  (dispatch) =>
    dispatch(
      undoableStyleChangeThunk(
        () =>
          sequenceTextLevelChangedActionCreator({
            key: sequenceKey,
            ...(textLevel && { textLevel }),
          }),
        "sequenceTextLevel",
      ),
    );
