// El lèxic de formes verbals (derivat del diccionari de Softcatalà, LGPL) es
// carrega com un fitxer a part, `lexic-ca.json`, i no dins del codi de l'app:
// així es pot substituir per una altra versió sense tocar res més, que és el
// que demana la LGPL (vegeu `packages/linguistics/NOTICE.md`). Només es
// demana la primera vegada que una seqüència té un nivell de text.
import lexicUrl from "@sequence-arasaac/linguistics/src/catala/lexic-ca.json?url";
import { carregaLexic, type Lexic } from "@sequence-arasaac/linguistics";

let pending: Promise<Lexic> | null = null;

/** El lèxic, demanat una sola vegada. Si falla, la propera crida ho torna a provar. */
export const loadLexic = (): Promise<Lexic> => {
  if (!pending)
    pending = fetch(lexicUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`lexic ${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then(carregaLexic)
      .catch((error: unknown) => {
        pending = null;
        throw error;
      });
  return pending;
};
