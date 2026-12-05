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
