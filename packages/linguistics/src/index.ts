// Motor de nivells lingüístics: el text de cada targeta segons el nivell de la
// seqüència. El fa servir l'app (`apps/web/src/features/text-level`); vegeu
// docs/estudis/ESTUDI-nivells-linguistics.md. El lèxic té una llicència pròpia
// (LGPL): vegeu NOTICE.md
export * from "./nivells";
export { analitza, paraulesDeContingut, type Analisi, type TipusArasaac } from "./catala/analitza";
export { proclitic, enclitic, type Clitic } from "./catala/clitics";
export { carregaLexic, entradaVerb, type EntradaVerb, type Lexic } from "./catala/lexic";
export { proposaText, frase, type OpcionsText, type Proposta, type CodiAvis } from "./catala/genera";
