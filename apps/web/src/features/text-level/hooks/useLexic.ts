import { useEffect, useState } from "react";
import type { Lexic } from "@sequence-arasaac/linguistics";
import { loadLexic } from "../lexic/loadLexic";

// El que ja s'ha carregat, perquè les targetes que es munten després el tinguin
// d'entrada i no facin un primer pintat amb la paraula sola
let loaded: Lexic | null = null;

/**
 * El lèxic, quan `needed` és cert. Mentre arriba (o si no ha pogut arribar),
 * `null`: qui el fa servir ensenya la paraula d'ARASAAC, com sense nivell.
 */
const useLexic = (needed: boolean): Lexic | null => {
  const [lexic, setLexic] = useState<Lexic | null>(loaded);

  useEffect(() => {
    if (!needed || lexic) return;
    let active = true;
    loadLexic()
      .then((value) => {
        loaded = value;
        if (active) setLexic(value);
      })
      // Sense lèxic, la targeta continua amb la paraula: no es perd res
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [needed, lexic]);

  return needed ? lexic : null;
};

export default useLexic;
