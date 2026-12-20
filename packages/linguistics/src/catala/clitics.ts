// Els pronoms febles que el motor sap posar: el reflexiu (`-se`) i el reflexiu
// amb `en` (`-se'n`). La resta de combinacions (`-hi`, `-ho`, `-li`…) no hi
// són, i el motor baixa de nivell quan en troba una.
import type { Persona } from "../nivells";

export type Clitic = "se" | "se'n";

// La forma plena de cada persona, la que va darrere d'un guionet
const PLENA: Record<Persona, string> = { "1s": "me", "2s": "te", "3s": "se" };

// Davant de vocal o de hac, la forma elidida (`m'`, `t'`, `s'`)
export const comencaPerVocal = (paraula: string): boolean =>
  /^[aeiouàèéíïòóúüh]/i.test(paraula);

// Si la paraula acaba en vocal (no en diftong amb u: «beu» va com una consonant)
const acabaEnVocal = (paraula: string): boolean =>
  /[aeiouàèéíòóú]$/i.test(paraula) && !/[aeiouàèéíòóú]u$/i.test(paraula);

/** El pronom davant del verb: «em rento», «m'he rentat», «me'n vaig», «me n'he anat» */
export const proclitic = (clitic: Clitic, persona: Persona, seguent: string): string => {
  const plena = PLENA[persona];
  const inicial = plena.charAt(0);
  if (clitic === "se'n")
    return comencaPerVocal(seguent) ? `${plena} n'${seguent}` : `${plena}'n ${seguent}`;
  return comencaPerVocal(seguent) ? `${inicial}'${seguent}` : `e${inicial} ${seguent}`;
};

/** El pronom darrere del verb: «renta't», «vesteix-te», «vés-te'n», «rentar-se» */
export const enclitic = (clitic: Clitic, persona: Persona, forma: string): string => {
  const plena = PLENA[persona];
  if (clitic === "se'n") return `${forma}-${plena}'n`;
  return acabaEnVocal(forma) ? `${forma}'${plena.charAt(0)}` : `${forma}-${plena}`;
};
