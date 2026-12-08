import { useIntl } from "react-intl";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useFeedback } from "@/context/FeedbackContext";
import {
  changeActiveSAACActionCreator,
  sequenceCopiedActionCreator,
  sequenceRenamedActionCreator,
} from "@features/sequence/store/documentSlice";
import { addNewSequenceThunk } from "@features/free-layout/store/freeLayoutThunks";
import headerMessages from "@features/sequence/components/SequenceHeader/SequenceHeader.lang";
import messages from "./useAddSequence.lang";
import { trackEvent } from "@shared/analytics/analytics";

/**
 * Quantes seqüències pot tenir un document, com a molt (B45, V6 de
 * `docs/plans/PLA-vista-nova.md`). És estricte: arribat aquí no se n'afegeix
 * cap més. El sostre no és d'espai (el document és a IndexedDB, on n'hi
 * caben milers) sinó de la vista i la impressió, que les pinten totes alhora:
 * vegeu `docs/estudis/ESTUDI-limit-sequencies.md`.
 */
export const MAX_SEQUENCES = 20;

/** A partir d'aquí, la llista del menú lateral diu quantes en queden */
export const SEQUENCES_COUNT_FROM = 16;

/**
 * Afegeix una seqüència al document i l'obre, o diu per què no. És l'única
 * manera d'afegir-ne: el «+» de la barra de baix i el botó de les pestanyes de
 * l'edició d'abans la fan servir, perquè el límit no en tingui dues còpies.
 *
 * Tota acció acaba amb un missatge, també quan no s'ha pogut fer; i el botó no
 * es desactiva mai pel límit (`feedback-i-accions.md`). Un document obert d'un
 * fitxer amb més seqüències s'obre sencer: el límit només atura les noves.
 */
const useAddSequence = (): (() => void) => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const { showSnackbar } = useFeedback();
  const amount = useAppSelector(
    (state) => Object.keys(state.document.content).length,
  );

  return () => {
    if (amount >= MAX_SEQUENCES) {
      showSnackbar({
        message: intl.formatMessage(messages.limitReached, {
          max: MAX_SEQUENCES,
        }),
        severity: "warning",
      });
      return;
    }
    // Va a l'última pàgina, segons la seva disposició
    dispatch(addNewSequenceThunk(amount));
    dispatch(changeActiveSAACActionCreator(amount));
    trackEvent("sequence_add", { method: "new", sequence_count: amount + 1 });
    showSnackbar({
      message: intl.formatMessage(headerMessages.added),
      severity: "success",
    });
  };
};

/**
 * Duplica una seqüència: n'afegeix una al final (amb el mateix límit que
 * `useAddSequence`), hi copia els pictogrames, la vista i l'estil, li posa el
 * nom de l'original amb «(còpia)» i l'obre. Rep la clau i el nom que es veu.
 */
export const useDuplicateSequence = (): ((
  key: number,
  name: string,
) => void) => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const { showSnackbar } = useFeedback();
  const content = useAppSelector((state) => state.document.content);
  const amount = Object.keys(content).length;

  return (key, name) => {
    if (amount >= MAX_SEQUENCES) {
      showSnackbar({
        message: intl.formatMessage(messages.limitReached, {
          max: MAX_SEQUENCES,
        }),
        severity: "warning",
      });
      return;
    }
    dispatch(addNewSequenceThunk(amount));
    dispatch(
      sequenceCopiedActionCreator({
        from: key,
        to: amount,
        count: content[key]?.length ?? 0,
      }),
    );
    dispatch(
      sequenceRenamedActionCreator({
        key: amount,
        name: intl.formatMessage(messages.copyName, { name }),
      }),
    );
    dispatch(changeActiveSAACActionCreator(amount));
    trackEvent("sequence_add", {
      method: "duplicate",
      sequence_count: amount + 1,
    });
    showSnackbar({
      message: intl.formatMessage(messages.duplicated, { name }),
      severity: "success",
    });
  };
};

export default useAddSequence;
