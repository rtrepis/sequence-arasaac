// El nivell del text de les targetes d'una seqüència (vegeu
// docs/estudis/ESTUDI-nivells-linguistics.md). Només tipus: les llistes de
// valors, els noms i la generació del text són a `packages/linguistics`, que
// comprova que coincideixen amb aquests.

/** N0 sense text · N1 una paraula · N2 dues o tres · N3 frase en present · N4 frase amb temps */
export type TextLevelId = "N0" | "N1" | "N2" | "N3" | "N4" | "N5";

/** Qui ho diu: jo (agenda), tu (instruccions) o ell o ella (narració) */
export type TextPerson = "1s" | "2s" | "3s";

/** El temps de la frase a N4 */
export type TextTense = "present" | "perfet" | "perifrastic" | "futur";

/** La varietat del català de les formes verbals */
export type TextVariety = "central" | "valencia" | "balear";

/**
 * El nivell del text d'una seqüència. Sense nivell, la targeta ensenya la
 * paraula d'ARASAAC tal com és, com sempre. El text escrit a mà mana sempre.
 */
export interface TextLevel {
  level: TextLevelId;
  /** Només a N3 i N4; sense valor, la primera persona */
  person?: TextPerson;
  /** Només a N4; sense valor, el perfet */
  tense?: TextTense;
  /** Sense valor, el central */
  variety?: TextVariety;
}
