// Genera la proposta de text d'un pas segons el nivell, a partir de la paraula
// clau d'ARASAAC. És una funció pura: la mateixa entrada dona sempre la mateixa
// sortida, i es pot fer servir a l'app, a l'enllaç profund i al servidor MCP.
import type { Nivell, Persona, Temps, Varietat } from "../nivells";
import { analitza, type Analisi, type TipusArasaac } from "./analitza";
import { enclitic, proclitic } from "./clitics";
import { entradaVerb, type EntradaVerb, type Lexic } from "./lexic";

export interface OpcionsText {
  nivell: Nivell;
  /** Sense valor, la primera persona */
  persona?: Persona;
  /** Només a N4; sense valor, el perfet */
  temps?: Temps;
  /** Sense valor, el central */
  varietat?: Varietat;
  /** El tipus de la paraula clau segons ARASAAC, si se sap */
  tipus?: TipusArasaac;
}

/** Per què la proposta no és al nivell que s'ha demanat */
export type CodiAvis =
  | "no-es-verb"
  | "ambigu"
  | "verb-desconegut"
  | "clitic-no-suportat"
  | "n5-no-es-genera";

export interface Proposta {
  text: string;
  /** El nivell que s'ha demanat */
  demanat: Nivell;
  /** El nivell de la proposta: el demanat, o un de més baix si no se n'ha sabut */
  nivell: Nivell;
  avisos: CodiAvis[];
}

const INDEX_PERSONA: Record<Persona, 0 | 1 | 2> = { "1s": 0, "2s": 1, "3s": 2 };
const HAVER = ["he", "has", "ha"] as const;
const ANAR_PERIFRASTIC = ["vaig", "vas", "va"] as const;

const majuscula = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

const telegrafic = (paraules: string[], maxim: number): string => paraules.slice(0, maxim).join(" ");

type AnalisiVerb = Extract<Analisi, { tipus: "verb" }>;

// El verb conjugat amb el seu pronom, si en té
const nucli = (analisi: AnalisiVerb, entrada: EntradaVerb, persona: Persona, temps: Temps): string => {
  const index = INDEX_PERSONA[persona];
  const { clitic } = analisi;

  // En present, la segona persona és una instrucció: l'imperatiu, amb el pronom darrere
  if (temps === "present" && persona === "2s" && entrada.m !== "")
    return clitic ? enclitic(clitic, persona, entrada.m) : entrada.m;

  const conjugat =
    temps === "present"
      ? entrada.p[index]
      : temps === "perfet"
        ? `${HAVER[index]} ${entrada.pp}`
        : temps === "perifrastic"
          ? `${ANAR_PERIFRASTIC[index]} ${analisi.lema}`
          : entrada.f[index];

  return clitic ? proclitic(clitic, persona, conjugat) : conjugat;
};

/** La frase d'un verb en una persona i un temps («Em rento les mans») */
export const frase = (analisi: AnalisiVerb, entrada: EntradaVerb, persona: Persona, temps: Temps): string =>
  majuscula([nucli(analisi, entrada, persona, temps), analisi.complement].filter((t) => t !== "").join(" "));

const ORDRE: Nivell[] = ["N0", "N1", "N2", "N3", "N4", "N5"];
const finsA = (nivell: Nivell, sostre: Nivell): Nivell =>
  ORDRE.indexOf(nivell) <= ORDRE.indexOf(sostre) ? nivell : sostre;

export const proposaText = (paraulaClau: string, opcions: OpcionsText, lexic: Lexic): Proposta => {
  const { nivell: demanat, persona = "1s", varietat = "central", tipus } = opcions;
  const avisos: CodiAvis[] = [];
  const resposta = (text: string, nivell: Nivell): Proposta => ({ text, demanat, nivell, avisos });

  if (demanat === "N0") return resposta("", "N0");

  // N5 (lectura fàcil) no es genera: es baixa a la frase que sí que se sap fer
  let objectiu: Nivell = demanat;
  let temps: Temps = opcions.temps ?? (demanat === "N3" ? "present" : "perfet");
  if (demanat === "N5") {
    avisos.push("n5-no-es-genera");
    objectiu = opcions.temps && opcions.temps !== "present" ? "N4" : "N3";
    temps = opcions.temps ?? "present";
  }
  if (objectiu === "N3") temps = "present";
  if (objectiu === "N4" && temps === "present") objectiu = "N3";

  const analisi = analitza(paraulaClau, lexic, tipus);

  if (analisi.tipus === "nom") {
    // Sense verb no hi ha frase: com a molt, les paraules soles
    const nivell = finsA(objectiu, "N2");
    if (nivell !== objectiu) avisos.push(analisi.motiu ?? "no-es-verb");
    return resposta(telegrafic(analisi.contingut, nivell === "N1" ? 1 : 3), nivell);
  }

  if (objectiu === "N1") return resposta(analisi.lema, "N1");
  if (objectiu === "N2") return resposta(telegrafic([analisi.lema, ...analisi.contingut], 3), "N2");

  const entrada = entradaVerb(lexic, analisi.lema, varietat);
  if (!entrada) {
    avisos.push("verb-desconegut");
    return resposta(telegrafic([analisi.lema, ...analisi.contingut], 3), "N2");
  }
  return resposta(frase(analisi, entrada, persona, temps), objectiu);
};
