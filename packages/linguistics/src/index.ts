// Prova de concepte (spike): motor de nivells lingüístics. No es fa servir
// enlloc de l'app; vegeu docs/estudis/ESTUDI-nivells-linguistics.md
export * from "./nivells";
export { analitza, paraulesDeContingut, type Analisi, type TipusArasaac } from "./catala/analitza";
export { proclitic, enclitic, type Clitic } from "./catala/clitics";
export { carregaLexic, entradaVerb, type EntradaVerb, type Lexic } from "./catala/lexic";
export { proposaText, frase, type OpcionsText, type Proposta, type CodiAvis } from "./catala/genera";
