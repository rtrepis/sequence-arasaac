import type { TextLevel } from "@sequence-arasaac/shared-types";
import type { RootState } from "@app/store";

/** El nivell del text d'una seqüència; sense, la paraula d'ARASAAC. */
export const selectSequenceTextLevel = (
  state: RootState,
  sequenceKey: number | undefined,
): TextLevel | undefined =>
  sequenceKey === undefined
    ? undefined
    : state.document.sequenceTextLevels?.[sequenceKey];

/** El nivell que reben les seqüències noves (preferència d'usuari). */
export const selectDefaultTextLevel = (state: RootState): TextLevel | null =>
  state.ui.defaultTextLevel;
