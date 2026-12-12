# Capes flotants: diàlegs, avisos i botons flotants

> **Quan llegir-lo:** abans de declarar un `Dialog`, un `Snackbar` o un botó flotant.

Tot el que sura per damunt de la pàgina. Font única de veritat:
`components/AppDialog/`, `components/AppFullScreenDialog/`,
`components/FloatingLayer/`, `style/appShape.ts` i
`style/floatingControl.ts`. La raó de cada regla és a
`docs/estudis/ESTANDARD-capes-flotants.md` (inventari, troballes F1–F13 i pla).

## La forma

- **Un sol radi: `APP_CORNER_RADIUS` (20 px)**, el dels toggles. El porten els
  botons (`StyledButton`), els diàlegs, els avisos i els botons flotants. El del
  diàleg **el posa el tema** (`MuiDialog`): cap diàleg no se l'ha d'escriure al
  seu `sx`. El `fullScreen` en queda fora (`paperFullScreen` a 0).
- `APP_CONTROL_BORDER_WIDTH` (1,75) i `APP_CONTROL_SIZE` (55) completen el joc.
  **No hardcodejar cap d'aquests tres valors** enlloc.
- **Els camps no porten el radi de la casa**: `APP_FIELD_RADIUS` (12 px) per als
  camps de text, els desplegables i els avisos **en línia**, via el tema
  (`MuiOutlinedInput`, `MuiFilledInput`, `MuiAlert`). Un camp és un contenidor
  on s'escriu, no un control que es prem: amb els 20 px s'assemblaria a un botó,
  i amb els 4 de MUI semblava enganxat de fora de la targeta que el conté. Els
  avisos **flotants** en queden fora: porten el radi de la casa des de
  `floatingNoticeSx`, que mana per damunt del tema.

## Diàlegs

- **Hi ha dos diàlegs canònics i cap més: `AppDialog` i `AppFullScreenDialog`.**
  Mai un `Dialog` de MUI fora d'aquestes dues carpetes, ni amb
  `DialogTitle`/`DialogActions` a mà.
  - **`AppDialog`** per a una pregunta, un missatge, un formulari o una llista:
    centrat, títol al mig i accions al peu.
  - **`AppFullScreenDialog`** per a una superfície de treball: pantalla
    completa, barra superior amb títol, tabs si en té i la creu de tancar.
  No són un component amb dues cares ni una excepció l'un de l'altre: són dues
  formes diferents, i encabir-les en un sol component volia dir el doble de
  props i dues personalitats. Un tercer tipus de diàleg seria un tercer
  component canònic, mai un `Dialog` escrit a mà.
- **Capçalera de tres franges**: una de buida, el títol centrat amb el seu
  distintiu, i la ranura d'icona. Les dues franges laterals fan la mateixa
  amplada perquè el títol quedi centrat **de debò** tant si hi ha acció com si
  no.
- **El títol diu on ets; el distintiu (`badge`) diu sobre què** —el número del
  pictograma—, i **forma part del nom accessible** (`aria-labelledby` amb els dos
  identificadors): «Editar Pictograma 4», no «Editar Pictograma».
- **A la ranura de la capçalera d'un `AppDialog` només hi va un menú de més
  accions. Mai una creu de tancar**: tancar viu al peu, en un sol lloc (F1).
  L'`AppFullScreenDialog` sí que porta la creu a la barra, i no al peu: a
  pantalla completa no hi ha peu on posar-la, i la barra és on tothom la busca.
  Cada forma té **un** lloc per tancar, i sempre el mateix.
- **Peu (`AppDialogActions`)**: l'acció que no és ni acceptar ni cancel·lar va
  **sola a l'esquerra** (l'esborrat del modal d'edició, `outlined error`; la
  sortida que evita la pèrdua d'un `ConfirmDialog`); a la dreta, tancar o
  cancel·lar en text i, a la seva dreta, l'acció principal en `contained`.
  **Excepció**: quan la destrucció *és* l'acció principal (`ConfirmDialog`), va
  a la dreta i plena.
- **Els botons del peu són `StyledButton`**, i els de text i els `outlined`
  porten **`color="inherit"`**: el verd de la casa sobre el paper es queda a
  **2,1:1** i no es llegeix en tema clar (F11). El verd només al botó ple, on va
  amb `primary.contrastText` (7,2:1).
- **Amplada**: `xs` per a una pregunta o un missatge, `sm` per a un formulari o
  una llista. Sempre `fullWidth`, perquè si no dos diàlegs germans surten de
  mides diferents.
- **`fullScreenOnMobile`** fa que un `AppDialog` ocupi tota la pantalla per sota
  de `sm`. És la mateixa forma (capçalera, contingut i peu amb el tancar), no un
  `AppFullScreenDialog`: només deixa de surar. Per a formularis llargs d'ús
  freqüent, com l'edició d'un pictograma; mai per a una pregunta o un missatge.
- **`dividers`** (per defecte sí) es treu quan el diàleg només porta un
  missatge: sense estructura a dins, les línies només hi afegeixen pes.
- **`statusSlot`** és per al progrés o l'error que ha de quedar visible entre el
  contingut i el peu: dins d'una llista llarga quedaria fora de pantalla
  justament mentre s'espera.
- **L'alçada de la barra d'un diàleg a pantalla completa** surt de
  `APP_FULLSCREEN_APPBAR_HEIGHT`, que exporta `AppFullScreenDialog`. Per sota de
  `md` la barra és `position: fixed` i no ocupa lloc: el buit que la compensa el
  posa el propi diàleg, i la mostra enganxada dels panells s'hi aparta amb
  `SETTINGS_APPBAR_OFFSET`, que en surt. Un sol número, en un sol lloc.
- **El gest d'enrere tanca el diàleg** (lliscar des de la vora a l'Android, el
  botó d'enrere), i no surt de la pàgina de sota. Ho fan tots dos diàlegs
  canònics amb `useCloseOnBack` (`shared/hooks/`), només als dispositius tàctils:
  en obrir-se posen una entrada a l'historial amb la mateixa adreça, i el gest
  la treu. Tanca la capa de dalt, i crida el mateix `onClose` que la creu. Per
  això un diàleg que desa en tancar desa igual (B49).
- Drawer, menús i popovers són capes de navegació i queden fora d'aquest
  estàndard.

## Panell de baix

> Ve de C29 de `docs/BACKLOG-ux.md` (resolta el 2026-11-19). El pla i les
> decisions, a `docs/plans/fets/PLA-vista-mobil.md`; l'esbós, a `docs/esbossos/esbos-vista-mobil.html`.
> La raó, a F14 de `docs/estudis/ESTANDARD-capes-flotants.md`.

- **`AppBottomSheet` és l'únic panell de baix**: el tercer component canònic de
  capes flotants, al costat dels dos diàlegs, i no una variant de cap. Viu a
  `components/AppBottomSheet/` i no sap res de qui el fa servir. **Només per
  sota de `md`**; a partir de `md`, el mateix contingut és una columna.
- **No és modal.** El que queda a sobre continua viu: sense fons que tapi, sense
  trampa de focus, `role="region"` amb nom. Si una cosa ha de bloquejar la
  pàgina, és un diàleg, no un panell.
- **Tres alçades**: **plegat** (només la capçalera), **mig** (el 50 % de la
  pantalla) i **sencer** (tot menys una franja de 64 px a dalt). Mai el 100 %:
  la franja és un **botó que torna a mig**, no un tros del contingut, i no s'hi
  pot arrossegar res.
- **Es mou per la nansa i la capçalera, mai pel contingut**, que es desplaça per
  dins (`overscroll-behavior: contain`). A la capçalera, un botó alterna plegat ↔
  mig, diu què farà i porta `aria-expanded`. **El botó és amagat només a la
  vista**: és a l'arbre d'accessibilitat i a l'ordre de tabulació, i es veu quan
  rep el focus. Amb el dit, el panell es mou per la nansa, i qui el munta l'ha de
  poder pujar d'un toc d'una altra manera (a la vista, tocar el full o les molles).
- **A sencer només s'hi arriba arrossegant; per això cap funció no pot dependre
  de sencer.** A mig hi ha d'haver tot, amb el seu scroll: sencer és comoditat.
  És el que fa que arrossegar no trenqui el criteri WCAG 2.5.7.
- **La pàgina de sota no es desplaça.** El que hi ha a sobre del panell s'encongeix
  per cabre a l'espai que queda (fins a l'alçada de mig). Una pàgina amb scroll
  sota un panell amb scroll torna a ser el problema que el panell resol (F14).
- **Declara la seva alçada** a `FloatingLayer`, de tres maneres: com a **reserva**
  (`setFloatingInset`, el que el contingut deixa al final), com a **terra**
  (`setFloatingFloor`, la variable `--app-floating-floor`) i com a **sòcol**
  (`setFloatingBase`, `--app-floating-base`: l'alçada del panell plegat). Els
  avisos llegeixen el terra i s'hi posen damunt: són de pas i s'han de veure.
  **El botó d'estat llegeix el sòcol**: es queda fix just per damunt del panell
  plegat, el panell (que és per damunt seu) el tapa quan puja a mig o a sencer, i
  es torna a veure quan baixa. Qui obre els ajustos els mira a ells, no el desat,
  i les accions del botó també són al menú lateral. Si el botó d'estat llegís la
  reserva, saltaria amunt cada cop que surt un avís al seu costat, perquè els
  avisos també en declaren. Es declaren amb el panell quiet, no a cada píxel de
  l'arrossegament.
  **El terra no passa mai de mig**: a sencer, damunt del panell només hi ha la
  franja que torna a mig, i un avís que s'hi posés damunt la taparia. A sencer,
  doncs, els avisos suren damunt del contingut a l'alçada de mig (la reserva,
  en canvi, és la de debò).
- **El que rep el focus dins del panell, el panell el porta a la vista.** El
  navegador no ho sap fer: el panell baixa amb un `transform`, i per a ell un
  camp de la part de baix «ja es veu» encara que sigui sota la pantalla. Es
  porta a la vista el que s'hi arriba amb el teclat (`:focus-visible`) i els
  camps de text, que obren el teclat virtual; un lliscador tocat amb el dit,
  no, perquè saltaria sota el dit que l'arrossega. I es torna a mirar quan el
  panell canvia d'alçada amb el focus a dins, que és el que fa el teclat
  virtual en obrir-se.
- **La barra de l'app s'amaga a mig i a sencer i torna a plegat.** El panell ho
  diu amb un senyal genèric (`setFloatingRaised`, que es llegeix amb
  `useFloatingRaised`); no toca la barra ni en sap el nom.
- **Controlat des de fora**: l'alçada és una prop (`snap`) i el panell la demana
  amb `onSnapChange`, perquè qui el munta l'ha de poder portar a mig (en
  seleccionar, a la vista). Els textos (el nom de la regió, el botó i la franja)
  també els posa qui el munta: el component no en té cap de propi.
- **Les alçades són estat de la pantalla**: no van a Redux, ni al document, ni a
  les preferències. I el panell no arriba mai al paper (`usePrintSheet`).

## La capa del mòbil girat

- Per sota de `md`, una pàgina que **només es treballa amb el mòbil dret** ho diu
  amb una capa: **el fons de l'escriptori del tema, translúcid** (blanc en clar,
  negre en fosc; `rotateVeil` de `palette.ts`), una **icona animada** de girar el
  mòbil i el text que ho explica.
- **No es tanca**: desapareix en tornar a posar el mòbil dret. No és un avís que
  es pugui despatxar, perquè la pàgina de sota no funciona girada.
- **No surt a la pantalla completa**, que en horitzontal sí que té sentit.
- Amb `prefers-reduced-motion`, la icona no es mou. La capa es llegeix com a
  `role="status"`.
- Avui només la porta la vista (M6 del pla). Una altra pàgina que la vulgui l'ha
  de justificar: girar el mòbil és un gest normal i no s'ha de prohibir per
  defecte.

## La fletxa de la vora

- **Passar de pàgina és lliscar**, a la vista i a la pantalla completa. La fletxa
  n'és l'**alternativa d'un toc**, mai l'única manera.
- **Tocar la vora** (el 15 % de l'amplada de cada costat, fora dels blocs) fa
  sortir una fletxa **semitransparent** (un token de `palette.ts`) de 44 px
  durant **2 segons**. Cada pas de pàgina torna a comptar el temps, per passar-ne
  diverses seguides. Sense pàgina en aquella direcció, no surt.
- **Amagada només a la vista**: les dues fletxes són sempre a l'arbre
  d'accessibilitat i a l'ordre de tabulació, i es mostren quan reben el focus.
  Qui fa servir el teclat o el lector de pantalla no ha de saber que hi ha una
  vora per tocar.
- **El focus no es perd en arribar a la vora del document**: la fletxa que es
  prem amb el focus i desapareix (a la primera o l'última pàgina) el passa a
  l'altra, que és la que ara té pàgina.
- **El full no fa zoom amb el doble toc** (`touch-action: manipulation` a l'espai
  del full): a la disposició lliure, el doble toc obre els ajustos. Lliscar i
  pessigar continuen funcionant.

## Visita guiada

> Ve de V12 de `docs/plans/PLA-vista-nova.md` (2026-12-06): la vista nova passa a ser la de per
> defecte, i qui hi arriba des de la d'abans ha de trobar on és cada cosa.

- **Què ensenya**: les novetats des de l'última versió publicada (la que diu el tag de producció,
  avui `v2.4.2`), no només on és cada cosa. Quan surti una release amb novetats que es vegin, la
  visita es revisa amb les notícies (`docs/plans/PLA-noticies.md`, §3).

- **`GuidedTour` és l'única visita guiada**: el quart component canònic de capes flotants
  (`components/GuidedTour/`). No sap res de cap pàgina: rep els passos ja traduïts i, per a cada
  un, els selectors del que ha d'il·luminar. Quins passos té cada pàgina ho diu qui la munta
  (`features/guided-tour/`, `NewViewTour`).
- **Les àncores són `data-tour="…"`** (o un `data-testid` que ja hi era), mai una classe de MUI ni
  un text: el text canvia amb l'idioma i la classe amb la versió.
- **Un pas sense on anar no surt.** Si el tros que il·lumina no es veu (al mòbil, el menú tancat;
  a la tauleta, la tira d'icones), el pas se salta, i el recompte («2 de 6») es fa en obrir la
  visita, perquè no salti a mig camí. Un pas sense selectors va al mig de la pantalla.
- **És modal**: un vel (`tourScrim` de `palette.ts`) enfosqueix tot el que no és el pas, el focus
  queda a la targeta i va al botó principal de cada pas. Esc o «Salta la visita» la tanquen, i a
  l'últim pas només hi ha «Fet». La targeta porta la forma de la casa (`APP_CORNER_RADIUS`) i els
  botons de peu dels diàlegs (`StyledButton`, `inherit` i el principal ple).
- **La targeta va al costat del que il·lumina** (a sota; si no hi cap, a sobre o als costats) **i
  no surt mai de la pantalla**: si no hi cap enlloc, com el full de la vista al mòbil, es queda
  dins de la pantalla per damunt del tros il·luminat. Tapar-ne un tros és millor que deixar
  «Següent» fora de l'abast del dit (B50).
- **Surt sola una vegada** per pàgina i navegador, quan no hi ha cap diàleg obert, i **es torna a
  fer des del menú** («Visita guiada»). Haver-la vista es recorda al navegador (`guidedTourSeen`):
  és de la pantalla, no del document ni de les preferències.
- **Les proves la donen per vista**: `src/test/setup.ts` i el `storageState` de
  `playwright.config.ts`. Només les seves proves la treuen.
- **No arriba mai al paper.**

## El paper

- **Al paper hi van els fulls, i res més.** No s'amaga el que sobra: es pinta
  **només** la còpia dels fulls que `usePrintSheet` penja del `body`
  (`#print-root`): un en el flux, un per pàgina en el mode lliure, cadascun al
  seu paper (`break-after: page`), i tota la resta queda fora per defecte —l'app sencera i les
  capes que MUI posa a `document.body` amb un portal: menú lateral, tooltips,
  menús, avisos i diàlegs. És el mateix camí que fa l'exportació a PDF, que
  captura `.preview-content` i prou.
- **Per què no s'amaguen una per una.** Es va provar, i era una llista negra:
  cada capa nova n'és una fuita. I no és només una taca al paper: MUI col·loca
  els poppers amb un `transform: translate(1384px, …)` en línia, **escrit en
  píxels per JavaScript**. Quan el navegador replanteja la pàgina a l'amplada
  del full per imprimir, aquella capa es queda clavada on era a la pantalla
  —molt fora del paper—, i el navegador encongeix **tot el dibuix** per fer-l'hi
  cabre: el full sortia al 76 % només per tenir el ratolí damunt del botó
  d'imprimir. Passa a tots els motors, no només al WebKit. Vegeu C22 de
  `docs/BACKLOG-ux.md`.
- **Ctrl+P i el botó han de donar el mateix full.** El botó prepara la còpia ell
  mateix; Ctrl+P no passa per cap codi nostre i només avisa amb `beforeprint`.
  Qualsevol canvi aquí ha de cobrir els dos camins.

## Avisos flotants

- **Una sola aparença** (`floatingNoticeSx`): `Alert variant="outlined"` sobre
  `background.paper` **opac**, amb el radi de la casa i ombra. La severitat la
  diuen la vora i la icona, mai un fons de color.
- **Una sola posició** (`floatingSnackbarSx`): per sota de `sm` l'avís aparta el
  control que hi hagi al racó, i la separació surt de `FLOATING_CONTROL_CLEARANCE`,
  **calculada des dels tokens**. Abans era un 72 escrit a mà a partir dels 48 px
  del botó, i quan el botó ha canviat de mida el número ha deixat de quadrar sense
  que res ho digués.
- **I amb la mateixa àncora que el que hi conviu**: per sota de `sm` l'avís es
  posa a `FLOATING_EDGE_GAP` de baix i de l'esquerra, no als 8 px de MUI. Avís i
  botó d'estat comparteixen la franja de baix; amb dues bases separades per 8 px
  es veien com dues peces de la mateixa família mal col·locades (C19).
- **Només s'aparta si hi ha de què apartar-se** (`useFloatingCorner`): qui ocupa
  el racó inferior dret declara la reserva mentre és a la pantalla —el botó
  d'estat a l'editor i al visualitzador, la fletxa dreta a les notícies— i l'avís
  la llegeix d'una variable CSS, igual com el contingut llegeix l'alçada del peu
  de `floatingInset`. Amb el desplaçament escrit a l'`sx` de l'avís, l'aplicava
  **tota** l'app: a la pantalla d'inici, on `BackendWakeUpNotice` també es munta
  —i on el desvetllament de Render és més probable, perquè és on es fa el primer
  login del dia—, l'avís sortia descentrat 79 px apartant-se de res. Sense cap
  control al racó, l'avís es queda enganxat als dos cantons, amb el mateix marge
  a banda i banda (F13).
- **El que no marxa sol, reserva espai** (`useFloatingInset`): una capa
  `position: fixed` no ocupa lloc al document, i quan la pàgina s'acaba l'última
  fila de pictogrames queda a sota sense cap scroll que la pugui apartar (F12).
  L'alçada es **mesura**, no es calcula: el mateix missatge fa dues línies en
  escriptori i cinc en un telèfon. Les confirmacions de tres segons
  (`FeedbackSnackbar`) **no** reserven res: fer saltar la pàgina cada cop que es
  desa alguna cosa seria pitjor que el que arregla.
- El contingut (`Container` de `BarNavigation`) reserva sempre
  `FLOATING_BOTTOM_INSET` —el que ocupa el botó, que hi és sempre— i, per
  damunt, el que declari la capa més alta.
- **La reserva del final de la pàgina no protegeix qui acaba al mateix racó**:
  amb la pàgina tot just més alta que la finestra —entre 30 i 90 px d'scroll, o
  sigui a 900 i 950 px d'alçada, que són mides de pantalla corrents— el botó
  flotant queia damunt de «Desa com a preferències» de la columna de vista, i cap
  reserva vertical ho arregla, perquè a scroll 0 aquell botó ja és dins la franja
  del flotant. Qui comparteix el racó reserva l'**amplada** del botó
  (`FLOATING_CONTROL_CLEARANCE`), igual que fan els avisos: és el mateix token i
  el mateix criteri, en horitzontal.

## Botons flotants

- **`floatingControlSx` és l'única manera de vestir-ne un**: la forma del toggle
  seleccionat (radi 20, vora d'1,75 i tint del color al 20 %), però **opac**. El
  tint transparent del toggle funciona sobre el gris de configuració; el botó
  flotant sura sobre el full, i amb transparència s'hi veurien passar els
  pictogrames per sota.
- **Una sola àncora**: `FLOATING_EDGE_GAP` (16 px) del cantó, tant per al botó
  d'estat com per a les fletxes de novetats —i, per sota de `sm`, també per als
  avisos flotants, que hi comparteixen franja.
- **Al mòbil, el botó d'estat no sura**: viu a la dreta de la barra de navegació
  de baix (`MobileNavBar`, vegeu `navegacio.md`), i la frase d'estat i les
  accions en surten cap amunt. Mentre hi és, no declara el racó
  (`useFloatingCorner` amb `enabled` a `false`) i els avisos ocupen tota
  l'amplada.

## Estat de migració

- ✅ **`PictEditModal`** — la referència: capçalera, distintiu i peu en surten.
- ✅ **`ConfirmDialog`**, **`SettingsSaveErrorDialog`**, **`SaveDocumentModal`**,
  **`LoadDocumentModal`**, **`AuthModal`**, **`ModalDownload`**.
- ✅ **Avisos** — els tres `Snackbar` comparteixen aparença, posició i reserva.
- ✅ **Botons flotants** — `DocumentStatusFab` i les fletxes de `NewsNavBar`.
- ✅ **`SettingsDialog`** (abans `DefaultSettingsDialog`) — era l'única excepció
  declarada: un `Dialog` de MUI a pell, amb la seva barra, la seva transició i la
  seva creu escrites a dins. Ara la forma viu a `AppFullScreenDialog` i el
  diàleg de configuració només hi posa els tabs i els panells. **Ja no hi ha cap
  excepció: zero `Dialog` de MUI fora dels dos components canònics.**
- ✅ **Visita guiada** — `GuidedTour` i `NewViewTour` (2026-12-06).
- ✅ **Vista al mòbil** — `AppBottomSheet`, la capa del mòbil girat
  (`RotatePhoneOverlay`) i la fletxa de la vora (`EdgePageArrows`). Fet a les
  fases 3 a 5 de `docs/plans/fets/PLA-vista-mobil.md` i tancat a la fase 6 (2026-11-19).
  Les proves en dispositius de debò són a P2 de `docs/BACKLOG-ux.md`.
