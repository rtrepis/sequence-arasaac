# Estudi: nivells lingüístics i conjugació en català

> **Estat**: estudi de viabilitat (2026-12-20). No hi ha res implementat a l'app.
> **Decisió d'en Ramon (2026-12-21)**: la implementació es fa en una branca a part, i després
> es decideix què va a `master`. **La part MCP queda aparcada**: la fase 1 és només l'opció A
> (regles al navegador); l'opció D queda per quan es reprengui l'MCP.
> **Implementació (2026-12-21, branca `feature/nivells-linguistics`, no fusionada)**. En Ramon
> va decidir: la paraula d'ARASAAC no canvia i el text es calcula a partir d'ella, com l'estil;
> el nivell és **de cada seqüència** (`sequences[].textLevel`), no del document; el nivell per
> defecte de les seqüències noves és una preferència del **panell d'usuari** (secció d'idiomes);
> es canvia al «⋯» de la seqüència i a la columna de la vista. El lèxic va com a fitxer a part
> amb la LGPL (`packages/linguistics/NOTICE.md`); els detalls de llicència es tanquen si es tira
> endavant. Hi ha N0–N4 amb persona, temps i variant. Per tant, **la pregunta 1 de l'apartat 11
> ja té resposta** (per seqüència, no per document), i el camp `textSource` de l'apartat 2 no
> cal: el text automàtic no es desa, i un text escrit a mà és el `text` de sempre.
> El prototip és a la branca `spike/nivells-linguistics` (paquet `packages/linguistics`) i **no
> s'ha de fusionar**. Els scripts d'anàlisi són a `scripts/estudi/` i els resultats agregats a
> `scripts/estudi/resultats/arasaac-ca.json`.
>
> Convenció d'aquest document: **[Fet]** = verificat al codi, a les dades o en una font citada
> que s'ha consultat; **[Hipòtesi]** = proposta o suposició que cal validar; **[No verificat]**
> = el que l'encàrrec afirmava i no s'ha pogut comprovar des d'aquesta sessió.

## 1. Resum executiu

1. **És viable fer N1–N4 en català central, al navegador, sense servidor.** El prototip
   (lèxic estàtic tret de Softcatalà + regles) genera la frase en present del 97,7% de les 2.167
   paraules clau de verb diferents d'ARASAAC en català, i baixa de nivell (amb avís) a la resta.
2. **Encert**: sobre una mostra aleatòria de 100 paraules clau reals d'ARASAAC, no vistes en
   ajustar el motor, la 1a persona del present (N3) i el perfet (N4) surten bé en 95 de 95; l'imperatiu,
   en 93 de 95 (1 error clar, 1 dubte). Ho ha revisat l'agent, no cap logopeda: **és provisional**.
3. **El lèxic pesa poc**: els 1.009 verbs d'ARASAAC ocupen 27 KB amb gzip (central) i 51 KB amb
   el valencià i el balear. Es pot carregar només quan algú tria un nivell.
4. **El tipus d'ARASAAC és imprescindible**: `type` 3 = verb, verificat (coincideix amb la taula de
   Fitzgerald de l'app). Sense el tipus, 35 infinitius del lèxic són també noms («esmorzar»,
   «sopar») i el motor ha de baixar de nivell.
5. **N5 (lectura fàcil) no es pot generar amb regles**: es deixa a la persona o a un assistent
   (LLM) amb revisió humana.
6. **Recomanació: opció D (híbrid)** — el motor de regles al client (opció A) és la font de
   veritat i l'únic que escriu text a l'app; un LLM, via MCP, només proposa i el motor el valida.
   **L'MCP està aparcat (2026-12-21)**: de moment, només l'opció A.
   Fase 1: N0–N3 en central. Abans de res cal: la validació de dues logopedes, la llicència del
   lèxic (LGPL) i la decisió d'en Ramon sobre on viu el nivell (§8.4).

## 2. Estat actual del codi

### 2.1 Com es representa un pas [Fet]

- Un pas és un `PictSequence` (`packages/shared-types/src/sequence.ts`): `img.searched.word` és
  la paraula amb què es va buscar (normalment la paraula clau d'ARASAAC), `text?` és el text que
  la persona ha escrit a mà, i la targeta pinta `text || img.searched.word`
  (`components/PictogramCard/PictogramCard.tsx:59`, `PictEditModal.tsx:249`).
- **No hi ha cap camp que digui d'on surt el text.** Avui només es distingeix «ha escrit
  alguna cosa» (`text` definit) de «no» (es veu la paraula). Per complir el principi 3 («mai
  no se sobreescriu un text editat a mà») caldrà un camp nou (§8.4).
- La categoria de Fitzgerald del pictograma surt del `type` de la **primera** paraula clau
  (`extractPictCategory`, `features/pictogram/api/arasaacClient.ts`) amb la taula
  `apps/web/src/data/fitzgeraldColors.ts`: 1 nom propi, 2 nom, 3 verb, 4 descriptiu, 5 social,
  6 miscel·lània. Aquesta categoria es desa al `.saac` (`V3Pictogram.category`). **El motor pot
  fer servir `category === "verb"` com a tipus sense tornar a demanar res a ARASAAC.**

### 2.2 On es fa la cerca a ARASAAC [Fet]

- `features/pictogram/api/arasaacClient.ts`: `searchPictogramByWord` (`/pictograms/{locale}/bestsearch|search/{word}`),
  `fetchPictogramData` (`/pictograms/{locale}/{id}`) i `fetchKeywordsForLocale` (`/keywords/{locale}`).
- Hi passen la cerca màgica (`useSearchPictogram`), la targeta i l'enllaç profund
  (`useSequenceLink`).

### 2.3 Com es desa al `.saac` [Fet]

- `V3Pictogram` (`features/sequence/saac/types.ts`): `word`, `text?`, `category?`, `image`,
  `style?`, i `[unknown: string]: unknown`. Els camps desconeguts es conserven en llegir i es
  tornen a escriure (`docs/fonaments/06-compatibilitat-i-dades.md`), i l'ADR-005 (decisió 10) ja
  va afegir camps opcionals sense pujar `schemaVersion`.

### 2.4 Idiomes [Fet]

- Interfície: `LANGS_APP` (`packages/i18n`), ca/es/en/fr/it. Cerca: `state.ui.lang.search`,
  qualsevol idioma d'ARASAAC (`configs/languagesConfigs.ts`), **inclòs `val` (valencià) com a
  idioma separat** d'ARASAAC. Això vol dir que la varietat valenciana podria tenir també paraules
  clau pròpies (no s'ha analitzat).

### 2.5 Enllaç profund, `llms.txt` i MCP [Fet]

- L'enllaç `?steps=…&pictos=…&title=…&lang=…` existeix: `features/sequence/utils/sequenceLink.ts`,
  `useSequenceLink.ts`, i la llista de paràmetres a `shared/constants/sequenceLinkParams.ts`
  (que l'analítica fa servir per no enviar mai text escrit per una persona).
- El `/llms.txt` el genera `apps/web/scripts/seo/prerender.ts` (`llmsTxt()`), en anglès, i ja hi
  explica l'enllaç.
- **No hi ha cap servidor MCP al repositori**, ni els fitxers `prompts/seo-i-ia-sequenciaac.md` i
  `prompts/connector-mcp-sequenciaac.md` que citava l'encàrrec: no existeix la carpeta `prompts/`.

### 2.6 On s'enganxaria el motor [Hipòtesi]

Una funció pura, `proposaText(paraulaClau, opcions, lexic) → { text, nivell, demanat, avisos }`,
en un paquet del monorepo sense React (`packages/linguistics`, com `packages/i18n`), perquè la
puguin importar:

| Qui | On | Per a què |
|---|---|---|
| Cerca màgica | `useSearchPictogram` | El text del pas nou, al nivell del document |
| Enllaç profund | `useSequenceLink` | Els passos que arriben amb `nivell=` |
| Acció «Text al nivell…» | un thunk de `documentSlice` | Regenerar els textos automàtics d'una seqüència |
| `llms.txt` | `scripts/seo/prerender.ts` | La secció de nivells, generada de la definició |
| Servidor MCP (futur, **aparcat**) | `apps/api` o un servei a part | El paràmetre `nivell` de `crear_sequencia` i la validació de propostes d'un LLM |

## 3. Dades d'ARASAAC en català [Fet]

Script: `scripts/estudi/analitza-arasaac.ts`. Entrada: **tota la població**, no una mostra
(`GET /v1/pictograms/all/ca`, baixat el 2026-12-20). Resultat complet:
`scripts/estudi/resultats/arasaac-ca.json` (només xifres i exemples curts: les dades són CC
BY-NC-SA i no se'n desa cap còpia).

| Mesura | Valor |
|---|---|
| Pictogrames | 13.947 |
| Paraules clau | 20.404 |
| Paraules clau de `type` 3 (verb) | 4.412 (21,6%); 2.167 de diferents |
| Pictogrames amb la primera paraula clau de verb | 2.877 (20,6%) |
| `type` per paraula clau | 1: 860 · 2: 12.389 · 3: 4.412 · 4: 1.479 · 5: 331 · 6: 841 · sense: 92 |
| Lemes verbals diferents | 1.008; amb els de la referència, 1.010, dels quals 1.009 són al diccionari de Softcatalà |
| Camp `plural` a la paraula clau | 8.103 paraules clau |
| `schematic` / `aac` / `aacColor` | 3.768 / 861 / 159 pictogrames |
| Categories de vocabulari nuclear | 14 (`core vocabulary-*`), p. ex. comunicació 357, coneixement 138 |

**Què vol dir cada `type`** (mostra aleatòria de 15 per tipus, i coincideix amb la taula de
Fitzgerald de l'app): 1 noms propis («Zamora», «Buda»); 2 noms comuns («florista», «cel»); 3
verbs («caminar», «rentar la finestra»); 4 descriptius («furiós», «marró», però també «dimarts
passat»); 5 frases socials («com et dius?», «s'ha acabat»); 6 miscel·lània (hores, pronoms,
«qui»).

**Patrons de les paraules clau de verb** (4.412):

| Patró | % | Exemples |
|---|---|---|
| Infinitiu sol | 58,7 | «banyar», «beure», «cuinar» |
| Infinitiu + complement | 35,9 | «raspallar les dents», «veure la televisió» |
| Pronominal (`-se`, `'s`) | 3,9 (172) | «eixugar-se les mans», «mocar-se», «despertar-se» |
| Pronominal amb `en` (`-se'n`) | 0,05 (2) | «recordar-se'n» |
| Altres pronoms | 0,05 (2) | «haver-hi una tempesta», «fer-ho bé» |
| No comença per infinitiu | 1,4 (62) | negacions («no tocar»), castellanismes o errades («adelantar», «taladrar»), noms mal tipats («capvespre», «alba») |

**Casos problemàtics**:

- **Els pronominals són pocs**: només 172 paraules clau. Molts pictogrames d'higiene diuen
  «rentar el cabell», «assecar les mans», sense `-se`. Generar «Em rento el cabell» d'aquí
  demanaria saber que l'acció és reflexiva: el motor no ho fa (fa «Rento el cabell», correcte però
  amb un altre sentit). **Cal decidir-ho amb ARASAAC o amb les logopedes.**
- 30 paraules clau de **nom** són un infinitiu sol («sopar», «menjar», «esmorzar», «somriure»): és
  el tipus el que diu quina és.
- 92 paraules clau **sense tipus** (79 sense el camp, 13 amb `null`).
- 244 paraules clau amb **espais de sobres** («eixugar »): cal netejar-les (l'app ja ho fa a l'enllaç).
- 7.315 **`meaning` mal codificats** (UTF-8 llegit com a Latin-1: «pÃ¨l» per «pèl»). Les paraules
  clau estan bé; només afecta la definició. Val la pena dir-ho a ARASAAC.
- **Varietats a la mateixa llista**: hi ha lemes valencians a les paraules clau en català
  («eixir», «traure»).
- Cap paraula clau de verb no porta **possessius** («les meves mans»): el problema de la
  concordança del possessiu amb la persona no es dona amb les dades d'avui.

## 4. Matriu d'opcions

| Criteri | A. Lèxic estàtic + regles al client | B. Servei sense estat (verbecc) | C. LLM via MCP | D. Híbrid (A + C validat per A) | E. Reutilitzar Jocomunico |
|---|---|---|---|---|---|
| Precisió N1–N4 | Alta i mesurada (§5) | Alta en conjugació; no sap pronoms ni complements d'ARASAAC [Hipòtesi] | Alta però no determinista | La d'A; C només hi afegeix N5 | Desconeguda; dissenyat per a frases de diversos pictogrames |
| Mida | 27 KB gzip (central), 51 KB amb varietats, càrrega diferida | 0 al client | 0 al client | La d'A | Tot un sistema PHP/MySQL [Fet: repositoris `narum/jocomunico*`] |
| Fora de línia | Sí | No | No | A sí; C no | No |
| Privacitat | Res no surt del navegador | El text va a un servidor | El text va a un tercer (l'assistent de la persona) | A: res; C: només si la persona fa servir un assistent | Servidor |
| Domini d'ARASAAC (sense servidor) | Compatible | **Incompatible** | No hi afecta (l'assistent és fora) | Compatible | Incompatible |
| Llicència | GPL-2.0+ / LGPL-2.1+ (Softcatalà) | LGPL-3.0 [Fet: metadades de GitHub] | La del proveïdor | La d'A | **Sense llicència declarada** als repositoris principals (cal permís dels autors) [Fet] |
| Cost | 0 | Render (s'adorm als 15 min) | 0 per a l'app | 0 | Alt |
| Manteniment | Regenerar el lèxic si ARASAAC afegeix verbs | Un servei més | Prompts | A + prompts | Alt |
| Accessibilitat | Immediat, sense espera | Espera de xarxa (i el despertar de Render) | — | Immediat | — |

**E (Jocomunico)**: els repositoris `narum/jocomunico`, `jocomunico2` i `jocomunico3` (aquest,
actiu el 2025-12-29) no declaren llicència a GitHub; `jocomunicoLAB` i `jocomunicoapp` són MIT però
de 2016–2017. No se n'ha llegit el codi (fora de l'abast d'aquesta sessió). La tesi de
Pahisa-Solé (2017) és la referència conceptual (analitzador sintacticosemàntic + generador per a
**frases de diversos pictogrames**); el nostre problema és més petit (una paraula clau → una frase)
i n'hi ha prou amb A. Val la pena preguntar als autors per les seves llistes de patrons verbals.

**spaCy (`ca_core_news_*`)**: innecessari per generar; no s'ha avaluat.

## 5. Resultats del prototip

Branca `spike/nivells-linguistics`, paquet `packages/linguistics`:

- `src/nivells-linguistics.json` + `src/nivells.ts`: la definició única (validada amb zod) i dos
  generadors d'exemple (`seccioLlmsTxt`, `parametreMcpNivell`).
- `src/catala/`: `analitza.ts` (verb, pronom i complement de la paraula clau), `clitics.ts`
  (proclítics i enclítics, amb elisió), `genera.ts` (`proposaText`), `lexic.ts` (tipus i
  validació zod del lèxic) i `lexic-ca.json` (1.009 verbs, generat).
- `scripts/estudi/construeix-lexic.ts` (branca principal): genera el lèxic del diccionari de
  Softcatalà.
- Proves: `test/motor.test.ts` (13 proves unitàries) i `test/avaluacio.test.ts` (mesura).
  `npx vitest run` i `npx tsc --noEmit` nets.

### 5.1 Referència pròpia (dins de mostra)

`test/fixtures/referencia-ca.json`: **109 passos** (36 pronominals, 28 irregulars —fer, anar,
tenir, ser, estar, beure, dir, veure, venir, dormir, sortir, obrir, escriure, llegir, córrer,
caure, riure, prendre, treure, encendre, recollir, omplir, seure, dur, sentir—, 35 regulars i 10
noms), escrits a mà per l'agent **independentment del motor**, amb variants acceptades on n'hi ha
més d'una de correcta («Ves/Vés», «Du/Duu», «He estat/sigut»).

| Nivell | Encert (amb el tipus d'ARASAAC) | Sense el tipus |
|---|---|---|
| N1 | 109/109 | 109/109 |
| N2 | 109/109 | 109/109 |
| N3, 1a persona | 99/99 | 92/99 (7 baixades per ambigüitat) |
| N3, imperatiu | 98/99 | 91/99 |
| N4 perfet | 99/99 | 92/99 |
| N4 perifràstic | 99/99 | 92/99 |
| N4 futur | 99/99 | 92/99 |

**Avís**: aquesta referència **ha servit per ajustar el motor** (dues rondes: abans, N3 1a persona
era 95/99 i l'imperatiu 96/99, per «trac», «moc», «trau»). No és una mesura neta; la de §5.2 sí.

### 5.2 ARASAAC real (fora de mostra)

`scripts/cobertura.ts` (a la branca de l'spike). Resultats a `resultats/cobertura-arasaac.json` i
`resultats/mostra-arasaac-revisada.json`.

- **Cobertura**: de les 2.167 paraules clau de verb diferents, en surt frase N3 en **2.117
  (97,7%)**; 48 baixen per verb desconegut, 2 per pronom no suportat.
- **Mostra aleatòria de 100** (llavor fixa), revisada a mà per l'agent:

| | Generades | Correctes | Errors | Dubtes |
|---|---|---|---|---|
| N3, 1a persona | 95 | 95 | 0 | 3 (dialectals o d'estil) |
| N3, imperatiu | 95 | 93 | 1 | 1 |
| N4 perfet | 95 | 95 | 0 | 0 |
| Baixades | 5, totes justificades | | | |

### 5.3 Errors típics i què els causa [Fet]

1. **Homògrafs a l'imperatiu**: «veure una pel·lícula» → «Ves una pel·lícula» («ves» és
   d'anar; el desempat per freqüència compta les formes de tots els lemes). Solució: preferència
   manual per a veure («veges») o, millor, **no oferir l'imperatiu de verbs on és poc natural** i
   demanar a les logopedes quins són («Mira la televisió» és el que es diria).
2. **Imperatius de compostos de tenir/venir**: «Entreté el nadó» (s'esperaria «entretén» o
   «entretingues»).
3. **Formes vàlides però poc habituals primer**: el diccionari dona diverses formes per casella i
   les marca «0» (totes les varietats). Regla del prototip: primer la marca de la varietat (C per al
   central), després la freqüència (`frequencies-dict-forms.txt` de Softcatalà), després tres
   preferències manuals (tenir → «tingues», ser → «soc», haver → «he»). **100 caselles del lèxic
   n'han hagut de desempatar**: és la llista que han de revisar les logopedes.
4. **Lemes dialectals a les paraules clau en català**: «eixir» → «Ixo» (correcte en valencià); en
   central s'esperaria «sortir». No és un error del motor, sinó de la dada.
5. **Verbs impersonals** («ploure») no tenen 1a persona: baixen de nivell.
6. **Negacions** («no tocar», «no agradar»): baixen a N2. Es podrien fer («No toco»), però no s'ha
   provat.
7. **Reflexius implícits**: «rentar el cabell» → «Rento el cabell» (gramatical, però una
   rutina d'higiene diria «Em rento el cabell»). §3.

### 5.4 Què cobreix el motor [Fet: proves]

- Pronominals: «em rento», «t'has rentat», «s'asseu»; enclítics «renta't», «vesteix-te», «treu-te»
  (diftong), «asseure's»; «-se'n»: «me'n vaig», «me n'he anat», «vés-te'n».
- Temps: present, perfet, perifràstic, futur sintètic (mai «anar a + infinitiu»: hi ha una prova).
- Persones: 1s, 2s (imperatiu en present, indicatiu en els altres temps), 3s.
- Varietats: central, valencià («Em rente les mans») i balear («Em rent les mans») del lèxic.
- Les majúscules del complement es conserven («Vaig a Barcelona»).
- **No** insereix articles: el complement es copia tal com el dona ARASAAC (que ja els porta).

## 6. Protocol de validació científica [Hipòtesi]

1. **Conjunt de referència (gold standard)**: 300 passos, estratificats: 150 de la mostra
   aleatòria d'ARASAAC (el que es veurà de debò), 60 pronominals (hi són tots els 172 candidats), 60
   irregulars, 30 noms i ambigus. Per a cada pas: N1, N2, N3 (1s, 2s, 3s) i N4 (perfet,
   perifràstic, futur) en central.
2. **Dues logopedes independents** marquen cada proposta com a *correcta*, *correcta però poc
   natural* o *incorrecta*, i escriuen la forma esperada si no ho és. No veuen la marca de l'altra.
3. **Acord**: kappa de Cohen per nivell (3 categories). Si κ < 0,6, es revisa el criteri
   amb totes dues abans de continuar; els desacords es resolen amb una tercera persona.
4. **Llindars per activar un nivell** (sobre «correcta», excloent les baixades):
   N1–N2 ≥ 99%; **N3 ≥ 98%**; N4 ≥ 97%; per persona i temps per separat. Per sota, aquella
   combinació no s'ofereix (p. ex. l'imperatiu pot quedar fora a la fase 1).
5. **Per sota del llindar en un pas concret**: el motor ja baixa al nivell anterior i retorna un
   codi d'avís (`no-es-verb`, `ambigu`, `verb-desconegut`, `clitic-no-suportat`, `n5-no-es-genera`).
   La interfície el diu (§7). Una llista d'exclusions (verbs on l'imperatiu no és natural) es manté
   al mateix JSON de la definició.
6. **Revalidació**: cada vegada que es regenera el lèxic, el test d'avaluació ha de mantenir els
   resultats; una baixada és un error de build.

## 7. Proposta d'UX i d'accessibilitat [Hipòtesi, sense implementar]

- **On**: una fila «Text de les targetes» (`SettingRow`) a la columna de la vista d'aquesta
  seqüència i al document (vegeu §8.4), amb un selector de sis opcions amb les etiquetes de la
  definició («Només imatge», «Una paraula», «Dues o tres paraules», «Frase curta», «Frase amb
  temps», «Lectura fàcil») i, a sota, **un exemple en directe** amb el primer pas de la seqüència.
  Cap edat a la interfície.
- **Persona i temps**: dues files més, només quan el nivell és N3 o N4 («Qui ho diu»: jo / tu,
  instruccions / ell o ella; «Quan»: abans / ara / després, amb el temps de cada un).
- **Mai no s'escriu sobre un text fet a mà**: els passos amb text manual es queden; el missatge
  final ho diu («S'han canviat 8 textos; 2 que havies escrit tu no s'han tocat»).
- **Desfer**: l'acció és una sola entrada de l'historial; el missatge porta «Desfés» (regla «tota
  acció acaba amb un missatge», `docs/estandards/feedback-i-accions.md`).
- **Quan baixa de nivell**: la targeta en qüestió porta una marca discreta, i el missatge, que es
  llegeix per `aria-live="polite"`, diu quantes i per què («3 passos s'han quedat en dues paraules:
  no són verbs»).
- **Marcadors de temps i plural**: ARASAAC ja té marcadors visuals de passat i futur, i el camp
  `plural` de les paraules clau (8.103) [Fet]. Proposta: a N4, opció per posar el marcador de passat
  o futur coherent amb el temps triat. Cal comprovar quins paràmetres de l'API els exposen
  (`action`, `plural`) [No verificat].
- **WCAG 2.2 AA**: el selector és un control natiu amb etiqueta visible; l'exemple en directe no
  roba el focus; contrast i mida de toc segons els estàndards de l'app.
- Abans d'implementar-ho cal mirar `docs/estandards/configuracions.md` i obrir un pla (no és cap
  troballa del backlog: no hi era).

## 8. Arquitectura de la font única

### 8.1 Els fitxers [Fet al prototip]

- `packages/linguistics/src/nivells-linguistics.json`: nivells (id, etiqueta, descripció, exemple,
  base, `fiable`, fase), paràmetres (persona, temps, varietat) i regles. Esquema zod a
  `nivells.ts`; un JSON mal format atura les proves.
- `docs/linguistica/nivells.md` (per a humans) **no s'ha creat**: es generaria del JSON en el
  build per no duplicar-lo.

### 8.2 Què se'n genera

- **`/llms.txt`**: `seccioLlmsTxt()` escriu «Nivells de text i com demanar-los». `prerender.ts`
  l'importaria (en anglès: cal la traducció a la definició, o un camp per idioma).
- **Enllaç profund**: `&nivell=N3&persona=1s&temps=present&varietat=central`. Cal afegir-los a
  `SEQUENCE_LINK_PARAMS` (així l'analítica no els envia) i validar-los amb els mateixos `enum` de
  `nivells.ts`; un valor desconegut s'ignora, com fa avui `lang`.
- **MCP**: `parametreMcpNivell()` dona el `{ type, enum, description }` del paràmetre `nivell` de
  `crear_sequencia`. Amb l'opció D, l'eina accepta el text que proposi l'assistent només si el
  motor el reconeix com a forma del mateix verb (validació pel lèxic); si no, posa la del motor.

### 8.3 La versió de l'especificació MCP [No verificat; aparcat el 2026-12-21]

L'encàrrec diu que la revisió 2026-07-28 és sense estat i demana `server/discover`.
**No s'ha pogut comprovar**: `modelcontextprotocol.io` no és accessible des d'aquesta sessió.
Com que **no hi ha cap servidor MCP al repositori**, no n'hi ha cap per actualitzar; quan se'n
faci un, cal llegir l'especificació vigent abans de dissenyar-lo.

### 8.4 On viu el nivell [Hipòtesi: decisió d'en Ramon]

Segons `docs/fonaments/03-model-contingut-estil.md`, document, estil i preferències són tres
coses. El nivell **canvia el text**, i el text és **contingut**: no pot anar a l'estil (ni al
`.saacstyle`), perquè aplicar un estil a un altre document li canviaria les paraules.

- **No a les preferències d'usuari**: qui edita (una mestra) prepara documents per a persones
  diferents amb nivells diferents.
- **Proposta**: al **document** (`content.language: { nivell, persona, temps, varietat }`), perquè un
  document sol ser d'una persona, amb un **retoc opcional per seqüència** (una agenda en present i
  un conte en passat al mateix document). I a cada pictograma, **d'on surt el text**:
  `textSource?: "auto" | "manual"` (sense valor, «manual» si hi ha `text`: és el que passa avui).
- Format: camps opcionals nous. Segons l'ADR-005 (decisió 10) i el lector que conserva els camps
  desconeguts, **no caldria pujar `schemaVersion`**, però sí actualitzar
  `docs/schema/saac-v3.schema.json`, afegir una fixture i la documentació de compatibilitat
  (regla del format `.saac` del `CLAUDE.md`).

## 9. Llicències i riscos

| Recurs | Llicència | Efecte | Cal preguntar |
|---|---|---|---|
| Diccionari de Softcatalà (`catalan-dict-tools`) | GPL-2.0+ / LGPL-2.1+ (doble) [Fet: `LICENSE`] | El lèxic derivat (`lexic-ca.json`) s'hauria de distribuir sota LGPL, com a fitxer separat i substituïble, amb l'atribució. El codi de l'app no queda afectat si el lèxic és un recurs a part (carregat dinàmicament) [Hipòtesi: cal confirmar-ho]. **El repositori de l'app no té fitxer de llicència** | Softcatalà: si un subconjunt de formes en JSON dins d'una web app és compatible amb la LGPL tal com es proposa |
| Freqüències de Softcatalà | Mateix repositori | Només s'usen per generar el lèxic | — |
| ARASAAC (pictogrames i paraules clau) | CC BY-NC-SA (Sergio Palao, Gobierno de Aragón) | Ja s'usa; no s'en desen còpies (només xifres) | Si tenen previst el català a l'API de correcció gramatical; si poden marcar els verbs reflexius; el `meaning` mal codificat |
| verbecc | LGPL-3.0 [Fet: GitHub] | Només servidor (opció B, descartada) | — |
| Jocomunico | Sense llicència declarada (els repositoris principals) [Fet] | No es pot reutilitzar sense permís | Autors (Pahisa-Solé): patrons verbals, avaluació |
| CDI MacArthur-Bates en català | Editorial UOC, obra publicada [No verificat] | No s'ha fet servir | Autors (Serrat i col.): ús de la llista com a indicador |
| Normes de transparència (Frontiers, 2024) | Accés obert [No verificat] | No s'ha fet servir | — |
| spaCy `ca_core_news_*` | GPL-3.0 segons l'encàrrec [No verificat] | No cal | — |

**Riscos**: (1) un text gramatical però poc natural pot passar per bo: la revisió humana és la
defensa; (2) el lèxic queda vell si ARASAAC afegeix verbs (es baixa de nivell, no s'equivoca);
(3) els dubtes dialectals (§5.3) poden molestar a qui fa servir una altra varietat.

## 10. Pla per fases [Hipòtesi]

| Fase | Abast | Estimació |
|---|---|---|
| 0 | Validació: referència de 300 passos, dues logopedes, kappa, llindars (§6). Resposta de Softcatalà sobre la llicència | 2–3 setmanes de calendari, 2 dies de feina |
| 1 | N0–N3 en central, 1a i 3a persona (imperatiu si passa el llindar). Paquet `linguistics`, camp `textSource`, nivell al document, fila a la columna, missatge i desfer, enllaç profund i `llms.txt` | 6–8 dies |
| 2 | N4 (perfet, perifràstic, futur), persona i temps a la interfície, marcadors de temps d'ARASAAC | 4–5 dies |
| 3 | Varietats (valencià, balear; el lèxic ja les porta), castellà (amb l'API de correcció d'ARASAAC o un lèxic propi) | per estimar després de la fase 2 |
| Aparcada | MCP: el paràmetre `nivell` de `crear_sequencia` i N5 amb un LLM validat pel motor (opció D) | quan es reprengui l'MCP |

## 11. Preguntes obertes

**Per a en Ramon**
1. On viu el nivell: document + retoc per seqüència (proposta) o només per seqüència?
2. Fase 1 amb o sense imperatiu?
3. Acceptes un paquet nou `packages/linguistics` i un lèxic de dades LGPL dins del repositori?
4. La llicència del repositori de l'app (no n'hi ha).

**Per a les logopedes**
5. Validar la taula de nivells i les etiquetes (sobretot N2: «rentar mans» o «rentar-se mans»?).
6. Les 100 caselles desempatades del lèxic i les preferències manuals («tingues» o «té», «ves» o «vés»).
7. Verbs on l'imperatiu no és natural («veges»).
8. Si «rentar el cabell» s'ha de convertir en reflexiu a la rutina.
9. La 1a persona com a valor per defecte per a l'agenda.

**Per a ARASAAC**
10. El català a l'API de correcció gramatical.
11. Una marca de verb reflexiu, o paraules clau pronominals per a les accions d'higiene.
12. El `meaning` mal codificat (7.315 paraules clau) i els 92 sense tipus.
13. Quins paràmetres de l'API donen els marcadors de passat, futur i plural.

**Per a Softcatalà**
14. La compatibilitat de la LGPL amb un lèxic JSON derivat dins d'una SPA.

## 12. Referències

- Dowden, P. (1999). *Augmentative and alternative communication for children with motor speech disorders.* Thieme.
- Light, J. (1989). Toward a definition of communicative competence for individuals using AAC. *AAC*, 5, 137–144.
- Brown, R. (1973). *A first language: The early stages.* Harvard University Press.
- Binger, C., Kent-Walsh, J., Harrington, N., & Hollerbach, Q. (2020). Tracking early sentence-building progress in graphic symbol communication. https://pmc.ncbi.nlm.nih.gov/articles/PMC7225017
- Binger, C., & Light, J. (2008). The morphology and syntax of individuals who use AAC.
- Serrat, E., & Aparici, M. (2001). Morphological errors in early verb acquisition: Evidence from Catalan and Spanish.
- Serra, M., Serrat, E., Solé, R., Bel, A., & Aparici, M. *La adquisición del lenguaje.* / UOC, *Adquisició i avaluació del llenguatge.*
- Serrat, E. i col. (2021). *Inventaris del desenvolupament d'habilitats comunicatives MacArthur-Bates en català.* Editorial UOC.
- Pahisa-Solé, J. (2017). *From Telegraphic to Natural Language: an Expansion System in a Pictogram-based AAC Application* (tesi, UAB). https://ddd.uab.cat/pub/tesis/2017/hdl_10803_461189/jps1de1.pdf
- Pahisa-Solé, J., & Herrera-Joancomartí, J. (2017). Testing an AAC system that transforms pictograms into natural language with persons with cerebral palsy. https://www.pubmed.gov/29045194/
- Transparència i translucidesa de 1.525 pictogrames d'ARASAAC (2024). *Frontiers in Psychology.* https://www.frontiersin.org/articles/10.3389/fpsyg.2024.1467796/full
- ARASAAC, API: https://api.arasaac.org/v1 (consultada el 2026-12-20). Correcció gramatical: https://aulaabierta.arasaac.org/en/asterics-aac-communicator-20-gramatical-correction
- Softcatalà, `catalan-dict-tools` (consultat el 2026-12-20): https://github.com/Softcatala/catalan-dict-tools
- verbecc: https://github.com/bretttolbert/verbecc
- Jocomunico: https://github.com/narum
- UNE 153101:2018 EX, lectura fàcil.
- llms.txt: https://llmstxt.org/
- MCP: https://modelcontextprotocol.io/specification/2026-07-28/changelog (no consultada: no accessible)
