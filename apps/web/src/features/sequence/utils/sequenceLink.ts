// L'enllaç «frase → seqüència»: una adreça de l'edició que porta els passos
// d'una seqüència (`?steps=Despertar-se|Vestir-se`), perquè una persona o un
// assistent d'IA puguin obrir-ne una de començada. Aquí només es llegeix i es
// valida; qui la posa al document és `useSequenceLink`.
import { SEQUENCE_LINK_PARAMS } from "@shared/constants/sequenceLinkParams";

/** Els passos que pot portar un enllaç, com a molt; els de més es tallen */
export const MAX_SEQUENCE_LINK_STEPS = 20;

/** Els caràcters que pot tenir un pas, com a molt */
export const MAX_SEQUENCE_LINK_STEP_LENGTH = 60;

/** Els caràcters del nom de la seqüència, com a molt */
export const MAX_SEQUENCE_LINK_TITLE_LENGTH = 80;

// Els paràmetres que llegeix l'enllaç; la resta de l'adreça no es toca
export { SEQUENCE_LINK_PARAMS };

export interface SequenceLinkStep {
  /** El text del pas, ja net; buit si només n'hi ha l'identificador */
  text: string;
  /** L'identificador d'ARASAAC, si l'enllaç el porta: mana sobre la cerca */
  pictogramId?: number;
}

export interface SequenceLink {
  steps: SequenceLinkStep[];
  /** El nom de la seqüència, si n'hi ha */
  title?: string;
  /** L'idioma dels passos, si l'enllaç el diu */
  lang?: string;
  /** L'enllaç en portava més del màxim, i s'han tallat */
  truncated: boolean;
}

// Treu els caràcters de control i els espais de sobres
const clean = (value: string): string =>
  value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Talla per caràcters de debò, no per unitats UTF-16: un emoji no es parteix
const cut = (value: string, max: number): string =>
  Array.from(value).slice(0, max).join("");

const toPictogramId = (value: string): number | undefined => {
  const trimmed = value.trim();
  if (!/^\d{1,7}$/.test(trimmed)) return undefined;
  const id = Number(trimmed);
  return id > 0 ? id : undefined;
};

/**
 * Llegeix l'enllaç de l'adreça. Torna `null` si no porta cap pas: llavors
 * l'edició s'obre com sempre. `URLSearchParams` ja descodifica l'UTF-8 i els
 * `+`; un `%` mal escrit no hi arriba a fallar, i el text es queda tal qual.
 */
export const parseSequenceLink = (
  search: URLSearchParams,
): SequenceLink | null => {
  const rawSteps = (search.get("steps") ?? "")
    .split("|")
    .map((step) => cut(clean(step), MAX_SEQUENCE_LINK_STEP_LENGTH));
  const rawPictos = (search.get("pictos") ?? "").split(",").map(toPictogramId);

  const amount = Math.max(
    search.get("steps") === null ? 0 : rawSteps.length,
    search.get("pictos") === null ? 0 : rawPictos.length,
  );

  const all: SequenceLinkStep[] = [];
  for (let index = 0; index < amount; index += 1) {
    const text = rawSteps[index] ?? "";
    const pictogramId = rawPictos[index];
    // Un pas sense text ni pictograma (`a||b`) no és cap pas
    if (text === "" && pictogramId === undefined) continue;
    all.push(pictogramId === undefined ? { text } : { text, pictogramId });
  }

  if (all.length === 0) return null;

  const title = cut(
    clean(search.get("title") ?? ""),
    MAX_SEQUENCE_LINK_TITLE_LENGTH,
  );
  const lang = (search.get("lang") ?? "").trim().toLowerCase();

  return {
    steps: all.slice(0, MAX_SEQUENCE_LINK_STEPS),
    ...(title !== "" && { title }),
    // Només un codi d'idioma; qui el fa servir mira si ARASAAC el té
    ...(/^[a-z]{2,3}$/.test(lang) && { lang }),
    truncated: all.length > MAX_SEQUENCE_LINK_STEPS,
  };
};

/** Si l'adreça porta un enllaç de seqüència */
export const hasSequenceLink = (search: URLSearchParams): boolean =>
  search.has("steps") || search.has("pictos");

/** L'adreça sense els paràmetres de l'enllaç, perquè recarregar no el repeteixi */
export const withoutSequenceLink = (search: URLSearchParams): string => {
  const rest = new URLSearchParams(search);
  SEQUENCE_LINK_PARAMS.forEach((name) => rest.delete(name));
  const query = rest.toString();
  return query === "" ? "" : `?${query}`;
};
