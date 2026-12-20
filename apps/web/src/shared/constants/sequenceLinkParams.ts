/**
 * Els paràmetres de l'enllaç «frase → seqüència» (`?steps=…`, vegeu
 * `features/sequence/utils/sequenceLink.ts`). Són aquí, a `shared/`, perquè
 * l'analítica també els ha de conèixer: porten text escrit per una persona, i
 * no poden anar mai amb l'adreça d'una vista de pàgina
 * (`docs/estandards/analitica.md`).
 */
export const SEQUENCE_LINK_PARAMS = ["steps", "pictos", "title", "lang"] as const;
