// Anàlisi de les paraules clau d'ARASAAC en català per a l'estudi de nivells
// lingüístics (docs/estudis/ESTUDI-nivells-linguistics.md). No forma part de
// l'app.
//
// Entrada: el JSON de `GET https://api.arasaac.org/v1/pictograms/all/ca` (es
// baixa a part: són uns 7,5 MB) i, opcionalment, el `verbs-lt.txt` de
// Softcatalà per mirar quants verbs hi són. Sortida: només xifres agregades i
// uns quants exemples curts (les dades d'ARASAAC són CC BY-NC-SA: no se'n
// desa cap còpia) i, a part i fora del repositori, la llista de lemes verbals
// que fa servir `construeix-lexic.ts`.
//
// Ús: npx tsx scripts/estudi/analitza-arasaac.ts <all-ca.json> <resultat.json> [verbs-lt.txt] [lemes-sortida.txt]
import { readFileSync, writeFileSync } from "node:fs";

interface Paraula {
  type?: number;
  keyword: string;
  meaning?: string;
  plural?: string;
  hasLocution?: boolean;
}

interface Pictograma {
  _id: number;
  keywords?: Paraula[];
  categories?: string[];
  tags?: string[];
  schematic?: boolean;
  aac?: boolean;
  aacColor?: boolean;
}

const [, , rutaDades, rutaResultat, rutaVerbs, rutaLemes] = process.argv;
if (!rutaDades || !rutaResultat) {
  console.error("Ús: analitza-arasaac.ts <all-ca.json> <resultat.json> [verbs-lt.txt] [lemes-sortida.txt]");
  process.exit(1);
}

const pictogrames = JSON.parse(readFileSync(rutaDades, "utf8")) as Pictograma[];
const paraules = pictogrames.flatMap((p) => p.keywords ?? []);

const compta = <T>(valors: T[]): Record<string, number> =>
  valors.reduce<Record<string, number>>((acc, valor) => {
    const clau = String(valor);
    acc[clau] = (acc[clau] ?? 0) + 1;
    return acc;
  }, {});

const percent = (part: number, total: number): number => Math.round((1000 * part) / total) / 10;

// Els infinitius que coneix el diccionari de Softcatalà (VMN, VAN, VSN)
const infinitius = new Set<string>();
if (rutaVerbs) {
  for (const linia of readFileSync(rutaVerbs, "utf8").split("\n")) {
    const [forma, lema, etiqueta] = linia.split(" ");
    if (forma && lema && etiqueta && /^V[MAS]N/.test(etiqueta)) infinitius.add(lema);
  }
}

// Classifica una paraula clau de verb segons la forma
type Patro =
  | "infinitiu sol"
  | "infinitiu + complement"
  | "pronominal (-se, 's)"
  | "pronominal amb en (-se'n)"
  | "altres pronoms (-hi, -ho, -li, 'n...)"
  | "no comença per infinitiu";

const PRONOMINAL = /^\S+?(?:-se|['’]s)$/i;
const AMB_EN = /^\S+?-se['’]n$/i;
const ALTRES = /^\S+?(?:-(?:hi|ho|li|los|les|la|lo|ne|me|te|nos|vos|s'hi|se-la|se-les|se-li)|['’](?:n|l|ls|m|t|hi))$/i;

// L'infinitiu sense pronoms («rentar-se» → «rentar»)
const lema = (primera: string): string =>
  primera
    .toLowerCase()
    .replace(/-se['’]n$/, "")
    .replace(/(?:-se|['’]s)$/, "")
    .replace(/(?:-(?:hi|ho|li|los|les|la|lo|ne|me|te|nos|vos|s'hi|se-la|se-les|se-li)|['’](?:n|l|ls|m|t|hi))$/, "");

const semblaInfinitiu = (paraula: string): boolean =>
  infinitius.size > 0 ? infinitius.has(paraula) : /(?:ar|er|re|ir|ur)$/.test(paraula);

const patro = (clau: string): Patro => {
  const [primera = "", ...resta] = clau.trim().split(/\s+/);
  const p = primera.toLowerCase();
  if (!semblaInfinitiu(lema(p))) return "no comença per infinitiu";
  if (AMB_EN.test(p)) return "pronominal amb en (-se'n)";
  if (PRONOMINAL.test(p)) return "pronominal (-se, 's)";
  if (ALTRES.test(p)) return "altres pronoms (-hi, -ho, -li, 'n...)";
  return resta.length === 0 ? "infinitiu sol" : "infinitiu + complement";
};

const verbs = paraules.filter((k) => k.type === 3);
const patrons = verbs.map((k) => patro(k.keyword));
const exemples = (quin: Patro, quants = 8): string[] =>
  [...new Set(verbs.filter((k, i) => patrons[i] === quin).map((k) => k.keyword))].slice(0, quants);

const lemes = new Set(
  verbs
    .map((k) => lema(k.keyword.trim().split(/\s+/)[0] ?? ""))
    .filter((l) => semblaInfinitiu(l)),
);

// Paraules clau de nom (tipus 2) que són un infinitiu sol: on el tipus decideix
const nomsInfinitiu = paraules.filter(
  (k) => k.type === 2 && /^\S+$/.test(k.keyword.trim()) && infinitius.has(k.keyword.trim().toLowerCase()),
);

const problemes = {
  senseTipus: paraules.filter((k) => k.type === undefined).length,
  ambEspaisDeSobres: paraules.filter((k) => k.keyword !== k.keyword.trim()).length,
  ambMajuscula: verbs.filter((k) => /^[A-ZÀ-Ú]/.test(k.keyword)).length,
  significatMalCodificat: paraules.filter((k) => (k.meaning ?? "").includes("Ã")).length,
  // Negacions («no tocar»), castellanismes o errades («adelantar») i noms mal tipats
  queNoComencenPerInfinitiu: exemples("no comença per infinitiu", 12),
};

const primeres = pictogrames.map((p) => p.keywords?.[0]?.type);
const categories = compta(pictogrames.flatMap((p) => p.categories ?? []));
const nuclear = Object.entries(categories)
  .filter(([nom]) => /core/i.test(nom))
  .reduce<Record<string, number>>((acc, [nom, n]) => ({ ...acc, [nom]: n }), {});

const resultat = {
  font: "API d'ARASAAC, /v1/pictograms/all/ca (CC BY-NC-SA, Sergio Palao / Gobierno de Aragón)",
  data: new Date().toISOString().slice(0, 10),
  pictogrames: pictogrames.length,
  paraulesClau: paraules.length,
  tipusPerParaula: compta(paraules.map((k) => k.type ?? "sense")),
  tipusDeLaPrimera: compta(primeres.map((t) => t ?? "sense")),
  percentPictogramesAmbPrimeraVerb: percent(primeres.filter((t) => t === 3).length, pictogrames.length),
  percentParaulesVerb: percent(verbs.length, paraules.length),
  camps: {
    plural: paraules.filter((k) => k.plural !== undefined).length,
    hasLocution: paraules.filter((k) => k.hasLocution === true).length,
    schematic: pictogrames.filter((p) => p.schematic === true).length,
    aac: pictogrames.filter((p) => p.aac === true).length,
    aacColor: pictogrames.filter((p) => p.aacColor === true).length,
  },
  categoriesNuclears: nuclear,
  verbs: {
    paraules: verbs.length,
    patrons: compta(patrons),
    percentPatrons: Object.fromEntries(
      Object.entries(compta(patrons)).map(([nom, n]) => [nom, percent(n, verbs.length)]),
    ),
    exemples: {
      "infinitiu sol": exemples("infinitiu sol"),
      "infinitiu + complement": exemples("infinitiu + complement"),
      "pronominal (-se, 's)": exemples("pronominal (-se, 's)"),
      "pronominal amb en (-se'n)": exemples("pronominal amb en (-se'n)"),
      "altres pronoms (-hi, -ho, -li, 'n...)": exemples("altres pronoms (-hi, -ho, -li, 'n...)"),
    },
    lemesDiferents: lemes.size,
  },
  nomsQueSonInfinitius: {
    paraules: nomsInfinitiu.length,
    exemples: [...new Set(nomsInfinitiu.map((k) => k.keyword.trim()))].slice(0, 12),
  },
  problemes,
};

writeFileSync(rutaResultat, `${JSON.stringify(resultat, null, 1)}\n`);
if (rutaLemes) writeFileSync(rutaLemes, `${[...lemes].sort().join("\n")}\n`);
console.log(JSON.stringify(resultat, null, 1));
