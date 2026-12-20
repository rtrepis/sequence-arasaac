// Construeix el lèxic de verbs del prototip de nivells lingüístics a partir del
// diccionari de Softcatalà (`catalan-dict-tools`, GPL-2.0+ / LGPL-2.1+).
//
// Entrada: el fitxer `verbs-lt.txt` que genera `fdic-to-lt/conjuga-verbs.pl`
// (format `forma lema etiqueta`, etiquetes de Freeling) i una llista de lemes
// (un per línia). Sortida: un JSON amb només les formes que el motor fa servir
// (present, imperatiu de 2a, participi i futur), en central, i les diferències
// del valencià i del balear.
//
// Amb el quart argument (`noms-lt.txt`, de `fdic-to-lt/flexiona.pl`), hi afegeix
// els infinitius que també són noms («esmorzar», «sopar»): sense el tipus
// d'ARASAAC, el motor no hi fa frase.
//
// Amb el cinquè (`frequencies/frequencies-dict-forms.txt`, del mateix repositori),
// desempata per freqüència les formes vàlides d'una mateixa casella.
//
// Ús: npx tsx scripts/estudi/construeix-lexic.ts <verbs-lt.txt> <lemes.txt> <sortida.json> [noms-lt.txt] [freqüències]
import { readFileSync, writeFileSync } from "node:fs";

type Varietat = "central" | "valencia" | "balear";

// La vuitena posició de l'etiqueta verbal (vegeu el README del diccionari arrel)
const ACCEPTA: Record<Varietat, string> = {
  central: "0CXY",
  valencia: "0VXZ",
  balear: "0BYZ",
};

// Les formes que es desen, amb el prefix de l'etiqueta (sense la V[MAS] inicial)
const CASELLES = {
  p1: "IP1S",
  p2: "IP2S",
  p3: "IP3S",
  m2: "M02S",
  pp: "P00SM",
  f1: "IF1S",
  f2: "IF2S",
  f3: "IF3S",
} as const;
type Casella = keyof typeof CASELLES;

export interface EntradaVerb {
  p: [string, string, string];
  m: string;
  pp: string;
  f: [string, string, string];
}

// Quan el diccionari dona més d'una forma vàlida per a la mateixa casella, es
// tria així: primer la que porta la marca de la varietat (al central, «moco»,
// marcada C, i no «moc», marcada 0), després la més freqüent («trec» i no
// «trac») i, si no, la primera. Aquestes són les excepcions triades a mà
// perquè la freqüència compta homògrafs («té» és també la 3a persona): són
// una decisió editorial que han de revisar les logopedes (hipòtesi, no un fet)
const PREFERIDES: Partial<Record<string, Partial<Record<Casella, string>>>> = {
  tenir: { m2: "tingues" },
  ser: { p1: "soc" },
  haver: { p1: "he" },
};

const MARCA_PROPIA: Record<Varietat, string> = { central: "C", valencia: "V", balear: "B" };

const [, , rutaVerbs, rutaLemes, rutaSortida, rutaNoms, rutaFrequencies] = process.argv;
if (!rutaVerbs || !rutaLemes || !rutaSortida) {
  console.error("Ús: construeix-lexic.ts <verbs-lt.txt> <lemes.txt> <sortida.json>");
  process.exit(1);
}

const lemes = new Set(
  readFileSync(rutaLemes, "utf8")
    .split("\n")
    .map((linia) => linia.trim())
    .filter((linia) => linia !== ""),
);

// formes[lema][casella] = llista de [forma, marca de varietat], en l'ordre del fitxer
const formes = new Map<string, Map<Casella, [string, string][]>>();
for (const linia of readFileSync(rutaVerbs, "utf8").split("\n")) {
  const parts = linia.split(" ");
  if (parts.length !== 3) continue;
  const [forma, lema, etiqueta] = parts as [string, string, string];
  if (!lemes.has(lema) || !/^V[MAS]/.test(etiqueta)) continue;
  const cos = etiqueta.slice(2);
  for (const [casella, prefix] of Object.entries(CASELLES) as [Casella, string][]) {
    if (!cos.startsWith(prefix)) continue;
    const marca = etiqueta[7] ?? "0";
    const perLema = formes.get(lema) ?? new Map<Casella, [string, string][]>();
    const llista = perLema.get(casella) ?? [];
    llista.push([forma, marca]);
    perLema.set(casella, llista);
    formes.set(lema, perLema);
  }
}

const frequencia = new Map<string, number>();
if (rutaFrequencies) {
  for (const linia of readFileSync(rutaFrequencies, "utf8").split("\n")) {
    const [forma, nombre] = linia.split(", ");
    if (forma && nombre) frequencia.set(forma, Number(nombre));
  }
}

let desempats = 0;
const tria = (lema: string, casella: Casella, varietat: Varietat): string | undefined => {
  const candidates = formes.get(lema)?.get(casella) ?? [];
  const valides = candidates.filter(([, marca]) => ACCEPTA[varietat].includes(marca));
  const preferida = varietat === "central" ? PREFERIDES[lema]?.[casella] : undefined;
  if (preferida && valides.some(([forma]) => forma === preferida)) return preferida;
  const propies = valides.filter(([, marca]) => marca === MARCA_PROPIA[varietat]);
  const llista = propies.length > 0 ? propies : valides;
  const diferents = new Set(llista.map(([forma]) => forma));
  if (diferents.size > 1 && varietat === "central") desempats += 1;
  // `sort` és estable: amb la mateixa freqüència es queda l'ordre del fitxer
  const ordenades = [...llista].sort(([a], [b]) => (frequencia.get(b) ?? 0) - (frequencia.get(a) ?? 0));
  return ordenades[0]?.[0];
};

const entrada = (lema: string, varietat: Varietat): EntradaVerb | undefined => {
  const t = (casella: Casella): string | undefined => tria(lema, casella, varietat);
  const [p1, p2, p3, m2, pp, f1, f2, f3] = [
    t("p1"), t("p2"), t("p3"), t("m2"), t("pp"), t("f1"), t("f2"), t("f3"),
  ];
  // Els auxiliars no tenen imperatiu: s'hi deixa el buit i el motor no el demana
  if (!p1 || !p2 || !p3 || !pp || !f1 || !f2 || !f3) return undefined;
  return { p: [p1, p2, p3], m: m2 ?? "", pp, f: [f1, f2, f3] };
};

const central: Record<string, EntradaVerb> = {};
const diferencies: Record<Exclude<Varietat, "central">, Record<string, Partial<EntradaVerb>>> = {
  valencia: {},
  balear: {},
};
const sensePresencia: string[] = [];

for (const lema of [...lemes].sort()) {
  const base = entrada(lema, "central");
  if (!base) {
    sensePresencia.push(lema);
    continue;
  }
  central[lema] = base;
  for (const varietat of ["valencia", "balear"] as const) {
    const altra = entrada(lema, varietat);
    if (!altra) continue;
    const diff: Partial<EntradaVerb> = {};
    if (altra.p.join() !== base.p.join()) diff.p = altra.p;
    if (altra.m !== base.m) diff.m = altra.m;
    if (altra.pp !== base.pp) diff.pp = altra.pp;
    if (altra.f.join() !== base.f.join()) diff.f = altra.f;
    if (Object.keys(diff).length > 0) diferencies[varietat][lema] = diff;
  }
}

// Les formes de nom (etiqueta NC…) que coincideixen amb un infinitiu del lèxic
const ambigus = new Set<string>();
if (rutaNoms) {
  for (const linia of readFileSync(rutaNoms, "utf8").split("\n")) {
    const [forma, , etiqueta] = linia.split(" ");
    if (forma && etiqueta?.startsWith("NC") && Object.hasOwn(central, forma)) ambigus.add(forma);
  }
}

const sortida = {
  font: "Softcatalà, catalan-dict-tools (GPL-2.0-or-later / LGPL-2.1-or-later)",
  verbs: central,
  varietats: diferencies,
  ambigus: [...ambigus].sort(),
};
writeFileSync(rutaSortida, `${JSON.stringify(sortida)}\n`);
console.log(
  JSON.stringify({
    lemesDemanats: lemes.size,
    lemesAmbFormes: Object.keys(central).length,
    sensePresencia: sensePresencia.length,
    diferenciesValencia: Object.keys(diferencies.valencia).length,
    diferenciesBalear: Object.keys(diferencies.balear).length,
    ambigus: ambigus.size,
    casellesAmbDesempat: desempats,
    bytes: Buffer.byteLength(JSON.stringify(sortida)),
  }),
);
