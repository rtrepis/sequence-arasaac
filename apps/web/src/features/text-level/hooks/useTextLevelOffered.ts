import { useAppSelector } from "@/app/hooks";
import { selectSequenceTextLevel } from "../store/textLevelSelectors";

/** Els idiomes de cerca amb què es fan frases: les paraules són en català. */
const CATALAN_SEARCH = ["ca", "val"];

/**
 * Si s'ofereix el nivell del text: quan es cerca en català o en valencià, o
 * quan ja n'hi ha un (de la seqüència o de la preferència), perquè sempre es
 * pugui veure i treure el que hi ha.
 */
const useTextLevelOffered = (sequenceKey?: number): boolean => {
  const searchLang = useAppSelector((state) => state.ui.lang.search);
  const hasLevel = useAppSelector(
    (state) =>
      selectSequenceTextLevel(state, sequenceKey) !== undefined ||
      state.ui.defaultTextLevel !== null,
  );
  return CATALAN_SEARCH.includes(searchLang) || hasLevel;
};

export default useTextLevelOffered;
