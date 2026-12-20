# Estudi: que una IA prepari un document de SequenciAAC

*(2026-12-20, branca `ccr-1435e7ab-aebf6j`. Encàrrec de l'usuari: posar al dia el mode de passar
un JSON a la Cerca màgica, que es va fer abans que hi hagués pàgines, perquè faci servir
l'esquema del `.saac`; que una IA, a partir d'una foto amb text o d'una petició escrita, pugui
construir la paraula i el text de cada pictograma, i que faci les preguntes que calguin per saber
quin estil aplicar, si l'article va separat, etc. Estudi per a una implementació posterior: aquí
no hi ha cap canvi de codi.)*

**Resposta curta.** Es pot fer **sense posar cap IA dins de l'app**: la IA és la de l'usuari
(ChatGPT, Claude, Gemini…), que llegeix unes instruccions nostres, fa les preguntes i escriu **un
`.saac` mínim**, amb la mateixa forma que els que desa l'app però sense imatges ni estil sencer.
L'app l'obre (fitxer o enganxat), **busca ella mateixa el pictograma de cada paraula** a ARASAAC,
aplica un dels quatre estils de l'app si la IA n'ha triat un, i l'usuari ho revisa i ho desa. Avui
ja s'obriria, però amb totes les targetes en blanc: falten **tres peces a l'app** (cercar en obrir,
l'estil de l'app per nom i enganxar un text) i **una peça de documentació** (les instruccions per a
la IA, en els cinc idiomes). El format no puja `schemaVersion`.

---

## 1. Què hi ha avui

Hi ha tres maneres d'entrar pictogrames que no són escriure'ls a mà:

| | **JSON `ia` a la Cerca màgica** | **Enllaç de passos** (`?steps=`) | **Obrir un `.saac`** |
|---|---|---|---|
| On és | `parseSearchPhrase` (`MagicSearch/magicSearchUtils.ts`) | `useSequenceLink`, `sequenceLink.ts` (2026-12-20) | `useOpenSaacFile`, `saac/parse.ts` |
| Què porta | `{"ia":[{"word":"…","text":"…"}]}` | `steps`, `pictos`, `title`, `lang` | Tot el document |
| Paraula de cerca ≠ text de la targeta | **Sí** | No | Sí |
| Diverses seqüències | No (la seqüència oberta) | No (una de nova) | **Sí** |
| Estil, pàgina | No | No | **Sí** |
| Busca el pictograma | **Sí** | **Sí** | **No**: llegeix l'`id` d'ARASAAC del fitxer |
| Límits | Cap | 20 passos, 60 caràcters | 20 seqüències (B45) |
| Documentat | **Enlloc** | Ajuda i `llms.txt` | Esquema, fonament 06 |

**Què passa avui si una IA escriu un `.saac` mínim** (comprovat a `parse.ts`):

- Sense `style`, el document pren **El meu estil** de qui l'obre i avisa «sense estil»
  (`withoutStyle`). Sense `page`, la pàgina de qui l'obre. Correcte: és el que volem.
- Un pictograma sense `image` es llegeix com a `source: "none"`: **targeta en blanc** amb la
  paraula, que l'usuari ha de tocar una per una. **Aquí és on falla avui.**
- `namedStyle` ha d'apuntar a un estil de `styles` amb el contingut sencer: la IA hauria de copiar
  tot l'estil «Passos numerats» i equivocar-s'hi. **No hi ha manera de dir «l'estil X de l'app».**
- Un `id` d'ARASAAC escrit per la IA s'accepta tal qual. Les IA en **inventen**, i sortiria un
  pictograma que no toca.

I l'app desa **sempre** `image` (`serialize.ts`): cap fitxer desat per l'app no té un pictograma
sense `image`. Això deixa lliure el significat de «sense `image`» per a la peça 1 (§4).

## 2. On és la IA: la de l'usuari, no la nostra

| | IA de l'usuari (proposta) | IA dins de l'app (`features/ai-search/`, avui un esbós buit) |
|---|---|---|
| Cost | Cap per a nosaltres | Cada petició es paga; no cap al pla gratuït (vegeu `ESTUDI-limits-serveis-gratuits.md`) |
| Foto | La IA de l'usuari ja la llegeix | Caldria pujar-la al nostre servidor |
| Dades | La foto i el text no passen mai per SequenciAAC | Fotos d'infants i de notes de l'escola al nostre servidor: un problema de privacitat que ara no tenim |
| Qualitat | La de la IA que triï l'usuari | La del model que paguem |
| Preguntes | La conversa ja és el lloc per fer-les | Caldria fer una conversa dins de l'app |
| Feina per a nosaltres | Format, lectura i instruccions | Tot això i un servei |

**Proposta:** la IA de l'usuari. Les mateixes peces (format, cerca en obrir, instruccions) serien
la base d'una IA integrada, si algun dia se'n vol una: no es perd res.

## 3. El flux

1. L'usuari obre la seva IA i hi enganxa **les instruccions** (un text copiable de la pàgina
   d'ajuda) o li diu «llegeix `https://sequenciaac.arasaac.org/llms.txt`» (§7).
2. Hi afegeix **la foto** (una recepta, un horari, una nota, una pàgina d'un conte) **o la
   petició** («una seqüència per rentar-se les dents per a un nen de 6 anys»).
3. La IA **pregunta** només el que no pot deduir (§5), amb una proposta per defecte a cada
   pregunta.
4. La IA escriu el **`.saac` mínim** (§4): un fitxer per descarregar si la IA en pot fer, i sempre
   el text dins d'un bloc de codi perquè es pugui copiar.
5. L'usuari el **carrega** (botó **Carrega**, ja accepta `.json` i `.txt`) o l'**enganxa** (peça 3).
6. L'app **busca un pictograma per a cada paraula**, amb la barra de progrés de l'enllaç de passos,
   i avisa de les que no ha trobat.
7. L'usuari **revisa i desa**. Com a l'enllaç de passos, no es desa res sol.

## 4. El format: el `.saac` de sempre, amb tres regles noves

### Opcions

| | **A. `.saac` complet** | **B. `.saac` mínim** (proposta) | **C. Ampliar el JSON `ia`** |
|---|---|---|---|
| Què escriu la IA | Tot: estil sencer, `id` d'imatge | Seqüències, paraula, text i, si cal, l'estil per nom | Una llista de paraules i textos |
| Error de la IA | Alt (centenars de camps) | Baix (poques claus) | Baix |
| Diverses seqüències, títols, estil, paper | Sí | Sí | No, o caldria inventar-ho de nou |
| Un sol format a mantenir | Sí | **Sí** | No: un segon format |
| Es pot desar i tornar a obrir | Sí | Sí: en desar, l'app escriu el `.saac` sencer | No és un document |

**Proposta: B.** És el mateix esquema (`docs/schema/saac-v3.schema.json`), amb el que una IA no pot
saber deixat fora, i tres regles de lectura noves.

### Exemple

```json
{
  "format": "sequenciaac",
  "kind": "document",
  "schemaVersion": 3,
  "meta": { "title": "Rentar-se les dents" },
  "page": { "size": "A4", "orientation": "landscape" },
  "sequences": [
    {
      "title": "Rentar-se les dents",
      "appStyle": "numberedSteps",
      "pictograms": [
        { "word": "raspall de dents", "text": "Agafo el raspall" },
        { "word": "pasta de dents", "text": "Hi poso pasta" },
        { "word": "rentar-se les dents", "text": "Em rento les dents" },
        { "word": "esbandir", "text": "M'esbandeixo la boca" },
        { "word": "menjar", "text": "No m'empasso la pasta", "cross": true }
      ]
    }
  ],
  "lang": "ca"
}
```

### Les regles noves (a decidir: D2–D4)

1. **Un pictograma sense `image` es busca en obrir**, amb `word` a ARASAAC, en l'idioma de `lang`
   (o el de cerca de l'usuari), com fa `findPictogram` de l'enllaç de passos: cerca precisa, si no
   n'hi ha cap la general, i l'ordre de l'usuari (`searchOrder`). Sense resultat, `source: "none"`,
   com avui. Els fitxers desats per l'app no se'n veuen afectats (sempre porten `image`).
2. **Un `id` d'ARASAAC que ve d'una IA es comprova**: si no existeix, es busca per la paraula.
   Proposta: **la IA no n'ha d'escriure cap** (les instruccions ho diuen), i si n'escriu, es
   comprova com fa l'enllaç amb `pictos`.
3. **`sequences[].appStyle`**: la clau d'un dels quatre estils de l'app (`noBorders`,
   `categoryColor`, `toCut`, `numberedSteps`, d'`appStyles.ts`). En obrir es converteix en un
   estil amb nom copiat dins de `styles`, com quan es tria a la Galeria d'estils (fonament 06,
   §1.2); en desar, l'app escriu `namedStyle` i `styles` com sempre, i `appStyle` ja no hi és.
   Sense `appStyle`, la seqüència fa servir l'estil del document (El meu estil de qui l'obre).

**`lang`** a l'arrel: l'idioma de les paraules, per a la cerca. És un camp nou; avui el document no
diu en quin idioma és, i tampoc no cal per a res més.

**Per què no puja `schemaVersion`**: totes tres coses són opcionals i una versió anterior de l'app
les llegeix com fins ara (targetes en blanc, estil del document, `lang` i `appStyle` conservats com
a camps desconeguts). Segons la regla de canvi del fonament 06, cal actualitzar l'esquema, afegir
una fixture (`apps/web/test/fixtures/saac/`) i els tests; la migració no cal.

**Un esquema per a la IA.** Es publica un subconjunt de l'esquema (`/saac-ia.schema.json`, generat
o escrit a mà a partir de `saac-v3.schema.json`) amb només els camps que la IA pot fer servir i els
seus límits. Les IA que poden validar ho fan; les altres el llegeixen com a documentació.

### El JSON `ia` d'abans

Es continua llegint (algú el pot tenir apuntat), però deixa de ser el camí recomanat i no es
documenta. Decisió D7: convertir-lo per dins al `.saac` mínim (una seqüència) perquè hi hagi un
sol camí de lectura, o deixar-lo com està.

## 5. Les preguntes que ha de fer la IA

La regla per a la IA: **com menys preguntes, millor**. Pregunta només el que no pot deduir, una
sola vegada, totes juntes, i amb la resposta per defecte entre parèntesis perquè l'usuari pugui dir
«sí a tot».

| # | Pregunta | Per defecte | Què canvia al fitxer |
|---|---|---|---|
| 1 | En quin idioma? | El de la conversa | `lang`, i la llengua de `word` i `text` |
| 2 | Per a qui és? (edat, si llegeix) | — (només si no es dedueix) | Com de curts són els textos, i quants passos (5–8 per a una seqüència de passos, `ESTUDI-treballs-amb-pictogrames.md`) |
| 3 | Quin treball és? Agenda, passos, primer/després, menú, normes… | El que es dedueixi de la petició | Quantes seqüències i amb quin títol (§2 de l'estudi de treballs) |
| 4 | Quin estil? Els quatre de l'app, o el teu (El meu estil) | Passos numerats per a una seqüència de passos; El meu estil si no | `appStyle` |
| 5 | **L'article, separat o junt?** «el raspall» com un pictograma o com dos | **Junt**: un pictograma per idea | Si `el` és un pictograma propi o forma part de `word` |
| 6 | El text, com una frase («Em rento les mans») o només la paraula («rentar-se les mans»)? | Frase curta en primera persona per a passos, paraula per a taulers | `text` |
| 7 | En majúscules? | No | `text` |
| 8 | Hi ha coses que **no** s'han de fer? | Si la petició en parla | `cross: true` |
| 9 | Paper i orientació | El de l'usuari | `page.size`, `page.orientation` |

**La paraula i el text són dues coses** (és el punt fort del format, i el que la IA ha de fer bé):

- `word` és el que es busca a ARASAAC: **el nom o el verb en infinitiu, sense article ni
  pronoms**, el més comú possible («rentar-se les mans», no «Em rento les manetes»). Una paraula
  rara no troba res.
- `text` és el que es llegeix a la targeta, i pot ser el que es vulgui («Ara em rento les mans»).
  Si no hi és, la targeta diu `word`.
- Una idea per pictograma. Una frase llarga es parteix en diverses targetes, o en diverses
  seqüències si són passos diferents.

**Article separat**: quan l'usuari ho demana (sovint per treballar la frase, en logopèdia), cada
article és un pictograma amb `word` = l'article («el», «la»). ARASAAC té pictogrames d'articles;
cal comprovar-ne la cerca en els cinc idiomes abans d'escriure-ho a les instruccions (F5).

## 6. La foto

- **Què hi pot haver**: una recepta, l'horari de l'escola, una nota per a les famílies, la pàgina
  d'un conte, un cartell d'unes normes, el menú del menjador.
- **Què fa la IA**: llegeix el text, el resumeix en passos o en frases curtes i fa el mateix que
  amb una petició escrita (§5). El text de la foto **no** es copia sencer a les targetes.
- **Privacitat**: la foto va a la IA de l'usuari i **mai** a SequenciAAC. Les instruccions han de
  dir a la IA que **no posi noms, cares ni dades personals** al document (els noms propis d'infants
  d'una nota de l'escola, per exemple), i a l'usuari que tingui en compte el que comparteix amb la
  seva IA. El document que arriba a l'app no porta cap imatge (`assets` d'una IA es rebutgen, D6).

## 7. Les instruccions per a la IA

| On | Què | Per a qui |
|---|---|---|
| `llms.txt` | Una secció nova: el `.saac` mínim, les regles de `word` i `text`, les preguntes de §5, els límits i l'exemple | Les IA que llegeixen la web |
| `/saac-ia.schema.json` | L'esquema reduït (§4) | Les IA que validen |
| La pàgina d'ajuda, secció «Fes un document amb una IA» | Com fer-ho en tres passos i **un text copiable amb les instruccions**, en l'idioma de la pàgina, amb un botó «Copia» | Les persones: el més segur, perquè no totes les IA llegeixen adreces |
| L'app (més endavant, D8) | Un enllaç «Fes-lo amb una IA» al costat de Carrega, que porti a la secció de l'ajuda | Qui no sap que existeix |

Les instruccions copiables són un text tancat, generat pel mateix `scripts/seo/` que fa l'ajuda,
perquè els cinc idiomes diguin el mateix.

## 8. Com arriba a l'app

| | Avui | Què cal |
|---|---|---|
| **Fitxer** descarregat de la IA | **Carrega** ja l'obre (`.saac`, `.json`, `.txt`) | Res, a part de la peça 1 |
| **Text enganxat** | No hi ha on | Peça 3: «Enganxa un document» al costat de Carrega (un `AppDialog` amb un camp de text) o detectar-lo en enganxar-lo a la Cerca màgica, com el JSON `ia` |
| **Enllaç** (`?steps=`) | Fet | Res: queda per als casos d'una sola seqüència sense estil |

**Obrir o afegir?** Avui, Carrega **substitueix** el document obert. Per al que fa una IA hi ha dues opcions (D5): fer el mateix (és un document) o **afegir-ne
les seqüències** al document obert, com l'enllaç de passos, amb el límit de 20. Proposta: si el
document és buit, obrir-lo; si no, preguntar «Obre'l com a document nou / Afegeix-ne les
seqüències».

## 9. Límits i seguretat

El fitxer ve de fora i s'ha de tractar com a tal (ja ho fa `parse.ts`):

- **20 seqüències** (B45) i, per seqüència, **un màxim de pictogrames** (proposta: 60, el de la
  Cerca màgica, `MAX_WORDS`); `word` i `text`, 60 caràcters (com a l'enllaç). El que passi el
  límit es talla i s'avisa.
- Les cerques a ARASAAC, una per paraula, com l'enllaç i la Cerca màgica: amb 20 × 60 serien 1.200
  peticions. Cal un sostre de cerques per obertura (D9) i fer-les de poques en poques, no totes
  alhora (`ESTUDI-limits-serveis-gratuits.md`, ARASAAC).
- **Cap imatge pròpia**: `assets` i `image.source: "own"` d'un fitxer sense historial de l'app es
  descarten (D6), perquè una IA no hi ha de posar imatges.
- **Analítica**: `file_open` ja compta les obertures; caldria saber quines són d'un document per
  cercar (un paràmetre nou) i quants pictogrames s'hi han trobat i quants no, amb
  `pictogram_search` i un `origin` nou, com l'enllaç de passos; **mai** el text
  (`docs/estandards/analitica.md`).

## 10. Decisions obertes

| # | Decisió | Proposta |
|---|---|---|
| D1 | IA de l'usuari o dins de l'app | La de l'usuari (§2) |
| D2 | Sense `image` vol dir «cerca'l» | Sí; i s'accepta també `"image": { "source": "search" }`, més clar per a qui llegeix el fitxer |
| D3 | `id` d'ARASAAC escrits per la IA | Les instruccions diuen que no n'escrigui; si n'hi ha, es comproven |
| D4 | `appStyle` per nom, i quins | Els quatre de l'app, i res = El meu estil |
| D5 | Obrir o afegir | Buit: obrir; amb contingut: preguntar |
| D6 | Imatges pròpies d'un fitxer fet per una IA | Es descarten. Com es distingeix: sense `savedWith` |
| D7 | El JSON `ia` d'abans | Es llegeix convertit al `.saac` mínim i no es documenta |
| D8 | Un enllaç a l'app cap a les instruccions | Sí, a la fase 4 |
| D9 | Sostre de cerques per obertura | 300, i la resta en blanc amb l'avís |
| D10 | Article separat per defecte | Junt (§5) |

## 11. Pla per a la implementació

| Fase | Què | Mida |
|---|---|---|
| F0 | Decidir D1–D10 amb l'usuari | — |
| F1 | **Format**: les regles de §4 a `parse.ts` (sense `image` → per cercar, `appStyle`, `lang`, límits), l'esquema, l'esquema reduït, el fonament 06, la fixture `NN-document-ia.saac` i els tests | M |
| F2 | **Cerca en obrir**: treure `findPictogram` de `useSequenceLink` a una utilitat compartida, fer-la servir en obrir un document amb pictogrames per cercar, amb la barra de progrés i l'avís dels no trobats (`aria-live`), en els cinc idiomes | M |
| F3 | **Enganxar**: «Enganxa un document» (o la Cerca màgica), i obrir o afegir (D5) | S–M |
| F4 | **Instruccions**: secció a `llms.txt`, `/saac-ia.schema.json`, la secció de l'ajuda amb el text copiable en els cinc idiomes, i l'enllaç a l'app (D8) | M |
| F5 | **Proves amb IA de debò** (ChatGPT, Claude, Gemini, una de gratuïta): cinc casos per idioma (una petició de passos, una agenda, la foto d'una recepta, la d'una nota de l'escola i una frase amb l'article separat), i ajustar les instruccions fins que surti un fitxer vàlid sense correccions | M |
| F6 | Analítica (§9) i una notícia de Novetats (`docs/estandards/noticies.md`) | S |

F1 i F2 ja tenen sentit sense IA: un `.saac` escrit a mà o per un altre programa amb només
paraules s'obriria amb els pictogrames.

## 12. Què no s'ha de fer

- **Cap segon format**: el que escriu la IA és un `.saac`. Si el format canvia, canvien tots dos.
- **No confiar en els `id` d'una IA**: s'inventen.
- **No enviar res de l'usuari a cap IA nostra**, ni la foto, ni el text.
- **No desar res sol**: l'usuari revisa i desa, com a l'enllaç de passos.
- **No fer preguntes dins de l'app** per suplir la conversa amb la IA: la conversa ja hi és.
