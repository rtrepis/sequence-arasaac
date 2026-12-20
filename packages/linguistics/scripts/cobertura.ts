// Cobertura del motor sobre totes les paraules clau de verb (tipus 3)
// d'ARASAAC en català, i una mostra aleatòria (llavor fixa) per revisar-la a
// mà. Prova fora de mostra: el lèxic i les regles no s'han ajustat amb
// aquestes paraules.
//
// Ús: npx tsx scripts/cobertura.ts <all-ca.json> <resultat.json> <mostra.json>
import { readFileSync, writeFileSync } from "node:fs";
import { carregaLexic, proposaText, type Lexic } from "../src";
import lexicJson from "../src/catala/lexic-ca.json";

const lexic: Lexic = carregaLexic(lexicJson);

interface Pictograma {
  _id: number;
  keywords?: { type?: number; keyword: string }[];
}

const [, , rutaDades, rutaResultat, rutaMostra] = process.argv;
if (!rutaDades || !rutaResultat || !rutaMostra) {
  console.error("Ús: cobertura.ts <all-ca.json> <resultat.json> <mostra.json>");
  process.exit(1);
}

const pictogrames = JSON.parse(readFileSync(rutaDades, "utf8")) as Pictograma[];
// Les paraules clau de verb, sense repetir i sense espais de sobres
const claus = [
  ...new Set(
    pictogrames.flatMap((p) => (p.keywords ?? []).filter((k) => k.type === 3).map((k) => k.keyword.trim())),
  ),
].sort();

const avisos: Record<string, number> = {};
let generades = 0;
for (const clau of claus) {
  const proposta = proposaText(clau, { nivell: "N3", tipus: "verb" }, lexic);
  if (proposta.nivell === "N3") generades += 1;
  for (const avis of proposta.avisos) avisos[avis] = (avisos[avis] ?? 0) + 1;
}

// Generador pseudoaleatori amb llavor (mulberry32): la mostra es pot repetir
const aleatori = (llavor: number) => () => {
  let t = (llavor += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const atzar = aleatori(20261220);
const barrejades = claus
  .map((clau) => ({ clau, ordre: atzar() }))
  .sort((a, b) => a.ordre - b.ordre)
  .map(({ clau }) => clau);

const mostra = barrejades.slice(0, 100).map((clau) => {
  const n3 = proposaText(clau, { nivell: "N3", tipus: "verb" }, lexic);
  return {
    clau,
    nivell: n3.nivell,
    n3_1s: n3.text,
    n3_2s: proposaText(clau, { nivell: "N3", persona: "2s", tipus: "verb" }, lexic).text,
    n4_perfet: proposaText(clau, { nivell: "N4", tipus: "verb" }, lexic).text,
  };
});

const resultat = {
  paraulesClauDeVerb: claus.length,
  n3Generades: generades,
  percentN3Generades: Math.round((1000 * generades) / claus.length) / 10,
  avisos,
};
writeFileSync(rutaResultat, `${JSON.stringify(resultat, null, 1)}\n`);
writeFileSync(rutaMostra, `${JSON.stringify(mostra, null, 1)}\n`);
console.log(JSON.stringify(resultat));
