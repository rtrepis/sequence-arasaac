// Llegeix la paraula clau d'ARASAAC («rentar-se les mans») i en treu el verb,
// el pronom i el complement. No endevina: si la primera paraula no és un verb
// del lèxic, ho diu, i qui genera el text baixa de nivell.
import type { Clitic } from "./clitics";
import type { Lexic } from "./lexic";

/** El que diu ARASAAC de la paraula clau (`keywords[].type`), si se sap */
export type TipusArasaac = "verb" | "nom" | "altre";

export type Analisi =
  | {
      tipus: "verb";
      lema: string;
      clitic?: Clitic;
      /** El que ve darrere del verb, tal com era («les mans») */
      complement: string;
      /** Les paraules de contingut del complement («mans») */
      contingut: string[];
    }
  | {
      tipus: "nom";
      /** Les paraules de contingut («suc», «taronja») */
      contingut: string[];
      /** Per què no s'ha llegit com a verb, si podia ser-ho */
      motiu?: "ambigu" | "clitic-no-suportat" | "verb-desconegut";
    };

// Articles, preposicions, contraccions i possessius: fora al nivell telegràfic.
// Els possessius àtons («mon», «son») no hi són: «son» també és un nom («tenir son»)
const FUNCIONALS = new Set([
  "el", "la", "els", "les", "lo", "los", "un", "una", "uns", "unes",
  "a", "al", "als", "de", "del", "dels", "amb", "en", "per", "pel", "pels",
  "i", "o", "que", "meu", "meva", "meus", "meves", "seu", "seva", "seus", "seves",
  "teu", "teva", "teus", "teves",
]);

// Una paraula amb apòstrof al davant («l'escola», «d'aigua») perd l'article
const sensePrefixElidit = (paraula: string): string =>
  paraula.replace(/^(l|d|n|s|m|t)['’]/i, "");

/** Les paraules de contingut d'un tros de text, en ordre */
export const paraulesDeContingut = (text: string): string[] =>
  text
    .split(/\s+/)
    .filter((paraula) => paraula !== "")
    .map(sensePrefixElidit)
    .filter((paraula) => paraula !== "" && !FUNCIONALS.has(paraula.toLowerCase()));

// Els pronoms que el motor no sap col·locar encara
const CLITIC_NO_SUPORTAT = /^(.+?)(?:-(?:hi|ho|li|los|les|la|lo|ne|me|te|nos|vos|s'hi|se-la|se-les|se-li)|['’](?:n|l|ls|m|t|hi))$/i;

interface VerbLlegit {
  lema: string;
  clitic?: Clitic;
  noSuportat?: true;
}

const llegeixVerb = (paraula: string): VerbLlegit => {
  const ambEn = /^(.+?)-se['’]n$/i.exec(paraula);
  if (ambEn?.[1]) return { lema: ambEn[1], clitic: "se'n" };
  const reflexiu = /^(.+?)(?:-se|['’]s)$/i.exec(paraula);
  if (reflexiu?.[1]) return { lema: reflexiu[1], clitic: "se" };
  const altre = CLITIC_NO_SUPORTAT.exec(paraula);
  if (altre?.[1]) return { lema: altre[1], noSuportat: true };
  return { lema: paraula };
};

export const analitza = (paraulaClau: string, lexic: Lexic, tipus?: TipusArasaac): Analisi => {
  // Només es passa a minúscules el verb: el complement es queda tal com és
  // («anar a Barcelona»)
  const net = paraulaClau.trim().replace(/\s+/g, " ");
  const [primera = "", ...resta] = net.split(" ");
  const complement = resta.join(" ");
  const llegit = llegeixVerb(primera.toLowerCase());
  // `Object.hasOwn`: una paraula clau com «constructor» no pot trobar el prototip
  const esVerbDelLexic = Object.hasOwn(lexic.verbs, llegit.lema);
  const totes = paraulesDeContingut(net);

  // ARASAAC diu que no és un verb: es fa cas d'ARASAAC
  if (tipus === "nom" || tipus === "altre") return { tipus: "nom", contingut: totes };

  if (!esVerbDelLexic)
    return {
      tipus: "nom",
      contingut: totes,
      ...(tipus === "verb" && { motiu: "verb-desconegut" as const }),
    };

  if (llegit.noSuportat)
    return { tipus: "nom", contingut: [llegit.lema, ...paraulesDeContingut(complement)], motiu: "clitic-no-suportat" };

  // Una sola paraula que és verb i nom alhora («esmorzar», «sopar»): sense el
  // tipus d'ARASAAC no se sap quina és
  if (tipus === undefined && llegit.clitic === undefined && complement === "" && lexic.ambigus.includes(llegit.lema))
    return { tipus: "nom", contingut: totes, motiu: "ambigu" };

  return {
    tipus: "verb",
    lema: llegit.lema,
    ...(llegit.clitic && { clitic: llegit.clitic }),
    complement,
    contingut: paraulesDeContingut(complement),
  };
};
