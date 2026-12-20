// La definició dels nivells lingüístics: font única per a l'app, el `/llms.txt`,
// l'enllaç profund i les eines MCP. Es valida amb zod en carregar-la, perquè un
// error al JSON aturi el build i no arribi mai a cap persona.
import { z } from "zod";
import dades from "./nivells-linguistics.json";

export const NIVELLS = ["N0", "N1", "N2", "N3", "N4", "N5"] as const;
export const PERSONES = ["1s", "2s", "3s"] as const;
export const TEMPS = ["present", "perfet", "perifrastic", "futur"] as const;
export const VARIETATS = ["central", "valencia", "balear"] as const;

export type Nivell = (typeof NIVELLS)[number];
export type Persona = (typeof PERSONES)[number];
export type Temps = (typeof TEMPS)[number];
export type Varietat = (typeof VARIETATS)[number];

const parametre = <T extends readonly [string, ...string[]]>(ids: T) =>
  z.array(z.object({ id: z.enum(ids), descripcio: z.string().min(1) })).min(1);

export const esquemaNivells = z.object({
  versio: z.number().int().positive(),
  estat: z.string(),
  parametres: z.object({
    persona: parametre(PERSONES),
    temps: parametre(TEMPS),
    varietat: parametre(VARIETATS),
  }),
  nivells: z
    .array(
      z.object({
        id: z.enum(NIVELLS),
        etiqueta: z.string().min(1),
        descripcio: z.string().min(1),
        exemple: z.string(),
        base: z.string().min(1),
        fiable: z.boolean(),
        fase: z.number().int().min(1),
      }),
    )
    .length(NIVELLS.length),
  regles: z.array(z.string().min(1)),
});

export type DefinicioNivells = z.infer<typeof esquemaNivells>;

export const DEFINICIO_NIVELLS: DefinicioNivells = esquemaNivells.parse(dades);

/**
 * La secció del `/llms.txt` que explica com es demanen els nivells, generada
 * de la mateixa definició. Prova de concepte: el text definitiu seria en
 * anglès, com la resta del `/llms.txt`
 */
export const seccioLlmsTxt = (definicio: DefinicioNivells = DEFINICIO_NIVELLS): string =>
  [
    "## Nivells de text i com demanar-los",
    "",
    "Paràmetres de l'enllaç: `nivell`, `persona`, `temps`, `varietat`.",
    "",
    ...definicio.nivells.map(
      (nivell) =>
        `- \`${nivell.id}\` (${nivell.etiqueta}): ${nivell.descripcio}${nivell.exemple ? ` Exemple: «${nivell.exemple}».` : ""}`,
    ),
    "",
    ...definicio.parametres.persona.map((p) => `- \`persona=${p.id}\`: ${p.descripcio}`),
    ...definicio.parametres.temps.map((t) => `- \`temps=${t.id}\`: ${t.descripcio}`),
    "",
    ...definicio.regles.map((regla) => `- ${regla}`),
  ].join("\n");

/**
 * L'esquema JSON del paràmetre `nivell` d'una eina MCP (`crear_sequencia`),
 * amb la descripció generada de la definició
 */
export const parametreMcpNivell = (definicio: DefinicioNivells = DEFINICIO_NIVELLS) => ({
  type: "string" as const,
  enum: definicio.nivells.map((nivell) => nivell.id),
  description: definicio.nivells
    .map((nivell) => `${nivell.id}: ${nivell.etiqueta}${nivell.exemple ? ` («${nivell.exemple}»)` : ""}`)
    .join("; "),
});
