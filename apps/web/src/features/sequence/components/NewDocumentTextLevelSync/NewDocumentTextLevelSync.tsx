// Punt de muntatge del nivell del text dels documents nous. No pinta res.
import { ReactElement, useEffect } from "react";
import type { RootState } from "@/app/store";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { selectIsBlankNewDocument } from "@features/free-layout/store/freeLayoutThunks";
import { newSequenceTextLevelInheritedActionCreator } from "@features/sequence/store/documentSlice";

/** Si ja s'ha restaurat (o descartat) l'esborrany de la sessió anterior. */
const selectDraftRestoreSettled = (state: RootState): boolean =>
  state.documentStatus.draftRestoreSettled;

/**
 * La seqüència d'un document nou i buit pren el nivell del text de les
 * preferències (panell d'usuari), i el segueix en viu mentre el document és
 * buit, com la disposició (fonament 03, §7): si les preferències del compte
 * arriben tard, o l'usuari les canvia, se l'emporta. Amb feina, ja no canvia
 * mai sol. Espera que s'hagi restaurat l'esborrany, que porta el seu.
 */
const NewDocumentTextLevelSync = (): ReactElement | null => {
  const dispatch = useAppDispatch();
  const settled = useAppSelector(selectDraftRestoreSettled);
  const blank = useAppSelector(selectIsBlankNewDocument);
  const textLevel = useAppSelector((state) => state.ui.defaultTextLevel);
  const key = useAppSelector((state) => state.document.activeSAAC);
  const current = useAppSelector(
    (state) => state.document.sequenceTextLevels?.[key],
  );

  useEffect(() => {
    if (!settled || !blank) return;
    // Ja el té: no cal tornar-lo a escriure
    if (JSON.stringify(current ?? null) === JSON.stringify(textLevel)) return;
    dispatch(
      newSequenceTextLevelInheritedActionCreator({
        key,
        ...(textLevel !== null && { textLevel }),
      }),
    );
  }, [dispatch, settled, blank, textLevel, key, current]);

  return null;
};

export default NewDocumentTextLevelSync;
