// Avaluació contra la referència provisional (`fixtures/referencia-ca.json`):
// mesura l'encert exacte per nivell i escriu el resultat a `resultats/`. No
// falla per un error lingüístic: és una mesura, no una barrera
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { carregaLexic, proposaText, type Lexic, type OpcionsText } from "../src";
import lexicJson from "../src/catala/lexic-ca.json";
import referencia from "./fixtures/referencia-ca.json";

const lexic: Lexic = carregaLexic(lexicJson);

interface Pas {
  clau: string;
  tipus: "verb" | "nom";
  grup: string;
  [camp: string]: string | string[];
}

const CAMPS: { camp: string; opcions: Omit<OpcionsText, "tipus"> }[] = [
  { camp: "n1", opcions: { nivell: "N1" } },
  { camp: "n2", opcions: { nivell: "N2" } },
  { camp: "n3_1s", opcions: { nivell: "N3", persona: "1s" } },
  { camp: "n3_2s", opcions: { nivell: "N3", persona: "2s" } },
  { camp: "n4_perfet", opcions: { nivell: "N4", temps: "perfet" } },
  { camp: "n4_perifrastic", opcions: { nivell: "N4", temps: "perifrastic" } },
  { camp: "n4_futur", opcions: { nivell: "N4", temps: "futur" } },
];

type Resultat = "encert" | "baixada" | "error";

const avalua = (ambTipus: boolean) => {
  const passos = referencia.passos as Pas[];
  const taula: Record<string, Record<Resultat, number>> = {};
  const errors: { clau: string; camp: string; esperat: string | string[]; obtingut: string }[] = [];
  for (const { camp, opcions } of CAMPS) {
    const fila: Record<Resultat, number> = { encert: 0, baixada: 0, error: 0 };
    for (const pas of passos) {
      const esperat = pas[camp];
      if (esperat === undefined) continue;
      const proposta = proposaText(pas.clau, { ...opcions, ...(ambTipus && { tipus: pas.tipus }) }, lexic);
      const acceptats = Array.isArray(esperat) ? esperat : [esperat];
      if (proposta.nivell !== opcions.nivell) fila.baixada += 1;
      else if (acceptats.includes(proposta.text)) fila.encert += 1;
      else {
        fila.error += 1;
        errors.push({ clau: pas.clau, camp, esperat, obtingut: proposta.text });
      }
    }
    taula[camp] = fila;
  }
  return { taula, errors };
};

describe("avaluació contra la referència", () => {
  it("mesura l'encert per nivell, amb i sense el tipus d'ARASAAC", () => {
    const ambTipus = avalua(true);
    const senseTipus = avalua(false);
    const dir = join(__dirname, "..", "resultats");
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "avaluacio.json"),
      `${JSON.stringify({ passos: referencia.passos.length, ambTipus, senseTipus }, null, 1)}\n`,
    );
    console.table(ambTipus.taula);
    console.table(senseTipus.taula);
    console.log(JSON.stringify(ambTipus.errors, null, 1));
    expect(Object.keys(ambTipus.taula)).toHaveLength(CAMPS.length);
  });
});
