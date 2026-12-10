# Pla: la vista nova, separada de la vella

*(2026-12-05, branca `claude/sidebar-menu-sequences-awksev`. Continua el menú lateral del
2026-12-04: funcionava, però feia «sensació de mal acabat» perquè era la barra de sempre amb
condicions al mig.)*

**Què**: la vista nova (la de l'edició nova, `useEditLayout().isNew`: sempre al mòbil, i a
l'escriptori si l'usuari la tria) té una estructura pròpia, separada de la vella, que torna a ser
exactament la d'abans. La vella se'n va amb B42.

## Decisions (respostes de l'usuari, 2026-12-05)

| # | Decisió |
|---|---|
| V1 | Al mòbil, el menú s'obre amb la **pestanya**, enganxada a la vora esquerra |
| V2 | A dalt només queda la **franja verda** (`primary.main`), prima i contínua com la de la pàgina d'inici, i el menú lateral comença per sota |
| V3 | La icona de l'estil de la capçalera és **la mateixa paleta**, amb l'aspecte del **control flotant** de la casa (`floatingControlSx`) i **tan gran com un botó de confirmació** per defecte |
| V4 | L'estil dels menús (el del botó de la casa: cantonada, negreta, sense majúscules) val **per a totes dues vistes** |
| V5 | Les seqüències que ja tenen l'estil del document **el conserven**; la galeria ja no l'ofereix per tornar-hi |
| V6 | El límit de **20 seqüències és estricte**: arribat a 20, no se n'afegeix cap més |
| V7 | A la vista, les accions principals van en una **barra de baix al mig**, com la de l'edició: Imprimir i el PDF amb text; girar el full i ajustar-lo, amb icona (2026-12-05) |
| V8 | En passar d'Edició a Vista, el menú de l'esquerra **es plega a la tira d'icones** (a l'escriptori) i la columna d'ajustos de la dreta s'obre (2026-12-05) |
| V9 | En tornar a Edició, el menú de l'esquerra **torna obert** (2026-12-05) |
| V10 | Detalls abans de tancar (2026-12-05): el botó d'estil i el botó d'estat, de la mida dels controls de la casa; «⋯» de la seqüència amb **Duplica** i **Elimina** sempre; la seqüència, centrada a l'edició (d'amplada i d'alçada, a l'espai que queda sota la capçalera); la fila «Estil» del bloc, amb el nom retallat i la paleta al costat; l'entrada on s'és del menú, amb la vora dels toggles; la **pantalla sencera**, a la barra de baix de la vista; i el botó d'estat de la vista nova, **sense Descarrega ni Document nou** (ja són al menú) |
| V11 | Navegació (2026-12-06): a l'escriptori, **girar el full** va a la columna, al nivell «Document», com al mòbil (no a la barra de baix). Al mòbil, **lliscar des de la vora** passava d'Edició a Vista (vora dreta cap a l'esquerra) i de Vista a Edició (vora esquerra cap a la dreta). *Tret el 2026-12-10 (B49 del backlog): a l'Android el sistema s'emporta el gest d'enrere de totes dues vores; ara es passa pel menú lateral.* A la vista del mòbil, les pàgines **es desplacen** una sota l'altra com a l'escriptori, cada una de l'alçada de la vista; lliscar i les fletxes de la vora queden per a la pantalla completa |
| V12 | Release (2026-12-06): a l'escriptori, **la nova surt per defecte**. Qui vol la d'abans hi torna des del menú («Torna a l'edició d'abans»), i la tria es recorda en aquest navegador. La vista nova s'explica amb una **visita guiada dins l'app** i una notícia |

## Fases

1. **Separar les dues vistes.** `BarNavigation` torna a ser el de la base (la vista vella, sense
   condicions). La vista nova és `components/AppShell/`. `LanguageLayout` tria l'una o l'altra amb
   `useEditLayout`. L'anunci de ruta i el títol de la pestanya, compartits.
2. **L'estructura de la vista nova.** La franja verda (V2); fora la barra de dalt i els seus
   botons (Edició, Vista i Configuració, que ja són al menú); el logotip i «SequenciAAC» al menú
   (plegat, només el logotip); el botó d'obrir i tancar, una pestanya a la vora del menú (V1);
   la línia de sobre «Configuracions» i la de sobre la cerca, a la mateixa alçada
   (`BOTTOM_BAR_HEIGHT`).
3. **Les seqüències al menú.** Fora «Afegeix una seqüència» del menú (ja és al «+» de la barra de
   baix); «⋯» a cada seqüència de la llista amb les accions de la capçalera (canvia l'estil,
   reanomena, restableix, elimina), en un sol component; la capçalera central perd el «⋯» i hi
   posa el botó d'estil (V3).
4. **Límit de 20 seqüències** (V6, B45): una constant (`MAX_SEQUENCES`) i un sol hook per
   afegir-ne (`useAddSequence`) que fan servir tots els botons. A partir de 16, el títol de la
   llista diu «Seqüències · 17 de 20». A 20, no s'afegeix i un avís ho explica; el botó no es
   desactiva mai. Un document més gran s'obre sencer.
5. **El toc personal dels menús** (V4): al tema, els desplegables (`MuiMenu`, `MuiMenuItem`) i
   els elements del menú lateral prenen la forma del botó de la casa.
6. **Per a totes dues vistes.** La galeria d'una seqüència ja no ofereix «L'estil del document»
   (V5: si la seqüència el té, surt marcat com l'estil d'ara, i prou); «Color de la categoria»
   passa a dir-se «Clau Fitzgerald».

7. **La columna de la vista** (V7–V9; només la vista nova, la vella no canvia). Els ajustos de la
   vista van a una columna fixa a la dreta, el mirall del menú lateral (`ViewSettingsAside`): per
   sota de la franja, el fons de la configuració, la vora verda cap al full i la seva pestanya
   (`SidebarTab` amb `side="end"`). A l'escriptori aparta el full i comença desplegada; a la
   tauleta va per sobre i comença plegada; al mòbil, el panell de baix de sempre. Les accions,
   a la barra de baix (`ViewActionsBar`), amb la línia a l'altura de la del peu del menú. El
   botó d'amagar la columna i la fila de botons de dalt de la columna de la vella no hi són.
   `AppShell` plega el menú en arribar a la vista i l'obre en tornar a l'edició.

8. **Detalls abans de tancar** (V10). `StyleButton`, un sol botó d'estil per a la capçalera
   de l'edició i la fila «Estil» del bloc (`APP_CONTROL_SIZE`). `useDuplicateSequence` i
   `sequenceCopied` (amb el límit de 20); «Elimina la seqüència» hi és sempre, i amb una sola
   seqüència diu per què no es pot. `SettingRow` guanya la variant `fill`. `menuListSx` pinta
   la seleccionada i el ratolí amb la vora i l'ombra dels toggles. «Torna a l'edició d'abans» no
   surt a la tira d'icones, com les seqüències; el «+» de la barra de baix de l'edició pren
   l'aspecte del control flotant (`floatingControlSx`), com el botó d'estil i el d'estat.
   Una seqüència nova (o duplicada) ja no va a cap pàgina: només la primera hi és d'entrada
   (ADR-005, decisió 14 revisada). El diàleg d'edició d'un pictograma s'obre amb l'acordió
   «Estil del pictograma» desplegat. Amb un bloc seleccionat a la vista, Supr o la tecla d'esborrar el treuen
   de la pàgina, com «Treu-lo d'aquesta pàgina» del seu menú (es pot desfer); no quan s'escriu
   en un camp ni amb un diàleg o un menú obert.

9. **Navegació** (V11). `renderActions` ja no porta girar el full: `GlobalViewControls` el mostra
   a la columna també a la vista nova. `useEdgeSwipeNavigation` (a `AppShell`, només al mòbil i
   amb el menú tancat): el dit ha de començar a 32 px de la vora i lliscar-ne 60 cap a dins; no
   dins d'un diàleg, un menú o un calaix. A `FreeLayoutPages`, `onePage` queda per a la pantalla
   completa: al mòbil el contenidor de les pàgines es desplaça per dins (la pàgina de l'app no),
   cada pàgina fa `flex: 0 0 100%`, es mesura la primera per encongir-hi el full, i la pàgina
   activa la diu l'observador, com a l'escriptori.

## Estat

| Fase | Estat |
|---|---|
| 1 | ✅ Fet (2026-12-05): `AppShell`, `LayoutShell`, `useRouteAnnouncement`; `BarNavigation` torna a ser el de la base |
| 2 | ✅ Fet (2026-12-05): franja verda, logotip al menú, `SidebarTab`, `BOTTOM_BAR_HEIGHT` |
| 3 | ✅ Fet (2026-12-05): `SequenceActionsMenu`, `RenameSequenceDialog`, `useSequenceStyleInfo`; botó d'estil flotant a la capçalera |
| 4 | ✅ Fet (2026-12-05): `MAX_SEQUENCES` = 20, `useAddSequence`, compte des de 16. B45 resolta |
| 5 | ✅ Fet (2026-12-05): `MuiMenu`, `MuiMenuItem` i `menuListSx` (els dos menús laterals); `APP_MENU_ITEM_RADIUS` |
| 6 | ✅ Fet (2026-12-05): galeria sense «L'estil del document» per a una seqüència (ADR-006 esmenat, fonament 03); «Clau Fitzgerald» |
| 7 | ✅ Fet (2026-12-05): `ViewSettingsAside`, `ViewActionsBar`, `ASIDE_WIDTH_VARIABLE`; el menú es plega a la vista i torna obert a l'edició. Les proves en tauleta de debò, pendents |
| 8 | ✅ Fet (2026-12-05): `StyleButton`, `useDuplicateSequence`, `SettingRow` `fill`, pantalla sencera a `ViewActionsBar` |
| 9 | ✅ Fet (2026-12-06): girar el full a la columna, `useEdgeSwipeNavigation`, pàgines desplaçables al mòbil |
| V12 | ✅ Fet (2026-12-06): `useEditLayout` sense tria dona la nova. Les proves e2e escrites per a la d'abans la fixen al `storageState` de `playwright.config.ts`. La visita guiada: `GuidedTour` (genèric) i `NewViewTour` (`features/guided-tour/`), una per a l'edició i una per a la vista, sola la primera vegada i des del menú («Visita guiada»); vegeu «Visita guiada» a `docs/estandards/capes-flotants.md`. La notícia és `new-layout` (`docs/plans/PLA-noticies.md`, fase 5) |
