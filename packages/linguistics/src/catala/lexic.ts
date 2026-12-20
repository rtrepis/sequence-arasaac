// El lèxic de verbs que fa servir el motor: només les formes que necessita,
// tretes del diccionari de Softcatalà (`scripts/estudi/construeix-lexic.ts`).
import { z } from "zod";
import type { Varietat } from "../nivells";

export interface EntradaVerb {
  /** Present d'indicatiu: 1a, 2a i 3a del singular */
  p: [string, string, string];
  /** Imperatiu de 2a del singular (buit als auxiliars) */
  m: string;
  /** Participi masculí singular */
  pp: string;
  /** Futur: 1a, 2a i 3a del singular */
  f: [string, string, string];
}

export interface Lexic {
  verbs: Record<string, EntradaVerb>;
  /** Les diferències del valencià i del balear respecte del central */
  varietats?: Partial<Record<Exclude<Varietat, "central">, Record<string, Partial<EntradaVerb>>>>;
  /** Infinitius que també són noms («esmorzar», «sopar») */
  ambigus: string[];
}

/** L'entrada d'un verb en una varietat: la central amb les diferències a sobre */
export const entradaVerb = (lexic: Lexic, lema: string, varietat: Varietat): EntradaVerb | undefined => {
  if (!Object.hasOwn(lexic.verbs, lema)) return undefined;
  const base = lexic.verbs[lema];
  if (!base || varietat === "central") return base;
  const perVarietat = lexic.varietats?.[varietat];
  const diferencia = perVarietat && Object.hasOwn(perVarietat, lema) ? perVarietat[lema] : undefined;
  return diferencia ? { ...base, ...diferencia } : base;
};

const tres = z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]);
const esquemaEntrada = z.object({ p: tres, m: z.string(), pp: z.string().min(1), f: tres });
const esquemaLexic = z.object({
  verbs: z.record(esquemaEntrada),
  varietats: z
    .object({
      valencia: z.record(esquemaEntrada.partial()).optional(),
      balear: z.record(esquemaEntrada.partial()).optional(),
    })
    .optional(),
  ambigus: z.array(z.string()),
});

/** Valida el JSON del lèxic: un fitxer mal generat no ha d'arribar al motor */
export const carregaLexic = (dades: unknown): Lexic => esquemaLexic.parse(dades);
