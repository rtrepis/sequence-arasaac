# Pla: mode lliure de pàgina

> **🗄️ Tancat i arxivat (2026-11-21).** Fet fins al pas 8 (vegeu §13). El que quedava obert ha
> anat a un altre lloc, i **aquí ja no s'hi continua**:
>
> - **«Estil i contingut dels blocs»**, el pla següent que es proposava a §13 i que no es va arribar
>   a escriure (`PLA-estil-i-contingut-dels-blocs.md` no existeix): la part d'**estil** (lletra,
>   color del text i fons d'un bloc) passa a `docs/plans/PLA-estils.md`, §8.5; els **blocs
>   d'imatge**, a **B38** de `docs/BACKLOG-ux.md`.
> - **«Pendent del pas 8»** (§13): passa a `docs/plans/PLA-estils.md`, §8.5, perquè aquell pla
>   redissenya la columna.
> - **Els altres oberts** de §13, «Què queda obert», es queden aquí com a registre; els que
>   continuïn sent un problema s'han d'obrir al backlog.

> **Estat**: pla confirmat (2026-11-06). **Fases 1, 2 i 3 fetes**: el model (ADR-005), l'espai del
> full a la vista i les pàgines amb les seves seqüències (vegeu §11, «Com ha quedat la fase 3»).
> **Revisió de la fase 3** (§12, 2026-11-07): fets R3 (l'estudi dels treballs), R8 (l'esbós de la
> columna, `docs/esbossos/esbos-columna-vista.html`) i el pas 3, **el model** (R1 + R2 + R9, i els estils amb
> nom de R10): ADR-005 revisada, vegeu §12, «Com ha quedat el model». **Pas 4 i 4b fets**
> (2026-11-08): la columna en tres nivells que segueix la pàgina i la selecció (R5), i cada pàgina
> **contínua** (com sempre) o **en blocs**. **Per continuar, comenceu per §13, «Estat a 2026-11-08
> i com continuar»**: hi ha el recull, el que queda obert i l'encàrrec del pas següent (R4).
> **Encàrrec**: `docs/spec-mode-lliure.md`, a la branca `origin/feature/mode-lliure` (no fusionada).
> **Fonaments que mana**: `docs/fonaments/03-model-contingut-estil.md`,
> `docs/fonaments/06-compatibilitat-i-dades.md`, `docs/decisions/ADR-003-model-document-saac-v3.md`.

Aquest pla contrasta l'encàrrec amb el codi d'avui i en fixa l'abast. Allà on el codi i
l'encàrrec no coincideixen, ho diu i proposa per on anar.

## 1. Decisions preses (2026-11-06)

| Pregunta | Decisió |
|---|---|
| Quina interacció | **Plantilla + retoc**: es parteix d'una plantilla de distribució i després cada caixa es pot moure i redimensionar a mà |
| Quantes pàgines | **Diverses pàgines** |
| Qui mana la mida del pictograma | **La caixa**: la graella de dins s'hi ajusta (columnes i mida) |
| On viu | **Visualització** (`/view-sequence`) |
| Espai | **La pàgina ha de quedar tan gran com es pugui**: els ajustos no li poden menjar amplada fixa (§6, «L'espai») |
| Contingut de cada pàgina | **A cada pàgina s'hi posen les seqüències creades**: l'usuari tria quines van a cada pàgina (§6) |
| Repetir | **La mateixa seqüència pot sortir a diverses pàgines.** Sovint un document té una part igual a cada pàgina (§5 i §6, «Repetir una seqüència») |

## 2. Premisses que no es toquen

1. **El mode d'ara és el per defecte** («Disposició: Automàtica / Lliure»). Un document sense
   disposició lliure s'obre i s'imprimeix exactament com avui.
2. **Mil·límetres només a la disposició lliure**, i **el que es veu és el que s'imprimeix**:
   pantalla, paper i PDF surten de la mateixa disposició.
3. **Els pictogrames no es deformen mai**: la caixa no els estira, els reorganitza.
4. **Tot local**: funciona igual amb `VITE_ACCOUNTS_ENABLED=false`.
5. **Res destructiu sense desfer**, i tota acció acaba amb un missatge.
6. **Accessible**: tot el que es fa arrossegant es pot fer sense arrossegar i amb el teclat.
7. **La disposició és del document**: viatja al `.saac`, i les preferències de qui obre no la
   reescriuen mai (B25/B26).
8. **Les regles del repo** (`CLAUDE.md`): TypeScript estricte, colors de `palette.ts`, `SettingRow`,
   textos a `packages/i18n` en tots els idiomes, `npm run typecheck` net.

## 3. El que hi ha avui (i que condiciona el disseny)

- **Un sol full.** La vista pinta un únic `.preview-content` a la mida del paper (menys els 5 mm de
  `PRINT_MARGIN_MM`), amb `overflow: hidden`: el que no hi cap es talla. **No hi ha paginació
  enlloc**: ni a la vista, ni a `usePrintSheet` (clona aquell full), ni a `useDownloadPdf` (el
  captura amb html2canvas i en fa **una** pàgina de jsPDF). «Diverses pàgines» és, doncs, el canvi
  més gran de tot el pla, i només afecta el mode lliure.
- **El format hi té lloc reservat, però amb una forma que ja no serveix.** v3 reserva
  `page.layout: "free"` i `sequences[].frame { x, y, w, h, z }`: **un sol** rectangle per seqüència.
  Amb seqüències repetides, una seqüència pot tenir molts rectangles, i el `frame` no ho pot dir.
  Cap versió de l'app no l'ha escrit mai, així que es pot substituir sense trencar res (§5).
- **Els camps desconeguts de `page` ja es conserven.** `toRedux` només coneix `size`, `orientation`,
  `direction` i `sequenceGap` (`PAGE_KEYS`); la resta va a `saacExtra.page` i `serialize` la torna a
  escriure.
- **El núvol no.** Els validadors de `apps/api/src/modules/documents/validators.ts` són `z.object`
  normals i descarten les claus que no coneixen (P1, punt 5, a `docs/BACKLOG-ux.md`).
- **Les claus de les seqüències són estables.** `documentSlice` només permet esborrar l'última
  seqüència (`deleteLastSequence`) i no reindexa mai: una col·locació pot apuntar a la clau numèrica
  a Redux i a l'`id` de la seqüència al fitxer.
- **La targeta és proporcional a `sizePict`.** Amplada, vores, radis, padding, imatge i lletra es
  multipliquen tots per `pictSize` (`PictogramCard.styled.ts`). Com que l'amplada i la lletra
  escalen igual, el text es parteix igual a qualsevol mida. Conseqüència: **n'hi ha prou de mesurar
  la targeta un cop a mida 1**; la resta és aritmètica pura.
- **Desfer**: només el snackbar d'estil (`styleSlice`, un pas). L'historial general és **B30**, obert.
- **El full es dibuixa amb un `children` de `ViewSquenceSettings`** (748 línies), que ja és massa
  gran per afegir-hi un segon mode a dins.

## 4. Contradiccions amb l'encàrrec, i per on anar

| L'encàrrec diu | El codi o els fonaments diuen | Proposta |
|---|---|---|
| `Page { layers: Layer[] }`, amb `Layer.sequenceId` | v3 reserva un `frame` **a la seqüència** | **Mana l'encàrrec**, perquè la decisió de repetir seqüències ho demana: les col·locacions són de la pàgina i apunten a la seqüència. Cal una ADR nova (ADR-005) que substitueixi la decisió 7 de l'ADR-003 (§5) |
| Afegir `schemaVersion` | Ja hi és (3) | — |
| Seguir `docs/design-conventions.md` | No existeix: són `docs/estandards/` | Es segueixen els estàndards |
| Mòduls `actions/`, `keybindings/`, `input/`, `history/`, `announcer/` | L'app no en té cap, i té Redux | Vegeu §7: funcions pures + Redux, sense marc d'accions propi |
| `locked`, `visible`, `zIndex`, alinear/distribuir, guies, imant | — | **Fora d'aquesta branca.** Primer cal veure si la plantilla + retoc resol la necessitat |
| Una capa no pot sortir de la pàgina; avís fora de l'àrea imprimible | El full **ja és** l'àrea imprimible (paper − 5 mm) | L'origen de coordenades és el full: una caixa dins del full és, per definició, imprimible |

## 5. Model de dades

### Paraules

- **Full**: cadascuna de les pàgines del document en mode lliure (a la interfície, «pàgina 1, 2…»).
  Al codi, `sheet`, que és com l'app ja diu el full imprès (`sheetSurface`, `usePrintSheet`).
- **Col·locació**: una seqüència posada en un lloc d'un full, amb la seva caixa. Una seqüència pot
  tenir zero, una o moltes col·locacions.
- **Comuna**: una col·locació que surt **a tots els fulls**, al mateix lloc.

### Al fitxer (`.saac` v3)

```jsonc
"page": {
  "size": "A4", "orientation": "portrait", "direction": "row", "sequenceGap": 1,
  "layout": "free",
  "sheets": [
    { "id": "sh_1", "placements": [
        { "id": "pl_1", "sequence": "seq_2", "x": 5, "y": 40, "w": 190, "h": 120, "columns": "auto" }
    ] },
    { "id": "sh_2", "placements": [
        { "id": "pl_2", "sequence": "seq_3", "x": 5, "y": 40, "w": 190, "h": 120, "columns": 4 },
        { "id": "pl_3", "sequence": "seq_2", "x": 5, "y": 170, "w": 90, "h": 60, "columns": "auto" }
    ] }
  ],
  "common": [
    { "id": "pl_9", "sequence": "seq_1", "x": 5, "y": 5, "w": 190, "h": 30, "columns": "auto" }
  ]
}
```

- **Tot va dins de `page`**: la disposició és part de la pàgina del document (fonament 03, §3).
  `sheets` i `common` existeixen **només** si `layout` és `"free"`.
- **`sheets`** és una llista ordenada amb `id` estables (principi 6 del fonament 03). L'ordre és el
  de les pàgines.
- **`placements[].sequence`** és l'`id` de la seqüència. Una col·locació que apunta a una seqüència
  que no existeix es descarta en llegir.
- **La mateixa seqüència pot sortir en diversos fulls, i fins i tot dues vegades al mateix** (per
  imprimir-ne còpies per retallar). Cada col·locació té la seva caixa i les seves columnes; el
  contingut i l'estil de vista (espai, alineació) són els de la seqüència, i són els mateixos a
  totes les col·locacions.
- **`common`**: les col·locacions que surten a tots els fulls, pintades **per sota** de les del full.
  Un full nou ja les porta.
- **Origen i unitats**: mm des del cantó superior esquerre del **full** (el `.preview-content`, que
  ja és el paper menys el marge d'impressió). L'àrea útil exclou la franja del peu de llicència.
- **`columns`**: `"auto"` o un enter ≥ 1.
- **Una seqüència sense cap col·locació** (ni als fulls ni a `common`) és al calaix «Sense
  col·locar» (§6). No s'imprimeix, però no es perd.
- **`sequences[].frame` deixa d'estar reservat.** Cap versió no l'ha escrit; es treu de l'esquema i
  del fonament 06, i es llegeix com qualsevol camp desconegut (es conserva, no es fa servir).
- **`schemaVersion` no puja.** El canvi és compatible: `sheets` i `common` són camps nous de `page`,
  i una versió anterior de l'app els conserva com a desconeguts. Obre el document en mode flux (es
  veu diferent, però no perd res), i si el torna a desar, la disposició lliure hi continua. Cal,
  igualment, seguir la regla de canvi: esquema, fonament 06 i una fixture (`16-mode-lliure.saac`:
  dos fulls, una seqüència comuna, una de repetida en dos fulls i una caixa amb columnes fixes).
- **ADR-005** («Disposició lliure: fulls i col·locacions») recull per què el `frame` per seqüència no
  servia i substitueix la decisió 7 de l'ADR-003 («mil·límetres només a `frame`» passa a ser «només
  a les col·locacions»).
- **`size: "FULLSCREEN"` no admet mode lliure**: no té mil·límetres. Vegeu §10, D3.

### A Redux

La disposició lliure deixa de ser un camp desconegut i passa a ser del model, com la pàgina amb B26:

```ts
// packages/shared-types
interface DocumentLayout { direction?; pageSize?; orientation?; mode?: "flow" | "free" }

interface SequencePlacement {
  id: string;
  sequenceKey: number;            // la clau de `content`; al fitxer, l'`id` de la seqüència
  x: number; y: number; w: number; h: number;   // mm
  columns: "auto" | number;
}
interface FreeSheet { id: string; placements: SequencePlacement[] }
interface FreeLayout { sheets: FreeSheet[]; common: SequencePlacement[] }

// DocumentSAAC
freeLayout?: FreeLayout;
```

- `toRedux.ts` i `serialize.ts` els converteixen a la frontera (ADR-003, decisió 10): `sequence`
  (id) ↔ `sequenceKey` (clau), i deixen de tractar `layout`, `sheets` i `common` com a desconeguts.
- **Esborrar una seqüència** (a l'edició) n'esborra totes les col·locacions. Com que és destructiu
  per a la disposició, si en tenia, el missatge de l'edició ho diu.
- **En passar a «Automàtica», `freeLayout` no s'esborra de Redux**: tornar a «Lliure» recupera la
  disposició. En desar en mode flux no s'escriu (el fonament ho exigeix), i per això el canvi de
  mode té «Desfés».
- Esborrany d'IndexedDB: guarda el document de Redux, i per tant la disposició hi viatja sola. Cal
  comprovar-ho amb un test.

## 6. Experiència d'usuari

Tot passa a la pàgina de **Visualització**.

### L'espai: la pàgina, tan gran com es pugui ✅ (fase 2)

**Mesurat abans de fer-ho** (Playwright, document en paper Carta i A4, columna visible):

| Pantalla | Full apaïsat | Full vertical | Què el limita |
|---|---|---|---|
| 1366 × 768 | 887 × 618, escala 0,82 | 431 × 618, escala 0,57 | L'alçada |
| 1440 × 900, 1280 × 800 | escala 0,84–0,96 | escala 0,64–0,74 | L'alçada |
| 1920 × 1080 | escala 1 (el topall) | escala 0,86 | El topall i l'alçada |
| 1024 × 768 (tauleta apaïsada) | escala 0,56 | escala 0,61 | **L'amplada** (la columna) |
| Mòbil | — | — | La columna ja va a sota |

La suposició del pla era que la columna d'ajustos (380 px) era el que feia petit el full. No és
així: en gairebé tots els escriptoris el limita **l'alçada**, i un panell lateral no l'hauria fet
créixer. Per això la fase 2 ha quedat així:

1. **«Ajusta a l'amplada» / «Mostra el full sencer»**: el full s'encabeix a l'amplada i la resta es
   veu baixant. És el que compta de debò: un A4 vertical a 1366 px passa de 431 px a 756 (mida
   real). L'escala continua sense passar mai d'1.
2. **«Amaga els ajustos de la vista» / «Mostra…»**: la columna s'amaga i el full va al mig. Compta
   en pantalles estretes: a 1024 px apaïsat, l'escala passa de 0,56 a 0,82.
3. **La columna empeny el full, no hi sura per sobre**: mentre es toca un ajust se n'ha de veure
   l'efecte sencer, i un panell flotant en tapava un terç. Per això **no** és una capa flotant nova,
   no cal cap `AppSidePanel` i l'estàndard de capes flotants no canvia.
4. **Al mòbil no canvia res**: la columna ja és sota el full, i el full ja fa tota l'amplada.

Tots dos botons van a la barra de dalt, a partir de 900 px, i són estat de la pàgina: no es desen.
La regla és a `docs/estandards/configuracions.md`.

- **El retoc no necessita la columna.** Amb una caixa seleccionada, una **barra petita enganxada a
  la caixa** porta el que es fa sovint: *Columnes*, *A totes les pàgines*, *Copia a la pàgina…*,
  *Treu d'aquesta pàgina*. Les xifres en mm («Posició i mida») viuen a la columna, que és
  l'alternativa sense arrossegar (WCAG 2.5.7).
- **La navegació de pàgines** ocupa una línia a la barra: «‹ Pàgina 1 de 3 ›» i «+ Pàgina». Les
  miniatures de totes les pàgines van a la columna, a la secció «Pàgines», no al costat del full.
- **Queda per guanyar**, si cal: la fila de botons de sobre del full ocupa uns 48 px d'alçada, que
  podrien anar a la barra de l'app.

### Activar-lo

- Fila nova a la secció de pàgina de la columna d'ajustos: **«Disposició: Automàtica / Lliure»**
  (`SettingRow` amb un control segmentat).
- En passar a Lliure per primer cop, totes les seqüències es col·loquen soles amb una disposició
  **que s'assembla al que hi havia**: apilades en files (o en columnes, segons `direction`) a la
  pàgina 1. Si n'hi ha tantes que no hi caben a la mida mínima, es reparteixen en més pàgines.
  Missatge: «Disposició lliure. Pots afegir pàgines, triar una plantilla o moure les caixes.»

### Posar seqüències a una pàgina

Cada pàgina té les seves seqüències, i l'usuari tria quines.

- **«+ Afegeix una seqüència»**, damunt de la pàgina (a la barra, i al mig d'una pàgina buida com a
  botó gran), obre la llista de **totes les seqüències del document**, amb el títol de la pestanya i
  una miniatura dels primers pictogrames. Al costat de cadascuna, on és ja: «sense col·locar», «a
  les pàgines 1 i 3», «a totes les pàgines». Primer surten les sense col·locar.
- **Afegir-la no la treu d'enlloc**: en fa una col·locació nova en aquesta pàgina. Se'n poden triar
  diverses de cop.
- **On cau la que s'afegeix**: la pàgina es torna a repartir amb la plantilla que toca per al nombre
  nou de caixes (1 → sencera, 2 → dues, 3 → tres, 4 → 2 × 2…), en l'ordre en què hi són. Les comunes
  no es mouen: la plantilla reparteix l'espai que deixen lliure. Si la pàgina tenia retocs a mà, se'n
  perden: **sempre amb Desfés**. Després es pot triar una altra plantilla per a aquella pàgina.
- **«Treu d'aquesta pàgina»** (barra de la caixa, columna i Supr) treu **aquesta col·locació**, i prou.
  Si era l'última, la seqüència torna al calaix **«Sense col·locar»**. No s'esborra res del document;
  esborrar una seqüència continua sent cosa de l'edició.
- **El calaix «Sense col·locar»** és una secció de la columna d'ajustos, amb un comptador a la barra quan no és
  buit.
- **Abans d'imprimir o fer el PDF**, un avís si hi ha seqüències sense col·locar o pàgines buides
  («2 seqüències no són a cap pàgina i no sortiran»), amb *Imprimeix igualment* i *Cancel·la*.

### Repetir una seqüència

Dues maneres, segons si la part repetida va sempre al mateix lloc o no:

- **«A totes les pàgines»** (interruptor a la barra de la caixa i a la columna): la col·locació passa a
  ser **comuna**. Surt a totes les pàgines, també a les que es creïn després, i **es mou i es
  redimensiona a totes alhora**. És el cas d'una capçalera, un horari del dia o un «Avui és…». La
  caixa porta una marca discreta (forma i text, «A totes les pàgines») perquè quedi clar que
  moure-la la mou a tot arreu; la marca és d'edició i **no surt al paper ni al PDF**.
  Desactivar-lo la deixa només a la pàgina on s'és, i la treu de les altres (amb Desfés).
- **«Copia a la pàgina…»**: en fa una col·locació nova a la pàgina triada, a la mateixa posició i
  mida, i a partir d'aquí **independent**: moure l'una no mou l'altra. Per quan la part repetida va
  a llocs diferents segons la pàgina, o per a còpies per retallar.
- Amb les dues, **el contingut és un de sol**: canviar un pictograma de la seqüència a l'edició el
  canvia a totes les pàgines on surt. És el motiu de repetir-la i no duplicar-la.

### Plantilles

- Les plantilles són **per pàgina**: cada pàgina pot tenir la seva.
- Secció **«Plantilla d'aquesta pàgina»** a la columna, amb miniatures (botons amb nom accessible):
  *Sencera*, *Dues en files*, *Dues en columnes*, *Tres en files*, *Quatre (2 × 2)*, *Tira a dalt i
  graella a sota*. Només s'ofereixen les que tenen almenys tants espais com caixes té la pàgina.
- Una plantilla és una llista d'espais en **fraccions** de l'àrea útil (0–1) amb un espai fix entre
  caixes. L'àrea útil és la que deixen lliure les comunes. En aplicar-la, les caixes de la pàgina
  hi van en ordre de lectura.
- La plantilla no es desa: és una manera de calcular les caixes, i el que es desa són les caixes.
- Aplicar una plantilla substitueix els retocs d'aquella pàgina: **sempre amb Desfés** (snackbar,
  com l'estil).

### Retoc

- **Seleccionar**: clic o toc a una caixa. Marc i nanses de selecció (contrast ≥ 3:1, colors de
  `palette.ts`; damunt del full, fixos en tots dos temes).
- **Moure**: arrossegar la caixa. **Redimensionar**: quatre nanses de cantonada, ≥ 24 × 24 px
  (44 en tàctil). Pointer Events, amb `touch-action: none` només damunt de les caixes.
- **Sense arrossegar** (WCAG 2.5.7): secció **«Posició i mida»** a la columna d'ajustos per a la caixa
  seleccionada: X, Y, amplada, alçada (mm) i columnes (*Automàtic* o un nombre).
- **Teclat**: les caixes són al tabulador en ordre de lectura (dalt→baix, esquerra→dreta; les
  comunes primer). Amb el focus a una caixa: fletxes = 1 mm, Maj+fletxes = 10 mm, Alt+fletxes =
  redimensionar, Supr = treure d'aquesta pàgina. **Cap drecera amb el focus dins d'un camp de
  text.**
- **Límits**: una caixa no pot sortir del full ni fer-se més petita que el que demana la mida
  mínima del pictograma. La nansa s'atura, i un avís curt ho diu (també per `aria-live`).
- **Nom accessible** de cada caixa: «Rentar-se les mans, 6 pictogrames, també a les pàgines 1 i 3»;
  o «…, a totes les pàgines». Després de moure o redimensionar: «2 files, 3 columnes, pictogrames
  de 42 mm».

### Pàgines

- La vista ensenya **una pàgina cada cop**, tan gran com es pot, amb «‹ Pàgina 1 de 3 ›» a la barra.
- **«+ Pàgina»** n'afegeix una darrere de l'actual, amb les comunes ja posades, i hi va.
- **A la columna, secció «Pàgines»**: les miniatures, i per a cada pàgina *Duplica* (una pàgina nova amb
  les mateixes col·locacions, independents), *Mou amunt/avall* i *Esborra*. Esborrar una pàgina en
  treu les col·locacions (amb Desfés); les seqüències que es quedin sense cap lloc van al calaix.
- Les pàgines buides es desen tal com són: el document s'obre com es va desar.
- **Impressió**: `usePrintSheet` clona **tots** els fulls, amb salt de pàgina entre cadascun.
- **PDF**: `useDownloadPdf` captura cada full i fa `addPage` entre l'un i l'altre.
- **El peu de llicència** surt a cada pàgina.

### La mida, dins de la caixa

- Mana la caixa: la columna **amaga** el control de mida de la vista de la seqüència i hi posa una
  línia: «En disposició lliure, la mida la decideix la caixa.» Una seqüència repetida pot sortir a
  mides diferents en caixes diferents.
- L'espai entre pictogrames i l'alineació (horitzontal i vertical) **sí** que s'apliquen: són de la
  seqüència i valen a totes les seves caixes. L'espai entra al càlcul de la graella, i l'alineació
  diu on va la graella quan sobra lloc dins la caixa.
- La mida de la lletra continua sortint de l'estil: com que la targeta és proporcional, la lletra
  creix i s'encongeix amb la targeta i la proporció es manté.

### Seqüències noves o esborrades

- **Nova** (afegida a l'edició amb el document en mode lliure): no té cap col·locació, i per tant va
  al calaix «Sense col·locar». En entrar a la vista, un avís ho diu: «Hi ha 1 seqüència sense
  col·locar.» No es col·loca sola: decidir a quina pàgina va és de l'usuari.
- **Esborrada**: se n'esborren totes les col·locacions.

## 7. Arquitectura

No hi ha marc d'accions ni gestor de teclat propis. L'encàrrec els demanava per poder personalitzar
dreceres més endavant, i ell mateix diu que això no es fa ara. Amb Redux i funcions pures n'hi ha
prou, i el codi queda al costat del de la resta de l'app.

```
features/free-layout/                 # el domini: la disposició lliure del document
├── model/                            # funcions pures, sense React ni Redux, amb tests
│   ├── placement.ts                  #   àrea útil del full, clampBox, moveBox, resizeBox, constants
│   ├── computeGrid.ts                #   (N, targeta a mida 1, espai, caixa) → columnes, files, mida
│   ├── templates.ts                  #   les plantilles en fraccions, freeRegion i applyTemplate
│   ├── sheets.ts                     #   fulls i col·locacions: afegir, duplicar, copiar, comunes…
│   ├── distribute.ts                 #   disposició de partida, afegir seqüències a un full
│   ├── readingOrder.ts               #   ordre de lectura de les caixes
│   └── placementsOf.ts               #   on surt cada seqüència; les sense col·locar
├── store/                            # reducers a documentSlice + selectors; desfer d'un pas
├── hooks/
│   ├── usePlacementDrag.ts           #   Pointer Events → caixa (en mm)
│   └── useCardBaseSize.ts            #   mesura la targeta a mida 1
└── components/
    ├── FreeLayoutSheet/              #   un full amb les seves caixes (pantalla, impressió i PDF)
    ├── PlacementBox/                 #   la caixa: graella, selecció, nanses i teclat
    ├── PlacementToolbar/             #   la barra enganxada a la caixa seleccionada
    ├── PageNavigator/                #   ‹ Pàgina 1 de 3 ›, + Pàgina
    ├── SheetsPanel/                  #   les miniatures: duplicar, moure, esborrar
    ├── AddSequenceDialog/            #   triar seqüències per a aquesta pàgina (AppDialog, llista)
    ├── UnplacedTray/                 #   el calaix «Sense col·locar»
    ├── TemplatePicker/               #   les miniatures de plantilles
    └── PlacementPositionPanel/       #   «Posició i mida» (SettingRow)

```

- La columna d'ajustos de la vista (`ViewSquenceSettings`) és la mateixa als dos modes; el mode
  lliure hi afegeix les seves seccions.
- **`computeGrid`**: per a cada nombre de columnes de 1 a N (o el fix), files = ⌈N / columnes⌉;
  la mida que hi cap és `min(ampladaCaixa / ampladaGraella₁, alçadaCaixa / alçadaGraella₁)`,
  on `ampladaGraella₁` i `alçadaGraella₁` són els de la graella a mida 1 amb l'espai inclòs. Es tria
  la mida més gran; si empaten, menys files. Retorna també si la mida queda per sota del mínim.
- **La targeta a mida 1** es mesura al DOM (la més alta de la seqüència, perquè el text pot fer
  dues línies), un cop per seqüència i estil, i la comparteixen totes les seves caixes. Aquesta és
  l'única part que no és pura.
- **El full lliure és un component a part** (`FreeLayoutSheet`): `ViewSquenceSettings` només
  decideix si pinta el flux d'ara o aquest. No es toca la lògica del flux.
- **Desfer**: el d'un pas, com l'estil, per a les accions que substitueixen feina (aplicar una
  plantilla, afegir seqüències que tornen a repartir la pàgina, desactivar «A totes les pàgines»,
  esborrar una pàgina, tornar a Automàtica). Moure i redimensionar no esborren res i no en porten.
  L'historial complet continua sent **B30**.
- **Avisos `aria-live`**: el mecanisme de feedback que ja hi ha (`useFeedback`), no un servei nou.
- **Constants** amb nom (`MOVE_STEP_MM = 1`, `MOVE_STEP_LARGE_MM = 10`, `MIN_PICTO_MM = 15`), i
  **cap color fora de `palette.ts`**.

## 8. Fases d'aquesta branca

Cada fase deixa l'app funcionant i passa `npm run typecheck` net.

1. ✅ **Model.** ADR-005, tipus a `shared-types`, `toRedux`/`serialize`, esquema, fonament 06,
   fixture 16, i les funcions pures de `model/` amb tests. Sense interfície.
2. ✅ **L'espai.** «Ajusta a l'amplada» i «Amaga els ajustos de la vista», també en mode automàtic,
   amb l'estàndard de configuracions actualitzat. És independent del mode lliure.
3. ✅ **Pàgines i seqüències.** El selector «Disposició», les pàgines, «+ Afegeix una seqüència»,
   el calaix, les comunes, les plantilles per pàgina, «Copia a la pàgina…», les columnes, la
   impressió i el PDF de diverses pàgines, i l'avís abans d'imprimir. Vegeu §11.
4. **Retoc.** Selecció, arrossegar, nanses, barra de la caixa, «Posició i mida» i teclat. («Copia a
   la pàgina…» i les columnes ja són al menú de cada caixa des de la fase 3.)
5. **Núvol i proves.** Els validadors de l'API (P1, punt 5), un e2e de punta a punta (plantilla →
   comuna → retoc → `.saac` → reobrir → PDF) i una prova de regressió que les fixtures 01–15 no
   canvien.

**Després de la fase 3 cal parar i provar-ho amb gent** abans de seguir: és el punt on es veu si cal
el retoc a mà o si n'hi ha prou amb les plantilles i les comunes.

## 9. Riscos

- **Impressió de diverses pàgines**: el navegador ha de fer un salt exacte entre fulls. Cal provar
  Chrome, Safari i Firefox, perquè un mil·límetre de més fa sortir una pàgina en blanc.
- **PDF**: html2canvas per pàgina multiplica el temps. Cal un progrés visible («Pàgina 2 de 3»).
- **Comunes que tapen**: una comuna que ocupa molt deixa poc lloc a la plantilla de les pàgines.
  Les plantilles ho han de tenir en compte, i si no hi queda prou lloc per a la mida mínima, avisar.
- **Mesura de la targeta**: depèn de les fonts carregades. Cal tornar a mesurar quan arriben.
- **`ViewSquenceSettings`**: és gran i fràgil (la vista copia la pàgina en muntar-se). El canvi
  s'hi ha de limitar a triar quin full pinta.

## 10. Preguntes que queden obertes

| # | Pregunta | Recomanació |
|---|---|---|
| D1 | Com es veuen les pàgines a la vista | **Fet, i diferent del previst** (§11): totes una sota l'altra, a la mateixa mida, cadascuna amb la seva capçalera |
| D2 | Pàgines buides | Es desen tal com són; abans d'imprimir, un avís |
| D3 | `FULLSCREEN` amb mode lliure | ~~No s'hi ofereix~~. **Revisada el 2026-11-18**: la pantalla sencera és un paper virtual amb la forma de la pantalla on s'encén, i s'hi treballa en blocs com en un paper. Vegeu §13, «La pantalla sencera amb blocs» |
| D4 | Tornar a «Automàtica» | Es conserva la disposició a Redux, no s'escriu en desar, i el canvi té Desfés |
| D5 | Què passa en activar-lo | Totes les seqüències es col·loquen soles amb la disposició que s'assembla al flux, perquè no desaparegui res del full |
| D6 | Una seqüència pot sortir a més d'una pàgina? | **Decidit: sí.** Comuna (a totes, mateix lloc, es mou a totes alhora) o còpia independent a una pàgina concreta (§6, «Repetir una seqüència») |
| D7 | El panell lateral també en mode automàtic | **Fet, i diferent del previst** (§6, «L'espai»): no és un panell flotant, sinó la columna de sempre, que es pot amagar, i un ajust a l'amplada. Val als dos modes |
| D8 | Una comuna que no ha de sortir en una pàgina concreta (la portada, per exemple) | **Fora d'aquesta branca.** Es pot fer després amb una llista de pàgines on s'amaga, sense canviar la resta del model |

## 11. Com ha quedat la fase 3

El que s'ha fet diferent del que deia §6, i per què:

- **Les pàgines van una sota l'altra**, no una cada cop amb navegació (D1). Totes a la mateixa
  mida, la que dona el càlcul d'escala (amb «Ajusta a l'amplada», a mida real). Dues raons: es veu
  d'una ullada què hi ha a cada pàgina, que és el que es mira quan es reparteix un document; i la
  impressió i el PDF necessiten tots els fulls al DOM. Per això no hi ha «‹ Pàgina 1 de 3 ›» ni
  miniatures a la columna.
- **Cada pàgina té la seva capçalera** (que no s'imprimeix): «Pàgina N de M», «Afegeix una
  seqüència», «Plantilla» i el menú de la pàgina (duplicar, moure amunt i avall, esborrar). Les
  accions d'una pàgina són a la pàgina, no a la columna: no cal dir mai «aquesta pàgina».
  «Afegeix una pàgina» va al final de totes.
- **Cada caixa és un botó amb menú**: «A totes les pàgines», «Copia a la pàgina», «Columnes» i
  «Treu d'aquesta pàgina». És la barra de la caixa que preveia §6 sense la selecció ni
  l'arrossegament, que són la fase 4.
- **El calaix «Sense col·locar»** és una fila de la columna amb el nombre i, a sota, els noms. Les
  seqüències s'hi afegeixen des de la capçalera de cada pàgina.
- **L'avís abans d'imprimir** surt si hi ha seqüències sense col·locar o pàgines sense res (ni
  pròpies ni comunes), amb la xifra. És un `AppDialog` i no el `ConfirmDialog`: imprimir no esborra
  res, i el botó vermell d'aquell diàleg diria el contrari. **Ctrl+P no hi passa**: el navegador no
  deixa aturar-lo, i imprimeix el que es veu.
- **El desfer és el de sempre**, ampliat: la instantània guarda també el mode de la pàgina (no la
  pàgina sencera, perquè desar-la la fa explícita i hauria trencat el desfer) i la disposició. El
  missatge de després de desfer ha passat de «S'ha desfet el canvi d'estil» a «S'ha desfet el
  canvi», als cinc idiomes.
- **La impressió** copia tots els fulls (`usePrintSheet`) i en diu quants al CSS amb
  `--print-sheets`, que fa l'alçada del document; cada full va al seu paper amb `break-after`. De
  passada s'ha corregit un defecte: preparar la còpia dues vegades (el botó i després
  `beforeprint`) copiava també la còpia anterior, perquè porta la mateixa classe.
- **El PDF** captura cada full i en fa una pàgina; el backdrop diu per quina pàgina va. Una pàgina
  sense pictogrames pot sortir en blanc de debò, i no compta com a captura fallida.
- **La pantalla completa** no s'ofereix en mode lliure; triar «Lliure» des d'allà passa al paper de
  cada dia de qui la fa servir, amb un missatge que ho diu.
- **Les marques d'edició** (el contorn de cada caixa, «A totes les pàgines», «Els pictogrames hi
  queden massa petits») són d'un color nou, `sheetGuide` (6,1:1 amb el blanc), i no surten mai ni al
  paper (`@media print`) ni al PDF (`data-html2canvas-ignore`). Comprovat amb Playwright: el PDF i la
  impressió de la fixture 16 surten iguals, dues pàgines i sense marques.

**Què queda obert**, a més de les fases 4 i 5:

- El núvol encara perd la disposició (P1, punt 5): desar al núvol un document lliure el torna a
  obrir en flux. Els comptes són apagats.
- «Afegeix una seqüència» torna a repartir la pàgina sencera: si s'havia retocat a mà, es perd (amb
  «Desfés»). Amb el retoc de la fase 4 potser caldrà col·locar la nova a l'espai lliure més gran.
- Una caixa massa petita ho diu damunt del full, però no s'impedeix: les nanses de la fase 4 són
  les que han d'aturar-se al mínim.


## 12. Revisió de la fase 3 (2026-11-07)

Primera revisió a la previsualització. Són els punts a treballar **abans d'aprofundir més** (abans
de la fase 4). Per a cadascun: què s'ha vist, què es proposa i què cal decidir. L'estat de cada punt
és a l'«Ordre proposat» i el recull, a §13.

### R1 — Un sol model: pàgines a totes dues disposicions

- **Vist**: la disposició automàtica també ha de tenir més pàgines, i s'hi han de poder posar i
  treure seqüències.
- **Proposta**: deixar de tenir dos modes de document. El document és **sempre** una llista de
  pàgines, i cada pàgina té les seves seqüències. El que canvia és **com es col·loquen dins de cada
  pàgina**: *automàtic* (el flux d'avui: una darrere l'altra, amb la direcció i l'espai) o amb una
  *plantilla* (caixes). Un document d'abans és una sola pàgina automàtica amb totes les seqüències,
  i es veu i s'imprimeix igual que avui.
- **Conseqüència**: el selector «Disposició: Automàtica / Lliure» del document desapareix i passa a
  ser un ajust **de la pàgina**. Afecta el model del fitxer (ADR-005): `page.layout` deixaria de ser
  del document i cada full portaria la seva manera de col·locar. Cal revisar l'ADR abans de tocar
  codi.

### R2 — La plantilla es desa amb la pàgina

- **Vist (defecte)**: si es treu una seqüència d'una pàgina i se n'hi posa una altra, la pàgina no
  conserva la plantilla que tenia.
- **Causa**: la plantilla **no es desa** (decisió de §6: «el que es desa són les caixes»). En afegir
  una seqüència, `addSequencesToSheet` tria la plantilla pel nombre de caixes (`templateFor`), i no
  sap quina hi havia.
- **Proposta**: cada pàgina recorda la seva plantilla (`sheets[].template`). Afegir una seqüència
  omple el primer espai lliure d'aquella plantilla; només si no n'hi ha cap, es passa a una plantilla
  més gran (i es diu). Va amb R1, perquè toca el mateix camp del fitxer.

### R3 — Les plantilles base, a partir dels treballs reals

- **Vist**: cal treballar els models base de plantilla, i fer-ho a partir dels treballs més comuns
  amb pictogrames.
- **Proposta**: una investigació curta abans de dissenyar-ne cap: quins documents fan de debò
  famílies, mestres i logopedes amb pictogrames, i quina forma tenen. Candidats a contrastar:
  agenda o horari del dia, seqüència de passos (rentar-se les mans, vestir-se), *primer / després*,
  setmana (set columnes), normes de l'aula, tauler de comunicació, conte adaptat, menú del menjador.
  De cada treball: quantes seqüències porta, en quina orientació, si hi ha capçalera comuna i quina
  part es repeteix entre pàgines. Les plantilles surten d'aquí, no de les formes geomètriques
  d'avui.

- **Primera versió feta** (2026-11-07): `docs/estudis/ESTUDI-treballs-amb-pictogrames.md`. Onze treballs i
  deu plantilles amb nom de treball (agenda en tira, «Avui és» + agenda, primer/després, setmana,
  tauler, economia de fitxes, pàgina de conte, menú…). Tres troballes que canvien el pla: **cal un
  rètol** (un text sol, sense pictograma) per a mitja dotzena de plantilles; **les columnes fixes**
  són tan importants com el repartiment; i les tires **per retallar** demanarien línies de tall.
  Falta validar l'ordre amb tres o quatre usuaris reals.

### R4 — Veure la plantilla abans d'aplicar-la

- **Vist**: en triar una plantilla s'ha de veure visualment com quedarà.
- **Proposta**: (a) cada opció del selector porta una **miniatura** de la disposició, dibuixada
  amb els espais de la plantilla, no només el nom; (b) mentre es passa per damunt d'una opció (o
  s'hi va amb el teclat), la pàgina ensenya **els espais** com a guies, sense moure res; aplicar-la
  és el clic. Depèn de R3: les miniatures es dibuixen un cop se sàpiga quines plantilles hi ha.
- **Fet** (2026-11-08, pas 5). Vegeu «Com ha quedat R4 (pas 5)».

### R5 — La columna segueix la pàgina, i la caixa

- **Vist**: els ajustos de la dreta han de baixar amb les pàgines, dir a quina pàgina s'apliquen i
  canviar sols a la pàgina que s'està mirant; i clicar una seqüència ha de posar-hi els ajustos.
- **Proposta**:
  - La columna es queda **enganxada** (`sticky`) mentre es baixa per les pàgines.
  - La part de pàgina de la columna diu **«Pàgina 2»** a la capçalera i fa referència a la pàgina
    que ocupa més pantalla en cada moment (`IntersectionObserver`). La pàgina activa es marca també
    al full (vora més gruixuda).
  - **Clicar una caixa la selecciona** (en comptes d'obrir directament el menú): la caixa es marca
    i la columna mostra els ajustos **d'aquella seqüència**. El menú d'accions de la caixa queda a
    la columna i al botó de la caixa. Això és el primer pas de la selecció de la fase 4.
- **Fet** (2026-11-07, pas 4). Vegeu «Com ha quedat la columna (pas 4)», a sota.

### R6 — Canviar la mida dels pictogrames d'una seqüència

- **Vist**: els ajustos han de deixar canviar la mida dels pictogrames de la seqüència. Avui, en
  lliure, el control de mida desapareix perquè «mana la caixa» (ADR-005, decisió 9).
- **Cal decidir** (vegeu les preguntes): què fa el control de mida dins d'una caixa.

### R7 — Estils per grup de seqüències, i un nom per a aquest grup

- **Vist**: s'han de poder assignar estils a cada grup de seqüències, i cal un nom per entendre'ns
  entre nosaltres i perquè l'usuari ho entengui.
- **Ja era al backlog**: és **B31** («Aplicar canvis d'estil per seqüència»), i s'hi continua. Toca
  la cascada d'estil del fonament 03 (document → seqüència → pictograma): avui una seqüència només
  té estil de vista.
- **Nom**: avui al codi i als documents conviuen «caixa» (el rectangle), «col·locació» (la
  seqüència posada en una pàgina) i «calaix» (les que no són a cap pàgina). Cal **un sol nom** per
  a l'usuari. Vegeu les preguntes.
- **Decidit i fet** (2026-11-14, pas 7): el grup són «els blocs amb el mateix **estil de bloc**».
  Un estil de bloc és el meu estil copiat al document, i **només porta estil**: la mida, l'espai i
  l'alineació són la **distribució**, que és del bloc. No hi ha cap editor d'estils al document
  (direcció única): es dona amb «Aplica el meu estil», es canvia a tot el grup amb «Actualitza amb
  el meu estil» i es treu d'un bloc amb «Treu l'estil de bloc». Vegeu «Com ha quedat el pas 7».

### R8 — Una estratègia d'UX per a la columna: document, pàgina, seqüència

- **Vist**: la columna barreja el que s'aplica a tot el document i el que s'aplica a cada pàgina, i
  costa d'entendre.
- **Proposta**: tres nivells, sempre en el mateix ordre i amb el mateix aspecte, que corresponen a
  la cascada (fonament 03):
  1. **Document**: el paper i l'orientació, l'estil del document, el peu d'impressió. Canviar-ho
     canvia totes les pàgines.
  2. **Pàgina N**: com es col·loquen les seqüències (automàtic o plantilla), quines seqüències hi
     ha, i les accions de la pàgina.
  3. **Seqüència** (la seleccionada): mida, espai, alineació, columnes, i després (R7) l'estil.
  Cada nivell diu a què afecta («S'aplica a tot el document», «S'aplica a la pàgina 2»). És un
  disseny per fer **abans** de tocar codi: un esbós de la columna sencera, amb els tres nivells,
  per validar-lo.
- **Esbós fet** (2026-11-07): `docs/esbossos/esbos-columna-vista.html`, una pàgina interactiva per veure i
  comentar, sense tocar l'app. Els nivells són **Document, Pàgina N i Bloc** (Q1), ja amb R1 (cada
  pàgina tria Automàtica o Plantilla), R2 (la llista de blocs ensenya els espais buits de la
  plantilla), R4 (passar per damunt d'una plantilla en dibuixa els espais al full), R5 (la pàgina
  activa segueix el desplaçament, o el bloc seleccionat), Q2 (la mida com a màxim, amb la mida que
  en surt de debò), R7 (l'estil del bloc hereta el del document i marca els retocs) i R9 (el bloc de
  text, amb el text a dalt del nivell). Hi ha la taula de on va cada ajust d'avui i nou preguntes
  obertes (P1–P9), entre elles si l'orientació ha de passar a ser de la pàgina i el catàleg de
  configuracions (R10).
- **L'esbós és un esbós, no el disseny visual.** Decideix **què** hi ha a cada nivell, en quin ordre i
  què diu cada línia; **no** decideix com es dibuixa. Els colors, les mides, les caixes de cada
  nivell, els botons petits i les etiquetes són del fitxer HTML, no de l'app. En implementar-lo,
  mana `docs/estandards/configuracions.md` (i colors, capes flotants i feedback), i cada peça de
  l'esbós passa a la seva peça del projecte:

  | A l'esbós | A l'app |
  |---|---|
  | Cada fila d'ajust (títol a l'esquerra, control a la dreta, línia d'ajuda a sota) | `SettingRow`, amb `helper` per a la línia d'ajuda i `labelId` per al nom accessible |
  | Els grups dins d'un nivell («Paper», «Pictogrames», «Lloc»…) | `SectionTitle` |
  | Els botons segmentats (Vertical/Apaïsat, Automàtica/Plantilla, alineacions, columnes) | `StyledToggleButtonGroup` amb `IconToggleButton` (55 × 55, `primary` en seleccionat), o amb text on ara n'hi ha |
  | Els lliscadors | `Slider` de MUI, com els d'ara, amb `aria-labelledby` |
  | Els botons d'acció («Desa com a preferència», «Aplica el meu estil») | `StyledButton` dins de `SettingsActions` |
  | Les parts plegables («Estil d'aquest bloc», «Posició i mida», els nivells plegats) | Acordió amb `settingsAccordion`: només la fletxa el distingeix, mai una caixa |
  | El missatge de baix amb «Desfés» | El snackbar de feedback de sempre (`docs/estandards/feedback-i-accions.md`) |
  | Tots els colors (el verd, el blau de la selecció, els pictogrames esquemàtics) | `palette.ts`; la marca de selecció damunt del full, `sheetGuide` |
  | Les miniatures de plantilla | Botons amb nom accessible; el dibuix, amb els colors de `palette.ts` |

- **Peces que l'esbós fa servir i que el projecte encara no té**, i que cal resoldre dins dels
  estàndards abans de fer-les (actualitzant `docs/estandards/configuracions.md` si cal):
  - **La capçalera de nivell** (icona, «Document / Pàgina 2 de 3 / Bloc» i la línia «S'aplica a…»).
    Avui el nivell més alt de la columna és `SectionTitle`, i l'estàndard diu que una zona no es
    marca amb una caixa. Els tres nivells de l'esbós són caixes amb vora: s'hi ha de buscar la forma
    amb el que hi ha (un `SectionTitle` de nivell superior, o el text de `SettingsPanelHint`), o
    definir-ne una de nova a l'estàndard.
  - **La marca «Del document» / «Retocat» i «Restableix»** de R7. És un patró nou de cascada; si
    s'hi queda, ha de ser una sola peça compartida, no escrita a cada fila.
  - **Les molles** de dalt de la columna.

### R9 — Blocs de text

- **Vist**: en mode lliure s'han de poder posar **blocs de text**: un text sol, sense pictograma.
  Ja era una intenció de l'usuari, i l'estudi R3 ho confirma: «Primer» i «Després», els dies de la
  setmana, «Avui és…», «Treballo per…», el títol d'una rutina o els plats del menú. Mitja dotzena de
  plantilles de R3 en depenen.
- **Proposta**:
  - **Un bloc de text és un bloc com els altres**: té lloc i mida a la pàgina, es pot posar a totes
    les pàgines (comú), es copia, es treu i surt a les plantilles. No és una part d'un bloc de
    seqüència: així el mateix mecanisme serveix per a un títol de pàgina, un rètol damunt d'un bloc
    o una frase sola.
  - **Contingut**: el text, en una o més línies. És contingut del document, com el text d'un
    pictograma: no es tradueix ni ve de les preferències.
  - **Estil**: per defecte, la lletra de l'estil del document (`card.font`: família, color i mida),
    perquè el rètol i les targetes facin joc. Ajustos propis del bloc: mida de la lletra (com a
    màxim, igual que la mida dels pictogrames, Q2), negreta, alineació horitzontal i vertical dins
    del bloc. Res de colors de fons: el full no s'adapta al tema i el paper és blanc.
  - **Edició**: el text s'escriu al nivell «Bloc» de la columna (R8) i, amb doble clic o Enter, damunt
    del mateix bloc, com el text de la targeta a la graella d'edició.
  - **Accessibilitat**: el nom accessible del bloc és el text mateix. Al paper i al PDF, és text de
    debò (no una imatge).
- **Model i fitxer**: una col·locació porta **o bé** `sequence` (bloc de seqüència) **o bé** `text`
  (bloc de text), i el text porta el seu retoc d'estil (`style`, només les diferències amb l'estil del
  document, com la resta de la cascada). Cal decidir-ho amb R1 + R2, perquè toquen el mateix format
  i la mateixa revisió de l'ADR-005.
- **Compatibilitat**: el lector de les fases 1–3 descarta una col·locació sense `sequence` vàlida, i
  per tant perdria els blocs de text en tornar a desar. Com que el mode lliure encara no s'ha
  publicat, no hi ha fitxers d'usuari afectats; però **cal que el lector conservi les col·locacions
  que no entén** abans de publicar res, perquè una versió futura amb un altre tipus de bloc no es
  trobi el mateix problema.
- **Quan**: amb el model (R1 + R2), i abans de les miniatures i les plantilles noves (R4), que ja les
  han de poder fer servir.

### R10 — Un catàleg de configuracions de l'usuari

- **Vist** (2026-11-07, en revisar l'esbós de R8): avui l'usuari té **una** configuració per
  defecte (l'estil per defecte i la pàgina per defecte, a les preferències) i el document té la
  seva. La idea és que l'usuari es pugui fer un **catàleg** de configuracions: la de l'agenda, la
  dels taulers, la de l'escola…
- **Per què encaixa aquí**: a la columna (R8) hi ha diverses maneres d'aplicar o copiar ajustos d'un
  lloc a un altre: «Aplica el meu estil» i «Desa com a preferència» al peu, «Copia aquests ajustos
  a…» al bloc, i a R7 l'estil per bloc. Amb un catàleg, gairebé totes es redueixen a **dues
  accions**: **aplicar-ne una del catàleg** (al document, a una pàgina o a un bloc) i **desar el que
  hi ha com a entrada nova** (o substituir-ne una). Pot simplificar la columna en comptes de
  carregar-la.
- **Amb comptes i sense** (`VITE_ACCOUNTS_ENABLED`):
  - **Amb comptes**: el catàleg sencer, al núvol i sincronitzat entre dispositius, com la
    configuració d'usuari d'avui.
  - **Sense comptes**: el catàleg és d'**una sola entrada**, la configuració per defecte que ja hi
    ha. Les dues accions són les mateixes («aplica-la» i «desa-hi el que hi ha»), i la interfície no
    canvia de forma: només no s'hi poden afegir entrades. Així l'app continua funcionant sencera
    sense compte (premissa 4).
- **Lligams**: una entrada del catàleg és, en el fons, el que avui ja és un `.saacstyle` (fonament
  03, «Fitxer d'estil»), i per tant també es pot exportar i importar. Les preferències continuen
  sense entrar mai al document: aplicar una entrada **copia** els valors al document, no hi deixa
  cap referència (fonament 03, principi 4).
- **Decidit** (2026-11-07): **l'estil és el dels pictogrames** (la targeta: lletra, vores, colors,
  mida…). Una entrada del catàleg no porta ni el paper, ni l'orientació, ni la plantilla: la pàgina
  és una altra cosa, i les plantilles es tracten a R11.
- **Decidit** (2026-11-12, pas 6): (b) **sí**, una entrada s'aplica a una **pàgina** (tots els seus
  blocs propis) o a un **bloc**, des del seu menú «⋯» («Aplica el meu estil»); **no** al document
  sencer. (c) El nom és **«El meu estil»** («Els meus estils» amb comptes). (d) **20 entrades** per
  compte. I una decisió de fons: els estils van en **una sola direcció**, de la configuració cap
  al document. Cap acció porta res del document cap a les preferències: desapareixen «Desa com a
  estil per defecte», «Desa com a preferència» i «Aplicar a la vista actual». El panell «Estil del
  document» passa a ser **«El meu estil»** i edita la preferència (opció A; la C, portar l'editor de
  l'estil del document a la columna, queda per si es troba a faltar). Vegeu «Com ha quedat el pas 6».
- **Al backlog**: **B33**, a «Idees».
- **Quan**: decidir-ho **abans de R7**, perquè R7 i «Copia aquests ajustos a…» són justament el
  que el catàleg simplificaria; fer-ho, després del mode lliure o amb R7, segons el que es decideixi.

### R11 — La «Vista» de la configuració per defecte, i on es gestionen les plantilles

- **Vist** (2026-11-07): el panell «Vista» de la configuració per defecte (paper, orientació,
  direcció, espai entre seqüències; mida, espai i alineació dels pictogrames; autoria i llicència)
  passa a ser, clarament, **la configuració de la pàgina automàtica**: el que tindrà la pàgina d'un
  document nou. Queda per pensar si és **aquí** on es gestionen les plantilles.
- **Què canvia al panell amb R1 i Q2**, si es fa:
  - «Format de pàgina» (paper, orientació) continua sent el de cada document nou.
  - La direcció i l'espai passen a ser **els de les pàgines automàtiques noves** (l'espai, com a
    «Espai entre blocs», vegeu l'esbós de R8).
  - «Pictogrames» (mida, espai, alineació) passa a ser **el de cada bloc nou**. La mida, com a
    màxim (Q2) quan el bloc és en una plantilla.
  - «Aplica a la vista actual» ha de dir a què s'aplica ara que hi ha pàgines i blocs: proposta,
    a tot el document (totes les pàgines automàtiques i tots els blocs), amb Desfés.
- **Les plantilles són dues coses diferents**, i no van al mateix lloc:
  1. **Aplicar-ne una a una pàgina** depèn del que hi ha a la pàgina (quants blocs, de quin tipus).
     Va a la Vista, al nivell «Pàgina» (R8), i a la capçalera de la pàgina. No pot anar a la
     configuració per defecte.
  2. **Gestionar-les** (quines hi ha, les pròpies, l'ordre, les preferides) sí que és de l'usuari, i
     pot anar a la configuració per defecte, al panell «Vista» o en un de propi.
- **Proposta**:
  - Les **plantilles base** (les de R3) són fixes, venen amb l'app i no es gestionen: no cal cap
    panell per a elles.
  - **Una fila** «Pàgines noves: Automàtica / una plantilla», perquè qui sempre fa agendes no hagi
    de triar-la cada vegada. Va a la Vista (vegeu la decisió de sota).
  - Les **plantilles pròpies** («Desa aquesta pàgina com a plantilla», a la Vista) són un catàleg,
    com R10: amb comptes, al núvol, i es gestionen (canviar el nom, esborrar) a la configuració per
    defecte; sense comptes, només les base. Són dos catàlegs paral·lels: **estils dels
    pictogrames** (R10) i **plantilles de pàgina** (R11), amb les mateixes dues accions (aplicar,
    desar).
- **Decidit** (2026-11-07): **de moment, només les plantilles base**, que és el cas sense comptes.
  Les plantilles pròpies queden al backlog per a més endavant (**B34**).
- **Decidit** (2026-11-07): la fila **«Pàgines noves» va a la Vista mateixa**, no a la configuració
  per defecte.
- **Decidit** (2026-11-12): la fila «Pàgines noves» **no es fa** de moment («Duplica la pàgina» ja
  ho cobreix); queda a **B36**. El text de la pestanya és el proposat, i «Aplicar a la vista actual»
  desapareix (direcció única, R10). Vegeu «Com ha quedat el pas 6».
- **Era obert**: el text explicatiu de la pestanya «Vista» de la configuració per defecte diu
  «Configura els valors de visualització per defecte en obrir la pàgina de vista», i des de B25/B26
  ja no és cert: un document s'obre tal com es va desar, i aquests valors només els agafen els
  documents nous. Proposta: mantenir el nom «Vista» i canviar-ne la descripció per una com «La
  pàgina i els pictogrames amb què comencen els documents nous».
  **Es decideix quan es toqui el panell** (amb R1), no abans.
- **Quan**: amb R1 (el model de pàgines), perquè el panell ha de saber què és una pàgina
  automàtica. Les plantilles pròpies (B34), més endavant.

### R12 — La pàgina automàtica té una sola configuració

- **Vist** (2026-11-07, revisant el pas 4): l'alineació, com la mida i l'espai, ha de ser del bloc i
  no del document (C12, fet: el nivell «Document» ja no té cap ajust dels pictogrames). I cal aclarir
  el concepte: **a la disposició automàtica, tots els blocs porten la mateixa configuració** (mida,
  espai entre pictogrames i alineació). Només a la plantilla cada bloc té la seva.
- **Referències** (cerca del 2026-11-07):
  - **Figma, «auto layout»**: l'espai entre elements, el marge i l'alineació són propietats del
    **contenidor**, no de cada element. Un element que se'n vol sortir passa a «Ignore auto layout»
    (abans «absolute position») i llavors té lloc propi, però perd els ajustos del flux. És
    exactament la parella automàtica / plantilla
    ([Figma](https://help.figma.com/hc/en-us/articles/360040451373)).
  - **CSS flexbox**: `gap`, `justify-content` i `align-items` són del contenidor; l'únic retoc per
    element és `align-self`, i no n'hi ha cap per a l'eix principal: en un flux, la distribució és
    compartida per força ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Aligning_items)).
  - **Picto-Selector** (l'eina d'ARASAAC més propera a l'app): la mida i el marge dels pictogrames es
    trien **per a tot el full** al pas de disposició de la pàgina, no pictograma a pictograma
    ([Aula Abierta d'ARASAAC](https://aulaabierta.arasaac.org/en?p=82919),
    [manual](https://static.arasaac.org/docs/Manual_PictoSelector.pdf)).
  - **Grid 3 (Smartbox)**: un **estil** dona l'aspecte a totes les cel·les que el fan servir;
    canviar-ne una sense «Update Style» és un retoc local que es marca, i «Update Style» el porta a
    totes ([Smartbox](https://hub.thinksmartbox.com/knowledgebase/using-styles-to-change-cell-appearance-and-speed-up-editing-in-grid-3/)).
  - **InDesign, estils d'objecte**: el retoc local es marca amb un «+» al costat de l'estil, i
    «Clear Overrides» el treu ([manual](https://www.manualsdir.com/manuals/753853/adobe-indesign-cs5.html?page=221)).
  - **PowerPoint, disseny de diapositiva**: la diapositiva hereta el disseny; «Restableix» treu els
    retocs locals i la torna a fer com el disseny
    ([Indezine](https://www.indezine.com/products/powerpoint/learn/interface/365/reset-slide.html)).
  - **Boardmaker i Widgit InPrint**: no s'hi ha trobat documentació clara sobre mides per a tot el
    tauler; la mida es toca cel·la a cel·la o amb plantilles. No aporten cap model millor.
- **El que en surt**: totes les eines separen **qui distribueix** (el contenidor: la pàgina
  automàtica) de **qui té lloc propi** (l'element posat a mà: el bloc d'una plantilla). En un flux,
  l'espai i l'alineació no poden ser de cada element sense trencar el flux.
- **Proposta**:
  1. **Pàgina automàtica**: els ajustos dels pictogrames (mida, espai, alineació) són **de la pàgina**
     i valen per a tots els seus blocs, amb la direcció i l'espai entre blocs. Van al nivell «Pàgina»
     de la columna, en una secció «Pictogrames d'aquesta pàgina». Clicar un bloc d'una pàgina
     automàtica el selecciona (es veu quin és) però el nivell «Bloc» no hi té ajustos de vista: diu
     «En una pàgina automàtica, tots els blocs fan servir els ajustos de la pàgina» i ofereix
     «Passa la pàgina a plantilla» per ajustar-lo sol (com «Ignore auto layout» de Figma).
  2. **Pàgina amb plantilla**: cada bloc té els seus (com ara). En passar una pàgina d'automàtica a
     plantilla, cada bloc comença amb els ajustos que tenia la pàgina; en tornar a automàtica, els
     de cada bloc es conserven al fitxer però no es fan servir (amb Desfés), com fa ara la disposició.
  3. **Model**: `sheets[].view` (mida, espai, alineació) per a la pàgina automàtica; el `view` de
     cada bloc per a la plantilla. La vista de la seqüència deixa de ser la base visible (M1 es
     revisa): es continua escrivint per a les versions anteriors.
- **Cal decidir**:
  - **D1**: la configuració única, **per pàgina** (cada pàgina automàtica la seva, com cada frame de
    Figma) o **per a totes les pàgines automàtiques del document** (més simple; llavors aniria al
    nivell «Document», com a configuració de «les pàgines automàtiques»).
  - **D2**: els **documents d'abans** amb mides diferents per seqüència (avui es pot fer, i n'hi ha):
    en obrir-los, (a) la pàgina agafa la mida de la primera seqüència i les altres canvien (es diu
    amb un avís), (b) les seqüències amb mida pròpia es conserven com a excepció, o (c) el document
    s'obre amb una pàgina per seqüència.
  - **D3**: a la pàgina automàtica, clicar un bloc el selecciona igualment (per veure'n el nom i
    passar a plantilla) o porta directament al nivell «Pàgina»?
  - **D4**: si cal la marca de retoc i «Restableix» (Grid 3, InDesign, PowerPoint) per als blocs
    d'una plantilla respecte dels ajustos que tenia la pàgina, o n'hi ha prou que cada bloc sigui
    independent.
- **Quan**: amb el pas 4b (el mode per pàgina), perquè és el mateix canvi: la pàgina automàtica
  passa a tenir ajustos propis.
- **Decidit** (2026-11-07): **no** es fa la proposta de sobre. Es torna a l'idea de sempre, l'antic
  «Aplica a totes», però **pàgina a pàgina**: cada pàgina tria si els seus blocs tenen **la mateixa**
  mida, espai i alineació o **cadascun la seva**, sigui automàtica o amb plantilla. D1–D4 queden
  sense objecte. Vegeu C13.

### Ordre proposat

1. ✅ **Decisions** (les preguntes de sota) i **R3**, la investigació dels treballs reals: tot el
   que ve després en depèn.
2. ✅ **R8**, l'esbós de la columna, ja amb R1, R5, R6 i R7 en compte.
3. ✅ **R1 + R2 + R9**, el model (ADR-005 revisada, fitxer, migració dels documents de les fases 1–3):
   pàgines a totes dues disposicions, la plantilla desada amb la pàgina, i els blocs de text. Hi han
   entrat també els estils amb nom (R10). Vegeu «Com ha quedat el model», a sota.
4. ✅ **R5**, la columna que segueix la pàgina i la selecció de la caixa. Vegeu «Com ha quedat la
   columna (pas 4)».
4b. ✅ **El mode per pàgina** (R1 a la interfície), replantejat el 2026-11-08: vegeu «Contínua o
   en blocs (pas 4b)». Abans: «Com es col·loquen: Automàtica / Plantilla» al
   nivell «Pàgina», el selector «Disposició» del document desapareix i la vista pinta cada pàgina
   automàtica sola, amb els seus blocs. Es va treure de R5 perquè toca el flux, la impressió, el PDF
   i la pantalla completa.
5. ✅ **R4**, les miniatures i la previsualització de plantilles, amb les plantilles noves de R3 i
   els rètols de R9 pintats i editables (2026-11-08). Vegeu «Com ha quedat R4 (pas 5)», a sota.
5b. ✅ **Matisos de la revisió de R4** (2026-11-08): el menú de la pàgina, plantilles sempre
   triables amb avís, blocs buits, el disseny de la vista (botons a la columna, columna a tota
   l'alçada, pantalla completa de la pàgina, mòbil pàgina a pàgina) i **moure i canviar la mida
   dels blocs** damunt d'una quadrícula de punts (la fase 4); i, del 8 al 12, el mòbil, afegir
   pàgines des de l'inici, el full A3 i el repartiment Columnes / Files / Lliure (ADR-005,
   decisió 22). Vegeu «Com ha quedat el pas 5b».
6. ✅ **R10** (B33) i **R11** (2026-11-12): «El meu estil», «Aplica el meu estil» al menú «⋯» de la
   pàgina i del bloc, els estils amb nom pintats sencers, els estils en una sola direcció, el panell
   «Vista» com a configuració dels documents nous i «Simple» per a la pàgina contínua. Vegeu «Com
   ha quedat el pas 6». Les plantilles pròpies (B34) i «Pàgines noves» (B36), més endavant.
7. ✅ **R7** (B31), els estils per grup (2026-11-14): estil i distribució separats, estils de
   bloc («Actualitza amb el meu estil», «Treu l'estil de bloc») i la disposició de la pàgina en una sola tria (Simple · Columnes · Files · Lliure). Vegeu
   «Com ha quedat el pas 7».
7b. ✅ **La disposició per defecte** (2026-11-14): la fila «Disposició» al panell «Pàgina i
   distribució», el document nou i buit que la segueix, les pàgines noves amb aquesta disposició
   (B36) i les seqüències noves col·locades a l'última pàgina. Vegeu «Com ha quedat el pas 7b».
7c. ✅ **Valors per defecte, mostra i Lliure** (2026-11-14): els valors per defecte nous, la
   disposició en 2 × 2, la mostra de «Pàgina i distribució» amb tres seqüències de colors i els
   blocs de debò, i a Lliure el bloc que s'adapta a la seqüència. Vegeu «Com ha quedat el pas 7c».
8. ◐ **Tancar la columna** (2026-11-14): fets els dos petits, **B35** («Restableix els
   pictogrames d'aquesta seqüència», al menú «⋯» del bloc) i «Restaura la vista» → «Restaura la
   pàgina i la distribució». **La resta passa al final del pla següent** (§13, «Pendent del pas
   8»): la columna rebrà una secció d'estil i blocs d'imatge, i s'ha de redissenyar i documentar
   una sola vegada.
9. ⏭️ **Pla nou: estil i contingut dels blocs** (lletra, color del text i color de fons del bloc a
   la columna; blocs d'imatge). Després de provar aquesta branca al servidor de proves. Vegeu §13,
   «El pas següent».

### Decisions (2026-11-07)

| # | Decisió |
|---|---|
| Q1 | **«Bloc»** és el nom que veu l'usuari: una seqüència posada en una pàgina, amb la seva mida i el seu lloc. Al codi, `SequencePlacement` continua sent el tipus; a la interfície, a les traduccions i a la documentació per a l'usuari, «bloc». |
| Q2 | **La mida és un màxim**: el bloc mana, però els pictogrames no passen de la mida triada. Cada bloc té els seus ajustos (mida, espai, alineació, columnes…), al nivell «Bloc» de la columna. Substitueix la decisió 9 de l'ADR-005 («la mida la mana la caixa») quan es revisi. |
| Q3 | **Un sol model de pàgines** per a totes dues disposicions (R1). |
| Q4 | **La investigació (R3)** es fa a la xarxa: l'entorn d'ARASAAC i, a escala internacional, escoles d'educació especial i materials de comunicació augmentativa i alternativa (CAA). Resultat a `docs/estudis/ESTUDI-treballs-amb-pictogrames.md`. |

### Decisions del model (2026-11-07)

| # | Pregunta | Decisió |
|---|---|---|
| M1 | On viuen els ajustos d'un bloc de seqüència (mida màxima, espai, alineació) | **Cascada**: la vista de la seqüència es continua escrivint i és la base de tots els seus blocs; cada bloc porta només el seu retoc (`view`). Les columnes, sempre al bloc |
| M2 | Com entra al `.saac` el catàleg d'estils (R10) | **Una taula d'estils amb nom dins del document** (`styles`), i el bloc hi apunta (`namedStyle`). Aplicar una entrada del catàleg la copia a la taula. Cascada: document → seqüència → estil amb nom → bloc → pictograma |
| M3 | Cal pujar `schemaVersion` | **No.** Tot és compatible, i la migració es fa en llegir |
| M4 | L'orientació (P2) | **Continua sent del document** |
| M5 | Un bloc de text en una pàgina automàtica (P6) | **Sí**, ocupa una línia sencera del flux |

### Com ha quedat el model (pas 3)

Fet a la mateixa branca, sense interfície nova. Detall a `docs/decisions/ADR-005-disposicio-lliure.md`
(revisada) i a `docs/fonaments/06-compatibilitat-i-dades.md`, §1.1 i §1.2.

- **Fitxer**: `page.sheets[]` amb `mode` (`"auto"` o `"template"`), `direction`, `template` i
  `blocks`; cada bloc amb `kind` (`"sequence"` o `"text"`), caixa i `slot` on cal, i `namedStyle`.
  `styles` a l'arrel. Sense `sheets`, una sola pàgina automàtica: els documents d'abans no canvien
  ni en obrir-los ni en desar-los. `page.layout` queda obsolet i s'escriu sempre `"flow"`.
- **Compatibilitat**: el lector conserva els blocs que no entén; les pàgines es llegeixen encara que
  `layout` digui `"flow"` (la 2.4.2 l'hi escriu en desar); els fulls de les fases 1–3 són pàgines
  amb caixes sense plantilla. Fixtures 16 (fases 1–3, sense tocar) i 17 (el model d'ara).
- **Redux**: `DocumentSAAC.pages` i `DocumentSAAC.styles` substitueixen `layout.mode` i `freeLayout`.
- **Funcions pures** (`features/free-layout/model/`): `pages.ts` (la pàgina implícita, els canvis
  de mode de tot el document, la seqüència nova), `blockStyle.ts` (la vista d'un bloc i l'aspecte
  d'un rètol amb la cascada), `distribute.ts` (R2: omplir el primer espai lliure; passar una pàgina
  automàtica a caixes) i `templates.ts` (`templateById`, `freeSlots`).
- **El pont**: fins que la columna ofereixi el mode pàgina a pàgina, «Disposició: Automàtica /
  Lliure» el canvia a totes les pàgines (amb Desfés), i la vista pinta el flux de sempre si cap
  pàgina té caixes. Una seqüència nova va a l'última pàgina si és automàtica.

**Què queda per pintar**, i va amb les fases de la interfície:

- ✅ Les pàgines automàtiques soles (cada una amb els seus blocs, no totes les seqüències juntes), i
  el selector de mode per pàgina (R1, a la columna de R8): pas 4b, ara «Contínua» i «En blocs».
- Els rètols (R9): el model hi és, però la vista encara no els pinta.
- ✅ El retoc de la vista d'un bloc i la mida com a màxim (Q2): es pinten i s'editen al nivell
  «Bloc» (pas 4). Dels estils amb nom (R7, R10) es pinta la part de `view`; la lletra i les vores,
  encara no.
- El missatge quan afegir una seqüència fa canviar la plantilla de la pàgina (R2).
- Els espais de les plantilles reservats a rètols (R3, R4): `TemplateSlot` encara no diu què hi va.

### Decisions de la columna (pas 4, 2026-11-07)

| # | Pregunta | Decisió |
|---|---|---|
| C1 | La capçalera de nivell («Document / Pàgina N / Bloc» amb «S'aplica a…») | Una peça nova feta del que hi ha: **`SettingsLevel`**, un acordió amb `settingsAccordion` (pla, sense caixa) amb el títol, l'abast i, plegat, un resum. **A prova**: viu a `components/ViewSequencesSettings/` i, si funciona, passarà a l'estàndard |
| C2 | El selector de mode per pàgina, en aquest pas? | **No**: és el pas 4b. Mentrestant, «Disposició» queda al nivell «Document» (el pont) i la direcció passa al nivell «Pàgina» |
| C3 | P1: Document i Pàgina es pleguen amb un bloc seleccionat? | **Sí**, sols; sense selecció, tornen a estar oberts. El que l'usuari plega o desplega a mà es respecta fins que canvia la selecció |
| C4 | El calaix «Sense col·locar» | **Al nivell «Document»**, amb el botó «A la pàgina N» a cada seqüència, que la posa a la pàgina que segueix la columna |
| C5 | Què canvia el nivell «Bloc» | **El retoc del bloc** (M1), no la vista de la seqüència: «Només a aquest bloc» és veritat. Per això es pinten el retoc i la mida com a màxim (Q2) |
| C6 | Les seqüències a la disposició automàtica | **També es seleccionen**: cada una és el seu únic bloc i el nivell «Bloc» n'edita la vista. L'acordió per seqüència i «Aplica a totes» desapareixen: el que feia «Aplica a totes» és ara la secció «Pictogrames» del nivell «Document» |
| C7 | Les molles | **Sí, a prova**, com `SettingsLevel`: es miren i, si funcionen, es decideix si van a l'estàndard |

### Com ha quedat la columna (pas 4)

- **Selecció i pàgina activa** (`features/free-layout/hooks/useViewSelection.tsx`): estat de la
  pàgina de vista, compartit pel full i la columna; no va a Redux ni es desa. La pàgina activa és la
  que ocupa més pantalla (`IntersectionObserver` a `FreeLayoutPages`) o la del bloc seleccionat, i
  es marca al full amb la vora més gruixuda i el número en negreta. Una selecció que deixa d'apuntar
  a res (bloc tret, seqüència esborrada, canvi de disposició) es treu sola.
- **Lliure**: en passar-hi, cada bloc fa la mida dels seus pictogrames (sense trepitjar-ne cap; si
  no hi cap, més petit), i després creix si la seqüència creix.

**Al full**: clicar un bloc (o Enter i Espai) el selecciona (`aria-pressed`) i el marca amb la vora
  `sheetGuide` sencera, que no surt mai al paper ni al PDF. El menú del bloc és a un botó «⋯» al
  seu cantó, germà de la caixa (un botó dins d'un altre no es pot fer servir amb el teclat), a mida
  de pantalla encara que el full sigui escalat. Escape, o un clic fora de cap bloc, treu la
  selecció; l'Escape que tanca un menú no compta. A la disposició automàtica, cada seqüència es
  selecciona igual (`SelectableSequence`); a la pantalla completa, no.
- **La columna**: enganxada a partir de `md` (si no hi cap, es desplaça per dins), amb les molles
  fixes a dalt i els tres nivells. **Document**: format de pàgina, disposició i «Sense col·locar»,
  pictogrames de tot el document (l'estil del document) i peu d'impressió. **Pàgina N de M**: la
  plantilla i el menú de la pàgina (`PageActionsMenu`, el mateix que la capçalera del full) o, a la
  disposició automàtica, la direcció. **Bloc**: mida (com a màxim, amb la que en surt de debò),
  espai, alineacions, columnes i la secció «Lloc» (a totes les pàgines, copia a una pàgina, treu).
- **Mòbil (P9)**: seleccionar no mou la pàgina; l'enllaç «Ajustos del bloc», damunt del full, baixa
  fins al nivell «Bloc» i hi deixa el focus.
- **Model**: `computeGrid` admet `maxSize` (Q2), `blockGrid` fa la graella d'un bloc per al full i la
  columna, `blockViewRetouch` calcula el retoc i `setPlacementViewThunk` el desa.
- **Queda per mirar**: si `SettingsLevel` i les molles passen a l'estàndard (C1, C7); els specs de
  captures de `e2e/screenshots/multiple-sequences*.spec.ts` s'han adaptat a la columna nova però no
  s'han tornat a executar (el pas 3, «ajustar totes les seqüències», ja no existeix: ara ajusta la
  seqüència 1).

### Revisió de la columna (pas 4, 2026-11-07)

Primera revisió a la previsualització. Es demana simplificar els conceptes per a l'usuari:

| # | Vist | Fet |
|---|---|---|
| C8 | La distribució de l'esbós era més clara | Els nivells són **targetes** com a l'esbós (icona, tipus de nivell, nom i abast), lligades per la **línia de la cascada** (`SettingsLevels`). És una excepció a «una zona no es marca amb una caixa» (`docs/estandards/configuracions.md`), autoritzada: es pot canviar un patró si queda més clar. El nivell «Bloc» hi és sempre; sense selecció, només la capçalera |
| C9 | El bloc es veu seleccionat; la pàgina no prou | La pàgina activa porta la guia `sheetGuide` per fora del marc (la mateixa marca que el bloc) i un punt davant del títol, també amb una sola pàgina. A la disposició automàtica, quan hi ha una seqüència seleccionada |
| C10 | Les mides dels pictogrames confonen | **La mida i l'espai entre pictogrames són només del bloc.** El nivell «Document» només en conserva l'alineació |
| C12 | L'alineació també confon al nivell «Document» | Fora: el nivell «Document» ja no té cap ajust dels pictogrames. Tot és del bloc (vegeu R12 per a la pàgina automàtica) |
| C13 | La configuració dels pictogrames, on? (R12) | **Com abans, però per pàgina**: al nivell «Pàgina», secció «Pictogrames», l'interruptor **«La mateixa a tots els blocs»**. Activat, la mida, l'espai i l'alineació són allà i s'escriuen a tots els blocs propis de la pàgina (els comuns no, que surten a totes); el nivell «Bloc» ho diu i no en té. Desactivat, cada bloc es tria al nivell «Bloc». Amb un sol bloc a la pàgina, no hi és. És un **mode d'edició**, com era «Aplica a totes»: no es desa al fitxer. Sense que l'usuari n'hagi triat res, està activat si tots els blocs de la pàgina ja es veuen igual. A la disposició automàtica d'un sol full, activat escriu l'estil del document a totes les seqüències, com feia abans |
| C11 | La secció «Lloc» del bloc sobra | Fora. Les accions (a totes les pàgines, copiar, treure) continuen al menú del bloc, al full; les eines per copiar vindran més endavant |

### Contínua o en blocs (pas 4b, 2026-11-08)

Després de moltes voltes, la idea és **treballar com abans i afegir-hi la possibilitat de treballar
en blocs**, pàgina a pàgina. Qui ve de la versió d'abans troba el mateix d'entrada.

| # | Decisió |
|---|---|
| C14 | **Document**: el paper, les seqüències sense col·locar i el peu d'impressió. L'espai entre seqüències en surt (és de cada pàgina). **El peu de llicència va a totes les pàgines o només a l'última** («A quines pàgines», amb més d'una pàgina; `page.licenceOn`) |
| C15 | **Pàgina**: la fila **«Disposició»** tria **Contínua** (com sempre: les seqüències una darrere l'altra) o **En blocs** (cada seqüència és un bloc amb el seu lloc). El nom «Contínua» és provisional: **cal confirmar-lo** |
| C16 | **Contínua**: la direcció (files o columnes) i l'espai entre seqüències, de cada pàgina (`sheets[].direction`, `sheets[].sequenceGap`) |
| C17 | **En blocs**: «Repartiment» **En columnes** (N), **En files** (N) o **Amb una plantilla**. N columnes o N files creixen amb els blocs (ADR-005, decisió 17). Les plantilles són, de moment, la graella 2 × 2 i la tira a dalt; les de R3 vindran amb R4 |
| C18 | **Pictogrames**, a totes dues: «La mateixa a tots els blocs» o cadascun la seva (C13) |
| C19 | ~~Les columnes de dins d'un bloc surten de la interfície~~. Substituït per C23 |
| C20 | **Dos noms per a dues coses**: a una pàgina contínua, les peces són **seqüències**; a una pàgina en blocs, **blocs**. Ho diuen l'interruptor («La mateixa a totes les seqüències / a tots els blocs»), el tercer nivell de la columna («Seqüència» o «Bloc»), les ajudes i els avisos |
| C21 | Amb **la mateixa configuració** a la pàgina, seleccionar una seqüència o un bloc **obre el nivell «Pàgina»**, que és on es canvia; el tercer nivell ho diu |
| C22 | **Activar «La mateixa…»** posa a totes la configuració (mida, espai i alineació) **de la més petita**, que segur que hi cap, i **ho diu** amb un avís que en dona el nom. Si ja eren iguals, no canvia res |
| C24 | **Passar una pàgina a blocs** amb X seqüències la reparteix en **X files** si la pàgina contínua anava en files, o en **X columnes** si anava en columnes (abans, a partir de quatre, una graella). Així cada seqüència queda on era i, amb les columnes automàtiques (C23), els pictogrames de dins segueixen el mateix sentit: en files, en una fila; en columnes, en una columna. Canviar «En files» ↔ «En columnes» conserva el nombre i gira els pictogrames. També val quan una plantilla amb forma s'omple. Una sola caixa és «1 fila» o «1 columna» (`rows-1`, `columns-1`), no `full`, perquè els pictogrames sàpiguen en quin sentit van |
| C23 | **Les columnes de dins d'un bloc tornen**, només a les pàgines en blocs (nivell «Bloc»). Per defecte, **automàtiques**: en una pàgina en columnes, cada bloc posa els pictogrames **en una columna**; en files, **en una sola fila** (el «0 columnes» de l'encàrrec: sense límit); amb una plantilla, les que fan els pictogrames més grans. Es pot triar un nombre fix |

- **Sense pàgines pròpies** (un document de sempre), la vista és la de sempre: la pàgina és contínua
  i el nivell «Pàgina» té la direcció, l'espai, els pictogrames i «Afegeix una pàgina». Afegir una
  pàgina o passar-la a blocs fa explícita la pàgina (`explicitPages`) i, a partir d'aquí, la vista
  pinta cada pàgina amb els seus blocs.
- **Pàgina nova**: contínua. **Pantalla completa**: no té mil·límetres; s'hi veu el flux de sempre
  i no s'hi pot triar «En blocs».
- **Fitxer**: `sheets[].sequenceGap` i `page.licenceOn`, tots dos opcionals; esquema, fixture 17 i
  fonament 06 al dia. No cal pujar `schemaVersion`.
- **De passada**: la columna d'ajustos ocupa uns 420 px amb els marges, i el càlcul d'escala en
  reservava 380; el full apaïsat de sempre perdia la vora dreta i el de les pàgines passava per sota
  de la columna. Ara se'n reserven 424 (`SCREEN_MARGINS.medium`).
- **Queda**: els blocs comuns no es pinten a les pàgines contínues; confirmar el nom «Contínua»
  (C15). Els specs de captures de `e2e/screenshots/multiple-sequences*.spec.ts` tornen a fer el
  que feien (pas 3, la mida de totes amb «La mateixa a tots els blocs»; pas 4, en desactivar-ho,
  la d'una sola), però no s'han tornat a executar.

### Com ha quedat R4 (pas 5, 2026-11-08)

Decisions de l'usuari abans de començar: **els rètols es pinten ara** (no es deixen per després);
entren **les set plantilles de R3** que no són ja «X columnes» o «Y files» (T2, T3, T4, T5, T7, T8,
T9; T1 és «1 columna» i T6, un bloc amb columnes fixes); la miniatura va en una **graella de
botons**; i al mòbil la pàgina ensenya la plantilla **mantenint-la premuda**.

- **Selector** (`TemplatePicker`, al nivell «Pàgina» amb «Amb una plantilla»): una graella de
  botons amb la miniatura (`TemplateThumbnail`, SVG amb `sheetSurface` i `sheetGuide`: els espais
  de seqüència plens i els de rètol discontinus) i el nom del treball. La plantilla de la pàgina,
  marcada (`aria-pressed`). Les que no hi caben hi són, però apagades (`aria-disabled`), amb el
  tooltip «hi caben N seqüències, i aquesta pàgina en té M». «Millor apaïsat», al tooltip de la
  setmana, «Primer / Després» i l'economia de fitxes. La fila és `SettingRow` amb la variant nova
  **`control="block"`** (títol a dalt, control a tota l'amplada), afegida a l'estàndard.
- **Guies al full** (`TemplateGuides`): passar per damunt d'una opció, arribar-hi amb el teclat o,
  al tàctil, mantenir-la premuda (450 ms) hi dibuixa els espais amb `sheetGuide`; els de rètol,
  discontinus i amb la marca «Rètol». No mouen res ni s'imprimeixen. Deixar anar el dit no aplica;
  un toc curt, sí. L'estat és `templatePreview`, a `useViewSelection` (no va a Redux).
- **Plantilles** (`templates.ts`): `agenda-strip`, `today-agenda`, `first-then`, `week`,
  `token-board`, `story-page` i `menu`, en l'ordre de l'estudi. Un espai pot ser de rètol
  (`kind: "text"`, amb `label`, el text amb què neix). `grid-2x2` i `strip-top` ja no s'ofereixen,
  però es llegeixen. Les seqüències només van als espais de seqüència (`assignSlots`, `freeSlots`
  amb tipus, `templateFits`).
- **Rètols** (R9): aplicar una plantilla estrena un rètol a cada espai de rètol buit («Primer»,
  «Dilluns», «Treballo per…»…, a l'idioma de la interfície, en negreta i a mida 1,25). Es pinten com
  a text de debò al full, a la impressió i al PDF (`TextBlock`, `TextContent`); la mida és un màxim
  i es fa més petita si no hi cap d'alçada. A les pàgines contínues ocupen una línia sencera. Es
  seleccionen com un bloc, i el nivell **«Rètol»** de la columna (`TextBlockLevel`) en canvia el
  text, la mida de la lletra, la negreta i les alineacions. El menú del bloc (a totes les pàgines,
  copiar, treure) és el mateix: `PlacementBox` és ara la closca comuna de `SequenceBlock` i
  `TextBlock`.
- **En passar a «Amb una plantilla»**, la pàgina pren la que s'hi ajusta més (`closestTemplate`):
  amb tres seqüències, «Pàgina de conte», no «Setmana» amb cinc rètols. Si no n'hi cap cap, ho diu.
- **De passada**: `updatePlacement`, `removePlacement` i `removeSequencePlacements` perdien
  `licenceOn` («A quines pàgines» va la llicència) en tocar un bloc. Corregit, amb prova.
- **Fitxer**: no canvia. Els `id` nous són d'un camp de text lliure; s'han afegit a la descripció de
  l'esquema, al fonament 06 i a l'ADR-005 (decisió 20).

### Com ha quedat el pas 5b (2026-11-08)

Encàrrec de l'usuari després de veure R4, amb tres decisions preses abans de començar: moure i
canviar la mida es fa **a qualsevol pàgina en blocs** (no hi ha un tercer mode); el que no hi cap
en aplicar una plantilla **surt de la pàgina** (la seqüència continua al document); la quadrícula
**enganxa sempre al punt més proper**.

- **Les accions de la pàgina, només al menú «⋯»** de la seva capçalera (`PageActionsMenu`): la
  disposició (Contínua / En blocs), afegir una seqüència (pàgina contínua) o un bloc de seqüència
  o de text (pàgina en blocs), «Plantilla…» (les mateixes miniatures que la columna, en un
  popover, amb les guies al full), duplicar, moure i esborrar. La columna ja no té «Accions de la
  pàgina» ni «Afegeix una pàgina». El botó d'afegir de la capçalera segueix la disposició, i al
  mòbil només porta la icona (tooltip amb pressió llarga). El botó «Plantilla» de la capçalera ha
  desaparegut.
- **Plantilles sempre triables**: cap no està apagada. Si en una no hi caben tots els blocs,
  `ConfirmDialog` diu quins sortiran de la pàgina abans d'aplicar-la (`useApplyTemplate`,
  `overflowOf`). Tornar a aplicar la que ja té la pàgina treu els retocs a mà.
- **Blocs buits** (`EmptySlot`): els espais lliures del repartiment es veuen al full amb «Afegeix
  text» i «Afegeix una seqüència», que hi posen el bloc en aquell espai.
- **Disseny de la vista**: els botons (girar, imprimir, PDF, pantalla completa, ajustar, columna)
  són a dalt de la columna a l'escriptori (en vertical amb la columna amagada), i el full guanya
  l'espai. La columna fa tota l'alçada de la finestra i els ajustos es desplacen per dins
  (`useAvailableHeight`). El punt de la pàgina activa és verd primari; clicar el títol de la
  pàgina la porta a dalt de tot, sencera; «Ajusta» també hi porta la pàgina activa. **Pantalla
  completa** de la pàgina activa (també la pàgina única), sense marques d'edició. **Mòbil**: una
  pàgina cada vegada, lliscant o amb «Pàgina anterior/següent» (s'imprimeixen totes); el verd
  dels ajustos amb 2 px de marge i les targetes amb menys marge.
- **Mòbil, segona volta** (2026-11-08): les fletxes ‹ › són a la capçalera de la pàgina, a banda i
  banda de «Pàgina N de M», i «Afegeix una pàgina» és al menú «⋯». La previsualització fa
  l'amplada del verd (`SCREEN_MARGINS.phone`, 4 px). El verd fa tota l'alçada de la pantalla
  (`100dvh`) i les targetes s'hi desplacen per dins, amb les molles fixes a dalt i 12 px de marge.
  L'enllaç «Ajustos del bloc» ja no hi surt. **Es va provar d'enganxar la previsualització a dalt**
  i es va descartar: amb el full vertical, als ajustos només els quedaven uns 200 px.
- **Afegir pàgines des de l'inici**: un document sense pàgines pròpies (la pàgina única de sempre)
  té la mateixa capçalera que les altres pàgines (`SinglePageHeader`): «Pàgina 1 de 1», afegir i
  el menú «⋯», amb «Afegeix una pàgina». A l'escriptori, també el botó de sota del full. Qualsevol
  d'aquestes accions fa explícita la pàgina.
- **Repartiment i afegir previsible** (ADR-005, decisió 22): «Repartiment» té tres modes,
  *Columnes*, *Files* i *Lliure*, i a sota sempre les plantilles. La capçalera de cada pàgina porta
  una etiqueta («Columnes · 3», «Files · 2», «Lliure», el nom de la plantilla o «Contínua») amb un
  tooltip que diu què farà afegir-hi un bloc: una columna més, una fila més, el primer espai buit
  o l'espai buit més gran sense tocar els altres. «Disposició» porta l'etiqueta «Nou».
- **Nivell «Bloc» amb menys text**: la mida, l'espai i l'alineació, amb l'interruptor «La mateixa
  a tots els blocs» a dalt, hi són sempre (abans, amb l'interruptor activat, eren al nivell
  «Pàgina»). Sense textos d'ajuda, només l'avís si els pictogrames no hi caben. Sota «Columnes»:
  «Quants pictogrames per fila dins del bloc.»
- **A3 a l'escriptori**: el full passava per sota de la columna en finestres més amples que el
  contenidor de l'app; ara es mesura l'espai que deixa la columna.
- **Moure i canviar la mida** (la fase 4; ADR-005, decisió 21): el bloc seleccionat s'arrossega
  i té vuit nanses; amb el teclat, fletxes i Maj + fletxes. Tot salta a una quadrícula de punts
  de 20 × 24 (`grid.ts`, `GridDots`, `useBlockDrag`), que es veu mentre hi ha un bloc
  seleccionat. Les plantilles s'han ajustat perquè hi caiguin exactament.

### Com ha quedat el pas 6 (R10 i R11, 2026-11-12)

**Les decisions** (de la conversa del 12 de novembre):

- **Una sola direcció.** Els estils i la pàgina es fan a la configuració i es porten al document
  des de la vista. Res no va del document cap a les preferències. És el que simplifica: amb el
  catàleg, «aplicar-ne un a una pàgina o a un bloc» ja ho cobreix tot.
- **«El meu estil»** (R10 c) és el nom de la preferència i del panell (abans «Estil del document»,
  que editava el document obert). Opció **A**: el panell edita la preferència, i ja no hi ha cap
  editor de l'estil del document en si.
- **«Aplica el meu estil»** (R10 b) va al menú «⋯» de la **pàgina** i del **bloc**, no al
  document.
- **Sostre** (R10 d): 20 entrades amb compte.
- **R11**: el panell «Vista» de la configuració diu «La pàgina i els pictogrames amb què comencen
  els documents nous» i perd «Aplicar a la vista actual». «Pàgines noves» no es fa (B36).
- **«Simple»** substitueix «Contínua» (C15) a la interfície. Al codi i al fitxer continua sent
  `"auto"`.

**Què s'ha fet**:

| Peça | Canvi |
|---|---|
| Configuració, «El meu estil» | `DefaultSettingsPanel` edita `ui.defaultSettings` i ho desa en tancar la configuració. La capçalera (`MyStyleHeader`, abans `DocumentStyleHeader`) només té «Carrega un estil des d'un fitxer…» (passa a ser el meu estil) i «Desa el meu estil en un fitxer…». Les seccions ja no tenen «Aplica a tots» (B35) |
| Configuració, «Vista» | Descripció nova; fora «Aplicar a la vista actual»; només «Restaura la vista» |
| Columna de la vista | Sense peu: fora «Aplica el meu estil per defecte» (`ApplyUserDefaultStyleButton`, esborrat) i «Desa com a preferència» |
| Menú «⋯» de la pàgina i del bloc | «Aplica el meu estil» (`applyMyStyleThunk`): copia el meu estil a `styles` (o en reaprofita un d'igual) i hi apunta els blocs, treu el retoc de la vista dels blocs, es desfà sencer (la instantània del desfer guarda `styles`). Un document sense pàgines les fa explícites |
| L'estil amb nom, pintat sencer | `styleWithNamed`, `blockSequence` (la regla dels retocs, `followStyle`, extreta d'`applyStyleToDocument`), `useBlockLooks`. La targeta es mesura per seqüència i estil (`cardMeasureKey`, `cardSizeOf`) |
| Obrir un `.saacstyle` | El diàleg només ofereix «Fes-lo el meu estil». El bàner d'obrir un document ja no porta al panell (s'ha tret `stylePanelRequested`) |
| `SettingCardFontGroup` | Controlat del tot: abans no es resincronitzava quan la lletra canviava des de fora (carregar un estil) |
| Textos | «Simple», «El meu estil» i els missatges nous, en els cinc idiomes; fora els que ja no es fan servir |
| Format | Sense canvis: `styles` i `namedStyle` ja hi eren (ADR-005, decisió 6). Decisió 23 a l'ADR |
| Proves | `blockStyle.test.ts` i `freeLayoutThunks.test.ts` («Aplica el meu estil»); e2e `document-style-panel`, `saac-fixtures` i `accessible-names` adaptats |

### Com ha quedat el pas 7 (R7, 2026-11-14)

**Les decisions** (de la conversa del 13 i el 14 de novembre):

- **Dues paraules**: **estil** és com és cada pictograma (lletra, vores, colors, posició del text,
  pell, cabell, numeració); **distribució** és com es posen dins d'una seqüència o d'un bloc (mida,
  espai, alineació). A la interfície, «Distribució dels pictogrames» on hi cap i, si no,
  «Distribució».
- **Estil de bloc** és el nom per a l'usuari de l'estil amb nom (al codi, `NamedStyle`). Porta
  **només estil**: «Aplica el meu estil» ja no toca la distribució del bloc.
- **On**: no hi ha cap editor d'estils al document, perquè els estils van en una sola direcció
  (pas 6). Les accions són al menú «⋯», com totes les del bloc.
- **La disposició** de la pàgina passa de dos termes (Disposició: Simple / En blocs, i
  Repartiment: Columnes / Files / Lliure) a **una sola tria**: Simple · Columnes · Files · Lliure.
- El panell «Vista» de la configuració es diu **«Pàgina i distribució»**: com «El meu estil», guarda
  com vol l'usuari que comenci un document nou.
- **B35** no estava ben definit (els retocs són de la seqüència, no del bloc ni de la pàgina): es
  redefineix com a «Restableix els pictogrames d'aquesta seqüència» i s'ajorna.

**Què s'ha fet**:

| Peça | Canvi |
|---|---|
| Model (`model/blockStyle.ts`) | `namedStyleFrom` sense `view`; `applyNamedStyle` conserva la distribució del bloc i numera el nom si ja hi és (`uniqueStyleName`); nous `styleUseCount`, `targetStyleIds`, `updateNamedStyles` (es queda l'`id`, el nom i la `view` d'abans) i `removeNamedStyle` (un estil que no fa servir ningú surt del document) |
| Accions (`store/freeLayoutThunks.ts`) | `updateMyStyleThunk` («Actualitza amb el meu estil», origen `myStyleUpdate`) i `removeBlockStyleThunk` («Treu l'estil de bloc», origen `blockStyleRemove`); totes dues es desfan amb el snackbar de sempre |
| Menús «⋯» | Pàgina: «Actualitza amb el meu estil» si algun bloc seu té estil de bloc. Bloc: «Actualitza amb el meu estil» i «Treu l'estil de bloc» si en té. La disposició del menú de la pàgina, les quatre opcions |
| Columna | Nivell «Pàgina»: la fila «Disposició» amb quatre botons i sense la fila «Repartiment»; la secció «Distribució dels pictogrames». La tria és `hooks/useSheetDisposition.ts`, compartida amb el menú |
| Configuració | La pestanya «Vista» és «Pàgina i distribució»; la secció «Distribució dels pictogrames» |
| Textos | Els nous i els canviats en els cinc idiomes; fora «En blocs» (menú i columna) i «Repartiment» |
| Format | Sense canvis. Un estil amb nom amb `view` (dels documents d'abans) es continua llegint, pintant i escrivint igual (fonament 06) |
| Documents | Fonament 03 (vocabulari: estil, distribució, estil de bloc, disposició; cascada i accions), fonament 06, ADR-005 (decisió 24), `configuracions.md`, B31 resolta i B35 ajornada al backlog |
| Proves | `blockStyle.test.ts`, `freeLayoutThunks.test.ts`, `ViewLevels.test.tsx` (estil de bloc i disposició), `FreeLayoutPages.test.tsx`, `SettingsDialog.test.tsx`; e2e `accessible-names` (la pestanya nova) |

S'ha trobat i corregit de passada: en un document sense pàgines pròpies, passar a «Columnes» feia
una sola columna (comptava zero blocs) en comptes d'una per seqüència.

### Com ha quedat el pas 7b (la disposició per defecte, 2026-11-14)

**Les decisions**: el panell «Pàgina i distribució» guarda com vol l'usuari que comenci un document
nou, igual que «El meu estil», i la disposició n'és part. Les pàgines noves d'un document també
neixen amb aquesta disposició (B36). Sense plantilla per defecte: les plantilles depenen del que hi
ha a la pàgina (R11). Es fa abans del pas 8.

**Què s'ha fet**:

| Peça | Canvi |
|---|---|
| Preferència | `viewSettings.disposition` (`PageDisposition`: `auto`, `columns`, `rows`, `free`), opcional: sense valor, simple. A `shared-types`, a `types/ui.ts`, al validador de l'API i a l'esquema de Mongoose de l'usuari |
| Panell «Pàgina i distribució» | Fila «Disposició» després de l'orientació (`afterOrientation` de `GlobalViewControls`), amb l'ajuda «Com comença la primera pàgina d'un document nou, i les pàgines que s'hi afegeixen». La direcció i l'espai entre seqüències només en simple. La mostra posa les seqüències en columnes o en files. «Restaura» la torna a simple |
| La tria | `components/DispositionToggle/`, la mateixa peça a la columna (nivell «Pàgina») i al panell |
| Model (`model/pages.ts`) | `dispositionOf` (la disposició d'una pàgina), `newSheetWith` (una pàgina buida amb una disposició) i `initialPagesFor` (les pàgines d'un document nou); `insertSheet` a `sheets.ts`; `MAX_LINES` a `templates.ts` |
| Document nou | `NewDocumentPagesSync` (al layout, al costat de `DocumentDraftSync`) i `syncNewDocumentPagesThunk`: un document buit (sense `layout` propi, una seqüència buida, cap estil de bloc) pren la disposició quan s'ha restaurat l'esborrany, i la segueix si canvia la preferència. L'acció `newDocumentPagesInherited` no marca el document com a canviat |
| Pàgines noves | `addSheetThunk` fa servir `newSheetWith` amb la disposició de les preferències |
| Seqüències noves | `addNewSequenceThunk` (de `TabsSequences`): a l'última pàgina, com «Afegeix un bloc» si va en blocs. Revisa la decisió 14 de l'ADR-005, que les deixava sense col·locar |
| Textos | L'ajuda de la fila, en els cinc idiomes |
| Documents | Fonament 03 (§7), ADR-005 (decisions 14 i 25), `configuracions.md`, B36 resolta |
| Proves | `pages.test.ts`, `freeLayoutThunks.test.ts` (document buit en viu, document amb feina, pàgina nova, seqüència nova), `SettingsDialog.test.tsx` (la fila i el desat en tancar) |

### Com ha quedat el pas 7c (2026-11-14)

**Les decisions**:

- **Valors per defecte**: simple, mida 0,90, espai entre seqüències 7, espai entre pictogrames 1,5,
  alineació centrada en totes dues direccions. L'espai entre pictogrames demanat (1,2) s'arrodoneix
  a l'alça al pas del lliscador; la mida, primer 0,92 (0,95 arrodonida), es va baixar a 0,90.
- **La mostra**: tres seqüències de colors diferents (4, 5 i 6 pictogrames, numerats), amb una
  casella per amagar-ne cadascuna; l'etiqueta de la disposició a dalt; en columnes i files, tantes
  com seqüències visibles (automàtic: el nombre fix es va descartar), amb el requadre de cada
  bloc. **Sense números als blocs.**
- **La disposició, en 2 × 2 on no hi cap en línia**: Simple i Lliure a dalt, Files i Columnes a
  sota.
- **Lliure**: en passar-hi, les caixes fan la mida dels pictogrames. Després, si la seqüència es fa
  més gran que el bloc, el bloc creix; si es fa més petita, no; si l'usuari fa la caixa més petita,
  la seqüència s'hi adapta.

**Què s'ha fet**:

| Peça | Canvi |
|---|---|
| Valors per defecte | `configs/viewSettingsConfig.ts` (`VIEW_DEFAULT_*`). Només per a qui no té preferències desades i per a «Restaura» |
| La tria | `DispositionToggle` en una graella de dos per dos |
| La mostra | `ViewSettingsPreview` nou: fa els blocs amb `initialPagesFor` (i `fitSheetBlocks` en lliure) i la graella de cada bloc amb `blockGrid`; la pàgina simple, en flux com a la vista. Les caselles, al `previewAside` del panell. Els colors, `previewSequenceColors` a `palette.ts` |
| Lliure | `model/naturalBox.ts` (`naturalBoxMm`, `fitSheetBlocks`, `grownBox`); `setSheetFreeThunk` i el document nou en lliure fan les caixes a mida; `store/blockGrowth.ts` (`blockGrowthListener`, a `app/store.ts`) fa créixer els blocs, també des de l'edició; la vista hi deixa les targetes mesurades (`rememberCardSizes`, des de `useViewSelection`) |
| Textos | El nom del grup de caselles, en els cinc idiomes |
| Documents | ADR-005 (decisió 26), `configuracions.md`, `colors.md` |
| Proves | `naturalBox.test.ts`; `freeLayoutThunks.test.ts` (passar a lliure, créixer i no encongir) |

**Retocs de la revisió** (el mateix dia): l'etiqueta de la mostra, a la dreta; la disposició, en
línia si hi cap i en dues files si no (`control="wrap"` de `SettingRow`: en línia al panell de la
configuració, en dues files a la columna de la vista, amb el títol a dalt); i les icones dels
botons de tria (`IconToggleButton`), de 26 px en un botó que continua fent 55.

**La fila «Estil de bloc» es treu** (revisió del 14): la columna se centra en la disposició i la
distribució. Les accions de l'estil de bloc continuen al menú «⋯» del bloc i de la pàgina.

**Vist en provar-ho**: amb els valors nous, les tres seqüències de la mostra no caben senceres en
un full Carta apaïsat ni en simple ni en lliure; la mostra ho ensenya tal com seria (en lliure, el
bloc que no hi cap es fa més petit, amb l'avís «hi queden massa petits» a la vista).

### Preguntes que eren obertes

| # | Pregunta | Opcions |
|---|---|---|
| Q1 | Quin nom veu l'usuari per a una seqüència posada en una pàgina, amb la seva mida i el seu lloc? | «bloc», «caixa», «requadre», «zona»… |
| Q2 | Què fa el control de mida d'una seqüència dins d'una caixa (R6)? | La mida canvia la caixa (la caixa s'ajusta als pictogrames) · La mida és un màxim (la caixa mana, però no pinta més gran) · La mida mana i, si no hi cap, ho avisa |
| Q3 | R1: un sol model de pàgines per a totes dues disposicions? | Sí (proposat) · No, la disposició automàtica té pàgines però sense plantilles |
| Q4 | R3: la investigació, qui la fa? | Una cerca a la xarxa de materials publicats (ARASAAC, escoles, logopèdia) · Exemples reals de l'usuari i el seu entorn · Totes dues |

## 13. Estat a 2026-11-14 (passos 7, 7b, 7c i part del 8) i com continuar

Recull de les sessions del 7 al 14 de novembre (passos 4, 4b, 5, 5b, 6 i 7, PR #304, branca
`ccr-2207a706-ksozpj`). **És el lloc per on començar una sessió nova.** El detall i el perquè de
cada decisió són a §12 (C1–C24, R10–R12, «Com ha quedat R4», «Com ha quedat el pas 5b» i «Com ha
quedat el pas 6», «Com ha quedat el pas 7», «Com ha quedat el pas 7b» i «Com ha quedat el pas 7c»)
i a l'ADR-005 (decisions 16–26).

### Com funciona ara (el que veu l'usuari)

La idea de fons: **es treballa com abans, i cada pàgina pot passar a treballar en blocs**. Qui ve de
la versió d'abans troba el mateix d'entrada. I **els estils van en una sola direcció**: es fan a la
configuració i es porten al document des de la vista. I **estil** (com és cada pictograma) i
**distribució** (mida, espai i alineació) són dues coses: un estil de bloc no porta distribució.
Qui vol començar sempre en columnes (o en files, o lliure) ho tria a «Pàgina i distribució»: els
documents nous i les pàgines noves hi neixen.

**Al full** (la previsualització):

- **Cada pàgina té la seva capçalera**, també la pàgina única d'un document sense pàgines pròpies:
  «Pàgina N de M» (el punt verd marca l'activa; clicar el títol la porta a dalt de tot, sencera), una
  **etiqueta de la disposició** («Simple», «Columnes · 3», «Files · 2», «Lliure», el nom de la
  plantilla) amb un tooltip que diu què farà afegir-hi un bloc, el botó d'afegir (una seqüència a una
  pàgina simple; un bloc de seqüència o de text a una en blocs) i el **menú «⋯»**, l'únic lloc de
  les accions de la pàgina: la disposició (Simple, Columnes, Files o Lliure), afegir una seqüència o
  un bloc, «Plantilla…», **«Aplica el meu estil»** (a tots els blocs propis de la pàgina),
  **«Actualitza amb el meu estil»** (si algun ja té estil de bloc), i afegir, duplicar, moure i
  esborrar pàgines.
- **El menú «⋯» d'un bloc** (pàgines en blocs): a totes les pàgines, **«Aplica el meu estil»** (només
  a aquell bloc), **«Actualitza amb el meu estil»** i **«Treu l'estil de bloc»** (si en té un),
  copiar a una altra pàgina i treure'l.
- **Lliure**: en passar-hi, cada bloc fa la mida dels seus pictogrames (sense trepitjar-ne cap; si
  no hi cap, més petit). Després, si la seqüència es fa més gran que el bloc, el bloc creix.
- **Afegir un bloc** fa el que diu l'etiqueta: a columnes, una columna més; a files, una fila més;
  a una plantilla, el primer espai buit (si no n'hi ha, la pàgina passa a lliure); a lliure, l'espai
  buit més gran, sense moure els altres.
- **Els espais lliures** d'una plantilla són blocs buits amb «Afegeix text» i «Afegeix una
  seqüència».
- **Seleccionar**: clicar una peça (o Enter i Espai); Escape o un clic fora ho treuen. Un bloc
  seleccionat **es mou i se'n canvia la mida** arrossegant-lo o amb les nanses (o fletxes i Maj +
  fletxes), enganxat a una quadrícula de punts de 20 × 24 que es veu mentre està seleccionat.
- **Rètols** (blocs de text): neixen d'una plantilla, del menú d'afegir o d'un bloc buit; es pinten
  al full, a la impressió i al PDF, i s'editen a la columna.
- **Un bloc amb estil de bloc** es pinta sencer amb aquell estil (lletra, vores, posició del text,
  color, pell i cabell); la seva distribució i els retocs de cada pictograma es conserven.
  «Actualitza amb el meu estil» canvia tots els blocs que comparteixen l'estil de bloc, a qualsevol
  pàgina.
- **Botons de la vista** (girar, imprimir, PDF, pantalla completa de la pàgina activa, ajustar,
  amagar la columna): a dalt de la columna a l'escriptori; a sobre del full al mòbil.
- **Mòbil**: una pàgina cada vegada (fletxes ‹ › a la capçalera o lliscant); la previsualització fa
  l'amplada del verd; el verd fa tota l'alçada de la pantalla i les targetes s'hi desplacen per dins,
  amb les molles fixes.

**A la columna** (tres nivells lligats per la línia de la cascada, que segueixen la pàgina activa;
**sense peu d'accions** des del pas 6):

| Nivell | Què hi ha |
|---|---|
| **Document** | El paper; les seqüències **sense col·locar**; el **peu d'impressió**, amb «A quines pàgines» va la llicència |
| **Pàgina N de M** | **Disposició** (etiqueta «Nou»), una sola tria: *Simple* (direcció i espai entre seqüències), *Columnes* (N), *Files* (N) o *Lliure*. En blocs, a sota sempre les **Plantilles** amb miniatura (passar-hi per damunt en dibuixa els espais al full; si no hi cap tot, avisa abans de què sortirà de la pàgina). La secció **Distribució dels pictogrames** |
| **Bloc** / **Seqüència** / **Rètol** | El que hi ha seleccionat. Bloc i seqüència: «La mateixa a tots els blocs» a dalt, i la distribució (mida, espai i alineació, d'aquest o de tots); en blocs, les columnes de dins. Rètol: text, mida de la lletra, negreta i alineacions |

**A la configuració**:

| Pestanya | Què és |
|---|---|
| **El meu estil** | L'estil dels pictogrames de l'usuari (abans «Estil del document»): el reben els documents nous i el copia «Aplica el meu estil». «Carrega un estil des d'un fitxer…» i «Desa el meu estil en un fitxer…». Es desa en tancar la configuració |
| **Pàgina i distribució** (abans «Vista») | «La pàgina i la distribució dels pictogrames amb què comencen els documents nous»: paper, orientació, **disposició** (Simple · Columnes · Files · Lliure; també la de les pàgines que s'afegeixen), direcció i espai entre seqüències (en simple), i la distribució dels pictogrames (mida, espai i alineació). Només «Restaura la vista» |

### On és el codi

| Peça | Fitxer (dins d'`apps/web/src/`) |
|---|---|
| Selecció, pàgina activa, «La mateixa…», previsualització de plantilla | `features/free-layout/hooks/useViewSelection.tsx`, `usePageUniform.ts`, `useSelectedBlock.ts` |
| Aplicar plantilles amb avís, moure blocs, vista de la pàgina | `features/free-layout/hooks/useApplyTemplate.tsx`, `useBlockDrag.ts`, `usePageView.ts` (pantalla completa, portar a dalt, mides mesurades) |
| Com es veuen les targetes d'un bloc (estil de bloc) i les seves accions | `features/free-layout/hooks/useBlockLooks.ts`; `model/blockStyle.ts` (`styleWithNamed`, `blockSequence`, `cardMeasureKey`, `cardSizeOf`, `namedStyleFrom`, `applyNamedStyle`, `updateNamedStyles`, `removeNamedStyle`, `styleUseCount`, `targetStyleIds`) |
| La vista i la columna | `components/ViewSequencesSettings/ViewSquenceSettings.tsx` (maqueta, botons, escala amb l'amplada mesurada), `SettingsLevel`, `LevelCrumbs`, `SequenceViewRows` |
| Nivells | `features/free-layout/components/ViewLevels/` (`PageLevel`, `BlockLevel`, `TextBlockLevel`, `PagePictograms`, `LicencePagesRow`) |
| La disposició d'una pàgina (columna i menú) | `features/free-layout/hooks/useSheetDisposition.ts`, `components/DispositionToggle/` |
| La mida dels blocs lliures | `features/free-layout/model/naturalBox.ts`, `store/blockGrowth.ts` |
| La disposició dels documents nous | `features/free-layout/components/NewDocumentPagesSync/`; `store/freeLayoutThunks.ts` (`selectDefaultDisposition`, `syncNewDocumentPagesThunk`, `addNewSequenceThunk`); `model/pages.ts` (`dispositionOf`, `newSheetWith`, `initialPagesFor`); el panell, `features/user-settings/components/SettingsDialog/panels/ViewSettingsPanel/` |
| Pàgines al full | `features/free-layout/components/FreeLayoutPages/` (`FreeLayoutPages`, `PageHeader`, `SinglePageHeader`, `PageActionsMenu`, `AutoSheetFlow`, `PlacementBox` com a closca de `SequenceBlock` i `TextBlock`, `CardBaseMeasurer`, `EmptySlot`, `TemplateGuides`, `GridDots`, `templateNames.ts`) |
| Selector de plantilles | `features/free-layout/components/TemplatePicker/` |
| Model | `features/free-layout/model/`: `templates.ts` (plantilles, `FREE_TEMPLATE`, `arrangementOf`, `overflowOf`, `closestTemplate`), `distribute.ts` (`addPlacementsToSheet`: les regles d'afegir), `grid.ts` (quadrícula, `largestEmptyBox`), `blockGrid.ts`, `blockStyle.ts`; i `store/freeLayoutThunks.ts` (`applyMyStyleThunk`, `updateMyStyleThunk` i `removeBlockStyleThunk` inclosos) |
| El meu estil | `features/user-settings/components/SettingsDialog/panels/DefaultSettingsPanel/` (`DefaultSettingsPanel`, `MyStyleHeader`, `DefaultForm`); `features/sequence/hooks/useOpenSaacFile.ts` (carregar-lo d'un fitxer); `features/sequence/components/DocumentStyle/PendingDefaultStyleDialog.tsx` (obrir un `.saacstyle`) |
| Escala | `features/print/hooks/useScaleCalculator.ts` (`availableWidth`; `SCREEN_MARGINS.phone` a `utils/pageFormat.ts`) |
| Fitxer | Sense canvis de format en aquests passos: només `id` nous de `sheets[].template` (les plantilles de R3 i `"free"`), a l'esquema, al fonament 06 i a l'ADR-005. «Aplica el meu estil» fa servir `styles` i `namedStyle`, que ja hi eren; des del pas 7 no hi escriu `view` |
| Proves | `ViewLevels.test.tsx`, `FreeLayoutPages.test.tsx`, `TemplatePicker.test.tsx`, `model/*.test.ts` (`grid`, `distribute`, `templates`, `blockStyle`…), `freeLayoutThunks.test.ts`, `useScaleCalculator.test.ts`, `naturalBox.test.ts`. Avui: 484 del web i 67 d'i18n |

### Què queda obert

Decisions petites, per si es volen fer abans del pas següent:

- **B35** és fet: «Restableix els pictogrames d'aquesta seqüència», al menú «⋯» dels blocs de
  seqüència (no a les pàgines simples, que no tenen menú de seqüència).
- **Un document buit segueix la disposició** de les preferències en viu; amb la primera feina (un
  pictograma, una segona seqüència, un estil de bloc) ja no. Si l'usuari ha canviat la disposició
  a la vista d'un document encara buit i després canvia la preferència, mana la preferència.
- **Un document nou encara sense desar** hereta el meu estil en viu (fonament 03, §7): canviar el
  meu estil a la configuració el canvia també. És el comportament de sempre, però ara que els
  estils «van en una sola direcció» potser sorprèn.
- **Estils de bloc**: només n'hi ha un camí d'entrada, el meu estil (amb comptes, el catàleg, B33).
  Un bloc no pot passar a l'estil de bloc d'un altre bloc sense «Aplica el meu estil». El nom és
  el de l'idioma de la interfície en crear-lo i no es pot canviar.
- **Moure blocs**: es poden trepitjar, i res no diu que una pàgina té retocs a mà. No es poden moure
  entre pàgines arrossegant (per a això, «Copia a la pàgina»). Si el full lliure és ple, un bloc nou
  es posa petit a dalt a l'esquerra, a sobre dels altres.
- **Els rètols no s'editen damunt del full** (doble clic o Enter, com proposava R9); a les pàgines
  simples no tenen menú, i les seqüències tampoc (per a «Aplica el meu estil», el de la pàgina).
- **Un bloc lliure que creix** pot trepitjar-ne un altre (decisió 26); en passar a lliure no, però
  un bloc que no hi cap es fa més petit.
- **Les seqüències noves** van a l'última pàgina, també si és en blocs (decisió 14 revisada): en un
  document de moltes pàgines potser l'usuari esperaria la pàgina que mira.
- **Al mòbil, les guies de les plantilles de la columna queden fora de la vista** (la pàgina és més
  amunt); des del menú «⋯» sí que es veuen.
- **Peces a prova** que no són a l'estàndard: `SettingsLevel` (targeta amb vora, excepció a C8),
  `LevelCrumbs` (C7), l'etiqueta de la disposició i l'etiqueta «Nou». Decidir si passen a
  `docs/estandards/configuracions.md`, i **quan es treu l'etiqueta «Nou»**.
- **Els blocs comuns** («A totes les pàgines») només es pinten a les pàgines en blocs.
- **«Millor apaïsat»** només es diu al tooltip (P2).
- **Plantilles**: l'ordre continua sense validar amb usuaris (estudi, §4); les tires per retallar
  (línies de tall) no són al pla.

Pendents de més abast:

- **Les captures dels e2e no coincideixen** en aquest entorn, ja abans del pas 6 (tornat a comprovar al pas 7) (comprovat a la
  base, amb els mateixos píxels): `saac-fixtures` («la vista es pinta igual que abans», totes) i
  `document-style-panel` («la previsualització hi cap»). També falla `accessible-names` («la
  columna… té tots els controls amb nom»): busca «Esquerra» sense cap bloc seleccionat, i des del
  pas 4 l'alineació és al nivell «Bloc». Cal regenerar-les i adaptar la prova, en un entorn de
  referència.
- ✅ **Captures de la notícia de diverses seqüències** (`e2e/screenshots/multiple-sequences*.spec.ts`):
  la notícia és superada, amb enllaç a `pages-and-blocks` (`docs/plans/PLA-noticies.md`, 2026-12-06).
- ✅ **Una notícia** per al mode de pàgines (publicada el 2026-12-06, `pages-and-blocks`). Ara és
  N-1 (i N-2, «El meu estil») de `docs/plans/PLA-noticies.md`, que també recull les captures de
  `multiple-sequences` (§5).
- **El núvol** encara no coneix les pàgines ni els estils amb nom (fase 5; els comptes estan apagats).
  El catàleg de diversos estils, amb comptes, també és d'aleshores (B33).
- Preexistent: `printDimensions` sense ús a `ViewSquenceSettings.tsx` (avís del lint).

### La pantalla sencera amb blocs — ✅ feta (2026-11-18)

**Com ha quedat** (va a la release de la vista al mòbil; decidit per l'usuari el 2026-11-18):

- **El model**: `DocumentLayout.screen` (shared-types) i `page.screen` al `.saac` (esquema, lector,
  escriptor, fonament 06 i fixture 18). `sheetAreaMm` ja no torna mai `null`: per a `FULLSCREEN`,
  la pantalla desada (o la d'ara) passada a mil·límetres, sense marge d'impressió i amb la franja
  del peu. `layoutAreaMm(layout)` és l'àrea de la pàgina d'un document, i la fan servir
  `selectSheetArea` i el creixement dels blocs. `createPageFormat` rep la pantalla desada.
- **Encendre-la** (`changePageLayoutThunk`): l'interruptor «Pantalla sencera» ja no s'apaga amb
  pàgines en blocs. En passar-hi es desa la pantalla d'ara (`currentScreen`, apaïsada) i els blocs
  es recol·loquen (`rescalePages`: els d'una plantilla, al seu espai; els moguts a mà, en
  proporció); en tornar al paper, la pantalla s'oblida i els blocs tornen al paper igual. Entre
  dos papers no es recol·loquen, com abans. No es desfà, com canviar de paper.
- **La pregunta** (`ScreenShapeNotice`, a la pàgina de vista): si la forma de la pantalla d'ara
  difereix més d'un 2 % de la desada (`differentShape`), un bàner ho diu i ofereix «Adapta'l a
  aquesta pantalla» (`adaptToScreenThunk`). Es desfà amb el snackbar de sempre: la instantània
  porta, només aquí, la pàgina del document. Tancar-lo el deixa tancat fins que es torna a obrir el
  document.
- **La pantalla completa** d'un document amb pàgines a pantalla sencera ensenya les pàgines una a
  una, amb els blocs (abans hi anava el flux de sempre). Sense pàgines pròpies, com abans.
- **Imprimir**: el botó no hi és, ni el PDF. **Ctrl+P no s'ha tocat**: surt el que ja sortia (el
  paper per defecte de la regió, apaïsat, `generatePrintCSS`); no s'ha comprovat si hi cap sencer.
- **Proves**: `rescale.test.ts`, `placement.test.ts`, `pageFormat.test.ts`, les accions a
  `freeLayoutThunks.test.ts` (encendre, tornar, adaptar i desfer), el format a `saac.test.ts`
  (fixture 18), i `e2e/fullscreen-blocks.spec.ts` a l'escriptori i al mòbil.

La proposta, tal com es va escriure:

**Què es vol**: poder treballar amb pàgines en blocs (plantilles i disposició lliure) en un document
de **pantalla sencera**, el que es fa per mirar-lo a pantalla completa i no per imprimir-lo. Avui
no es pot (D3): els blocs es col·loquen en mil·límetres de paper, i la pantalla sencera no en té, i a
més la seva forma canvia d'un aparell a l'altre. L'interruptor «Pantalla sencera» de sota la mida de
pàgina hi és, però apagat (`GlobalViewControls`, `paperOnly`).

**Decisions de l'usuari** (2026-11-18):

| Id | Pregunta | Decisió |
|---|---|---|
| PS1 | D'on surt la forma del full | **De la pantalla on s'encén**, en aquell moment, i es desa al document |
| PS2 | Què passa en una pantalla d'una altra forma | **Es pregunta si s'adapta** a la d'ara |
| PS3 | Imprimir i PDF | **No**: un document de pantalla sencera només es mira a pantalla completa. Ja avui, la fila de sortides només hi té «Pantalla completa» |
| PS4 | L'orientació | **Sempre apaïsada**, també als mòbils i a les tauletes, que la miren girats. **Ja fet** (2026-11-18): `createPageFormat("FULLSCREEN")` és la pantalla apaïsada, digui el que digui l'orientació |

**El model proposat**:

- **Un paper virtual.** El full de pantalla sencera fa una amplada fixa en mil·límetres (la d'un A4
  apaïsat, per exemple) i l'alçada que en surt amb la proporció desada. Així els blocs continuen en
  mil·límetres i tot el mode lliure funciona igual: plantilles, moure, mides, blocs comuns i
  rètols. El canvi és a `sheetAreaMm`, que avui torna `null` per a `FULLSCREEN`.
- **La proporció, al document**: un camp opcional al costat de `size` (`screenAspect`, amplada /
  alçada, sempre ≥ 1 per PS4). Un document antic de pantalla sencera sense el camp pren la de la
  pantalla on s'obre, sense preguntar. Camp opcional: no cal pujar `schemaVersion` (com al
  mode lliure, ADR-005), però sí l'esquema, una fixture i el fonament 06.
- **En una pantalla d'una altra forma** (més d'un 2 % de diferència), el full es veu sencer i
  encongit, amb vores, i la vista **pregunta si s'adapta** (PS2). Proposta: un bàner com el de
  «Aquest document té el seu propi estil», amb «Adapta-ho a aquesta pantalla» i la creu. La
  pregunta és estat de la pantalla: si es diu que no, no es torna a fer fins que es torna a obrir.
- **Adaptar** canvia la proporció desada i recol·loca els blocs: els d'una plantilla es tornen a
  calcular amb els espais de la plantilla (`slotToBox`, que ja treballa en fraccions del full); els
  moguts a mà s'escalen en proporció. Es pot desfer, com qualsevol canvi del document.
- **Imprimir** (PS3): el botó no hi és. **Ctrl+P no es pot aturar**; cal decidir què surt al paper
  (proposta: el full encabit en el paper per defecte, apaïsat, sense dir-ho enlloc).

**Passos** (L, toca diverses capes):

1. El paper virtual: `sheetAreaMm` i `selectSheetArea` amb la proporció; proves de model.
2. El format: `screenAspect` a l'esquema, al lector i a l'escriptor, fixture i fonament 06.
3. L'interruptor deixa d'estar apagat amb pàgines en blocs; en encendre'l es desa la proporció de la
   pantalla, i en canviar de paper a pantalla sencera (i a l'inrevés) els blocs es recol·loquen com
   en canviar de mida de paper.
4. La pregunta d'adaptar (bàner) i el recol·locament, amb desfer.
5. Proves: unitàries del model i del recol·locament, i e2e a l'escriptori i al mòbil (encendre-la
   amb blocs, obrir-la en una altra forma i adaptar-la, la pantalla completa pàgina a pàgina).
6. Documentació: D3, ADR-005 («La pantalla completa no té mil·límetres») i fonament 06.

**Abans de començar, cal decidir**: on va dins de l'ordre de la feina (abans o després de la release
de la vista al mòbil, i abans o després del pla «Estil i contingut dels blocs»), i el que surt amb
Ctrl+P.

### El pas següent

Els passos 7, 7b, 7c i els dos petits del 8 són fets (2026-11-14). El que ve ara:

1. **Provar aquesta branca al servidor de proves** (PR #304) i apuntar el que es trobi a faltar en
   treballar-hi de debò. L'etiqueta «Nou» de la disposició es queda mentrestant.
2. **Un pla nou, «Estil i contingut dels blocs»**, en una branca nova i amb el seu propi document
   de pla i el seu ADR. Parteix de dues idees de l'usuari:
   - **L'estil a la columna**: si la columna de la vista parla de disposició i distribució, també
     ha de poder parlar d'estil, amb ajustos per canviar la lletra, el color del text i el color de
     fons d'un bloc. Seria un **retoc del bloc** (com la mida i la negreta dels rètols): no trenca
     la direcció única (decisió 23), perquè res no torna a les preferències, però cal decidir com
     conviu amb l'estil de bloc («Aplica el meu estil», «Actualitza amb el meu estil»): què mana
     sobre què, i què fa actualitzar un estil de bloc amb un bloc retocat. El fons del bloc
     s'imprimeix: toca l'estàndard de colors i el PDF.
   - **Blocs d'imatge**, al costat dels de seqüència i de text: un tipus de bloc nou al `.saac`
     (esquema, fixture, fonament 06), on es guarden les imatges (dins del fitxer, a l'esborrany i,
     amb compte, al núvol, amb els límits de `docs/estudis/ESTUDI-limits-serveis-gratuits.md`) i com es
     trien, es retallen i s'ajusten a la caixa.

   Primer les decisions, després l'esbós de la columna i finalment la implementació per passos.
3. **Al final del pla nou, el que queda del pas 8** (a sota).

### Pendent del pas 8: va al final del pla següent

Es va decidir no fer-ho ara (2026-11-14) perquè la columna canviarà amb el pla nou i s'ha de
documentar una sola vegada, ja redissenyada:

- **Les peces a prova, a l'estàndard** (`docs/estandards/configuracions.md`, «Components
  compartits»): `SettingsLevel` (la targeta amb vora de cada nivell, excepció a «una zona no es
  marca amb una caixa», C8), `SettingsLevels` i la línia de la cascada, `LevelCrumbs` (les molles,
  C7) i l'etiqueta de la disposició (el `Chip` de la capçalera de la pàgina i de la mostra de
  «Pàgina i distribució»). Decidir si passen tal com són o es retoquen.
- ✅ **Treure l'etiqueta «Nou»** de la fila «Disposició»: se'n va amb la notícia (2026-12-06, D5 de
  `docs/plans/PLA-noticies.md`).
- **Les pàgines simples no tenen menú de seqüència**: «Aplica el meu estil», «Restableix els
  pictogrames d'aquesta seqüència» i la resta només s'hi arriben des del menú de la pàgina o en
  blocs. Decidir-ho amb el disseny nou de la columna.
- Revisar que cap text d'ajuda de la columna o de la configuració parli encara de «vista» en el
  sentit antic (la pàgina «Vista» sí que es diu així).

### Encàrrec per obrir la sessió següent

> Comencem un pla nou: **estil i contingut dels blocs**, la continuació del mode lliure de pàgina.
> Crea una branca nova des de la del PR #304 (`ccr-2207a706-ksozpj`) o des de `main` si ja s'ha
> fusionat; pregunta'm quina abans de començar.
>
> Llegeix primer `docs/plans/fets/PLA-mode-lliure.md`, **§13** (com funciona ara, on és el codi, què queda
> obert, «El pas següent» i «Pendent del pas 8») i, de §12, «Com ha quedat el pas 7» i «Com ha
> quedat el pas 7c». Després `docs/decisions/ADR-005-disposicio-lliure.md` (decisions 4–7, 9, 20,
> 23, 24 i 26) i `docs/fonaments/03-model-contingut-estil.md` (§1, el vocabulari; §4 i §5, la
> cascada, les accions sobre l'estil i la direcció única). Per als blocs d'imatge,
> `docs/fonaments/06-compatibilitat-i-dades.md` (el format i els blocs que el lector no entén) i
> `docs/estudis/ESTUDI-limits-serveis-gratuits.md`. Abans de dissenyar la columna,
> `docs/estandards/configuracions.md`; per als colors (el fons del bloc s'imprimeix),
> `colors.md`.
>
> La tasca d'aquesta sessió és **només el pla**: escriu `docs/PLA-estil-i-contingut-dels-blocs.md`
> amb les decisions que cal prendre i les teves propostes —l'estil del bloc a la columna (lletra,
> color del text, color de fons) com a retoc del bloc i com conviu amb l'estil de bloc; els blocs
> d'imatge (format, on es guarden, com es trien i s'ajusten)—, l'ordre dels passos i, com a
> **últim pas, el «Pendent del pas 8»** del pla del mode lliure. Fes-me les preguntes abans
> d'escriure cap codi.
>
> Normes: `npm run typecheck` net i els tests passant; textos nous a `packages/i18n/messages/` en els
> cinc idiomes; cap color fora de `palette.ts`; si canvia el format `.saac` o `.saacstyle`, esquema,
> fixture i fonament 06. Passa `prettier` només als fitxers tocats, mai a carpetes senceres.
>
> Entorn: cal `npm ci` a l'arrel. Per provar amb Playwright, `launchOptions.executablePath:
> "/opt/pw-browsers/chromium"`. Si el servidor de Vite ja era en marxa quan s'han canviat les
> traduccions, cal tornar-lo a arrencar amb `--force`. Per arribar a la Vista, clica la pestanya
> «Vista»: un `page.goto` recarrega la pàgina i perd el document obert. Hi ha un document de prova
> a `apps/web/test/fixtures/saac/02-diverses-pestanyes.saac` (s'obre amb el menú principal i el
> `input[type=file]`).
