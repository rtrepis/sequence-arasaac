import type { Proposta } from "@sequence-arasaac/linguistics";
import { useAppSelector } from "@/app/hooks";
import type { PictSequence } from "@/types/sequence";
import { proposalFor } from "../utils/generateText";
import { selectSequenceTextLevel } from "../store/textLevelSelectors";
import useLexic from "./useLexic";

interface PictogramText {
  /** El text que surt a la targeta */
  text: string;
  /** D'on surt: escrit a mà, proposat pel nivell o la paraula d'ARASAAC */
  source: "manual" | "level" | "word";
  /** La proposta del motor, si n'hi ha (per dir que ha baixat de nivell) */
  proposal?: Proposta;
}

/**
 * El text d'un pictograma d'una seqüència: el que s'ha escrit a mà; si no
 * n'hi ha i la seqüència té un nivell, el que proposa el nivell; i si no, la
 * paraula d'ARASAAC, com sempre.
 */
const usePictogramText = (
  pict: Pick<PictSequence, "text" | "img">,
  sequenceKey: number | undefined,
): PictogramText => {
  const textLevel = useAppSelector((state) =>
    selectSequenceTextLevel(state, sequenceKey),
  );
  const lexic = useLexic(textLevel !== undefined);
  const word = pict.img.searched.word;

  if (pict.text) return { text: pict.text, source: "manual" };
  if (!textLevel || !lexic || !word) return { text: word, source: "word" };

  const proposal = proposalFor(word, pict.img.category, textLevel, lexic);
  return { text: proposal.text, source: "level", proposal };
};

export default usePictogramText;
