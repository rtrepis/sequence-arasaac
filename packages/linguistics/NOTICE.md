# Avís de llicències de `@sequence-arasaac/linguistics`

Aquest paquet té dues parts, amb llicències diferents.

## 1. El lèxic: `src/catala/lexic-ca.json`

**Llicència: LGPL-2.1 o posterior** (text sencer a `LICENSE-LGPL-2.1.txt`).

- **D'on surt.** Del diccionari de Softcatalà, `catalan-dict-tools`
  (<https://github.com/Softcatala/catalan-dict-tools>). Softcatalà el publica amb
  doble llicència, GPL-2.0-or-later o LGPL-2.1-or-later, i aquí es fa servir la
  LGPL. També surt de la llista de freqüències del mateix repositori
  (`frequencies-dict-forms.txt`), que es fa servir per triar la forma més usual.
- **Versió.** La branca `master` consultada el 2026-12-20. El commit exacte no
  es va anotar en generar-lo; el `HEAD` del 2026-12-21 és
  `23f30bf20e5ccd0d39204cad764152ee17b3f826`. **Pendent**: tornar-lo a generar
  amb un commit fix i anotar-lo aquí.
- **És un extracte modificat.** Només hi ha els 1.009 verbs que surten a les
  paraules clau d'ARASAAC en català, i només les formes que fa servir el motor
  (present, imperatiu de 2a, participi i futur, en les tres primeres persones
  del singular). Quan el diccionari dona més d'una forma vàlida, se n'ha triat
  una amb aquesta regla, en aquest ordre:
  1. la que porta la marca de la variant (central, valencià o balear);
  2. la més freqüent segons la llista de freqüències;
  3. tres preferències triades a mà, només per al central: `tenir` → «tingues»
     (imperatiu), `ser` → «soc», `haver` → «he».
- **Com es torna a fer (la «font» del fitxer).** Amb l'script
  `scripts/estudi/construeix-lexic.ts` d'aquest repositori, a partir dels
  fitxers del diccionari que genera `catalan-dict-tools`. Les instruccions són
  a l'estudi `docs/estudis/ESTUDI-nivells-linguistics.md`.
- **Es pot substituir.** L'app no el porta dins del seu codi: el serveix com un
  fitxer a part (`lexic-ca-<hash>.json`) i el demana només quan una seqüència té
  un nivell de text. Qualsevol versió modificada amb la mateixa forma (la valida
  `carregaLexic`, a `src/catala/lexic.ts`) la pot reemplaçar.

## 2. La resta del paquet

El codi (`src/**/*.ts`), la definició dels nivells (`src/nivells-linguistics.json`)
i les proves són del projecte SequenciAAC i segueixen la llicència del
repositori. **Pendent**: el repositori encara no té cap fitxer de llicència.

## Atribució a l'app

L'app diu, al costat del nivell del text: «Les formes verbals surten del
diccionari de Softcatalà (LGPL)», amb un enllaç a aquest paquet.

## Pendent de confirmar

Aplicar la LGPL a dades, no a codi, és poc habitual. Abans de publicar-ho a
`master` cal confirmar amb Softcatalà que aquest ús (un extracte en JSON, servit
com a fitxer a part en una aplicació web gratuïta) els sembla correcte. Vegeu
l'apartat de llicències de l'estudi.
