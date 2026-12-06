# Estudi: quantes seqüències hi caben, i com avisar-ne

*(2026-12-04, branca `claude/sidebar-menu-sequences-awksev`. Encàrrec: ara que a l'edició nova les
seqüències són al menú lateral, com les converses d'un xat, saber quantes en podem guardar amb tot el que l'app ja
desa al navegador, i muntar una estratègia d'avís per al límit.)*

**Resposta curta.** El document **no va a `localStorage`**: va a IndexedDB, on hi ha centenars de
MB com a mínim. Per espai, un document hi pot tenir **milers de seqüències** de text. El que limita
de debò és, per aquest ordre: **la vista i la impressió** (es pinten totes les seqüències alhora),
**el desat al núvol** (un sol `PUT` de 12 MB) i **les imatges pujades**. Proposta: un **límit tou de
30 seqüències per document**, que avisa i deixa continuar, i un **límit dur de 100**, que no en
deixa afegir més i diu què fer. Les xifres són un punt de partida a validar amb un document real a
la tauleta (§5).

## 1. Què desa l'app al navegador, i on

| Què | On | Clau | Mida típica | Qui l'escriu |
|---|---|---|---|---|
| **El document en curs** (totes les seqüències) | IndexedDB `sequenciaac` → `drafts` | `currentDocument` | 2–4 KB per seqüència de 10 pictogrames (§2) | `DocumentDraftSync`, 1 s després de cada canvi |
| **Les imatges pujades** del document | IndexedDB `sequenciaac` → `draftImages` | una per imatge | fins a ~500 KB cadascuna (`imageQuality`) | En pujar-les, un sol cop |
| Configuració de l'anònim (`userUi`) | `localStorage` **i** `sessionStorage` (dues còpies) | `userUi` | pocs KB; **+ el base64 de les imatges del vocabulari personal** | `saveUserUi` |
| Última configuració del compte (`accountUi`) | `localStorage` **i** `sessionStorage` | `accountUi` | pocs KB (sense vocabulari, a propòsit) | `saveAccountUi` |
| Pantalla d'edició triada | `localStorage` | `editLayout` | uns bytes | `useEditLayout` |

Conseqüències:

- **Les seqüències no competeixen amb res de `localStorage`.** L'únic que pot omplir els ~5 MB de
  `localStorage` és el vocabulari personal amb imatges, i això ja té el seu avís
  (`STORAGE_FULL`, `SettingsSaveErrorDialog`). Que el `localStorage` sigui ple **no impedeix** desar
  l'esborrany del document, i a l'inrevés.
- **Les seqüències competeixen amb les imatges pujades**, que són al mateix IndexedDB. Una imatge de
  500 KB ocupa com unes 150–250 seqüències de text.

## 2. Quant ocupa una seqüència

Mesurat amb l'objecte de Redux que es desa a l'esborrany (model «retouches»: el pictograma només
guarda els seus retocs). El que més pesa és `bestIdPicts`, la llista d'alternatives de la cerca
d'ARASAAC, que es guarda sencera (al núvol es retalla a 12, `MAX_STORED_BEST_ID_PICTS`).

| Cas | Bytes per pictograma | Seqüència de 10 pictogrames |
|---|---|---|
| Sense alternatives (pictograma buit o una sola) | ~160 B | ~1,6 KB |
| 12 alternatives (el que es desa al núvol) | ~210 B | ~2,1 KB |
| 40 alternatives (una cerca molt general) | ~350 B | ~3,5 KB |

A sobre, per seqüència: el nom, l'estil assignat i, en mode lliure, el bloc de la pàgina. Uns pocs
centenars de bytes. **Ordre de magnitud: 3 KB per seqüència de text, 10 KB si n'hi ha de llargues.**

## 3. Els sostres, de més baix a més alt

| Sostre | On | Quantes seqüències de 3 KB | Què passa en arribar-hi |
|---|---|---|---|
| **La vista pinta totes les seqüències** del document, cadascuna amb les seves imatges d'ARASAAC | `ViewSequencePage`, la impressió i el PDF | **No és d'espai**: a partir d'unes desenes la vista ja és un full llarg i el PDF pot topar amb el sostre del canvas (B14) | Lentitud a la tauleta, PDF que falla |
| **El menú lateral** llista totes les seqüències | `SequenceNavList` | Sense virtualització, unes centenes sense problema | El menú s'allarga; trobar-ne una costa |
| Cos d'un `PUT /documents` | `express.json({ limit: "12mb" })` | ~4.000 (amb les alternatives retallades a 12) | 413 al desar al núvol |
| Document de Mongo | BSON 16 MB | ~5.000 | Error en desar al núvol |
| **IndexedDB** | El navegador: Chrome fins al ~60 % del disc per origen; Firefox fins al 10 % (o el 50 % amb emmagatzematge persistent); Safari 17+ al voltant del 60 %, i abans ~1 GB amb permís | Centenars de milers | `QuotaExceededError` en escriure l'esborrany → avís `saveError` de `DocumentDraftSync` |

Les xifres dels navegadors són les documentades a la data d'aquest estudi i canvien amb les
versions; cal contrastar-les abans de comunicar-ne cap a l'usuari. El que no canvia és l'ordre:
**l'espai del navegador arriba molt després que la vista i el núvol.**

Dues observacions de costat:

- **L'esborrany es reescriu sencer** a cada canvi (amb un segon de debounce; les imatges no, que van
  a part). Amb un document de 100 seqüències (~300 KB) és un clon estructurat de pocs mil·lisegons:
  no es nota. Amb 1.000 (~3 MB) començaria a notar-se a la tauleta mentre s'arrossega un slider.
- **El `.saac` descarregat** creix igual que l'esborrany i no té cap sostre propi.

## 4. Estratègia d'avís

Principis, presos dels estàndards (`feedback-i-accions.md`) i del que ja fa l'app amb els
pictogrames (`MAX_PICTOGRAMS = 60` a `EditBottomBar`):

- **Tota acció acaba amb un missatge**: «Afegeix una seqüència» diu sempre què ha passat, també quan
  no ha pogut.
- **Mai `disabled` per a un límit**: el botó es pot prémer sempre, i és el missatge el que explica
  per què no s'ha afegit. Un botó gris no diu res.
- **Avisar abans del mur, no al mur**, i només quan cal: res mentre el document és normal.
- **No perdre mai feina**: cap límit no treu res que ja hi sigui. Un document obert de fitxer amb
  més seqüències que el límit dur s'obre sencer; només no se n'hi poden afegir més.

Quatre nivells:

| Nivell | Quan | Què veu l'usuari | On |
|---|---|---|---|
| 0. Normal | < 24 seqüències (80 % del tou) | Res | — |
| 1. A prop | 24–29 | El títol de la secció diu el compte: «Seqüències · 26 de 30» (`text.secondary`, sense color d'alerta) | Menú lateral |
| 2. Límit tou | 30–99 | En afegir-ne una: s'afegeix, i el snackbar és `info`: «S'ha afegit la seqüència 31. Amb tantes, la vista i la impressió van més lentes: potser val la pena començar un document nou.» El compte del títol continua | Snackbar + menú lateral |
| 3. Límit dur | 100 | En prémer «Afegeix una seqüència»: **no s'afegeix**, snackbar `warning`: «Aquest document ja té 100 seqüències, el màxim. Descarrega'l i comença'n un de nou per continuar.», amb l'acció «Descarrega» | Snackbar |

I un cinquè, que no depèn del nombre de seqüències sinó del navegador:

- **4. Navegador ple**: si l'esborrany no es pot escriure (`QuotaExceededError`), ja surt l'avís
  `features.sequence.draft.saveError` («No s'ha pogut desar el document en aquest navegador…»), que
  ja diu què fer. Opcionalment, abans d'arribar-hi, `navigator.storage.estimate()` en arrencar: per sobre del 90 % de la quota, el
  mateix avís en groc, una sola vegada per sessió.

On viu cada peça, si s'aprova:

- Les dues xifres, en una constant compartida a `features/sequence` (com `MAX_PICTOGRAMS`), i no a
  cada botó. *(Corregit el 2026-12-05: en són dos, el «+» de la barra de baix i el botó de les
  pestanyes de l'edició d'abans. El menú lateral ja no n'afegeix, i «Afegeix una seqüència» de la
  vista no en crea cap: col·loca a la pàgina les que el document ja té.)*
- La lògica, en un thunk o un hook únic (`useAddSequence`) que decideixi el nivell i digui el
  missatge, perquè els tres botons no en tinguin cadascun una còpia.
- Els textos, a `packages/i18n` als cinc idiomes.

## 5. Què queda per decidir

1. **Les xifres 30 i 100.** Surten del cost de la vista i de la impressió, no de l'espai. Abans de
   fixar-les cal un document de prova amb 30 i amb 100 seqüències de 10 pictogrames, i mirar a la
   tauleta: el temps de la vista, la impressió i el PDF (B14).
2. **Si el límit dur ha d'existir.** Sense, l'únic mur és el del núvol (§3), que arriba tard i amb un
   error poc clar. Amb, cal decidir què se'n diu a qui obre un fitxer més gran.
3. **Si el nivell 1 val la pena** o n'hi ha prou amb el 2: un compte que apareix al menú és poc
   intrusiu, però és un número més a la pantalla.

L'estratègia és a `docs/BACKLOG-ux.md` com a **B45**.

**Decidit (2026-12-05)**: un sol límit, **estricte, de 20 seqüències** (V6 de
`docs/plans/PLA-vista-nova.md`), més baix que el tou d'aquest estudi. El compte surt al títol del
menú a partir de 16; a 20 no s'afegeix i l'avís diu què fer. No hi ha nivell 2 (avís que deixa
continuar).
