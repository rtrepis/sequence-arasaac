# Navegació: tabs i senyal de sessió

> **Quan llegir-lo:** abans de tocar `AppTabs/`, `TabsEditView`, els tabs del modal de configuracions, `BarNavigation`, el menú lateral (`AppNavigationDrawer`) o `UserAvatar`.

## Estàndard de tabs (icona + text)

Font única de veritat: `apps/web/src/components/AppTabs/`. Cobreix els tabs d'edició/visualització (`TabsEditView`) i i els del diàleg de configuració (`SettingsDialog`, que els declara i els passa a `AppFullScreenDialog`).

### Component compartit

- **`AppTab`** — l'única manera de declarar un tab amb icona i text. Props: `label` (string **ja traduït**, no un node), `icon`, més tot el que accepta `Tab` (`value`, `component`, `to`…). Aplica `iconPosition="start"`, els estils responsius i l'`aria-label`. **Mai declarar un `<Tab>` de MUI amb `label={<Typography>…</Typography>}` a mà.**
- **`tabsStyled`** — estils del contenidor `Tabs` sobre la NavBar verda (indicador i colors derivats de `primary.contrastText`). Viu a `appTabs.styled.ts`, **no** a la carpeta de cap component consumidor.

### Regla d'icona i text

- **Per sobre de `sm` (600px)**: icona + text en línia, com fins ara.
- **Per sota de `sm`**: **només el tab seleccionat conserva el text**; la resta queden en icona. Sempre hi ha, doncs, un text visible que diu on ets, sense malgastar amplada amb els tabs on no ets. **Criteri únic per a tots els tabs de l'app** — barra de navegació i modal de configuracions es comporten igual; `AppTab` no té cap prop per variar-ho.
- **L'`aria-label` és sempre present** amb el text traduït — el tab no perd mai el seu nom accessible encara que el text no sigui visible, cosa crítica en una app d'AAC.
- **Res d'encapçalaments duplicats dins el panell**: el nom del tab actiu el diu el propi tab, no un `h2` a sobre del contingut. Un títol repetit a cada panell és soroll en una pantalla on l'alçada és el recurs escàs.
- **Els contenidors amb 3 tabs o més van `variant="scrollable"` amb `scrollButtons="auto"`** (cas del diàleg de configuració): en mòbil el tab actiu amb text pot desbordar la barra, i les fletxes apareixen només on hi ha ratolí (MUI les amaga en tàctil, on ja hi ha swipe).
- **El valor del tab es deriva de l'estat real, no d'estat local**: `TabsEditView` calcula el tab actiu des de `useLocation()`. Amb `useState` inicialitzat a un valor fix, recarregar `/view-sequence` marcaria «Edició» — i com que el tab actiu és l'únic amb text en mòbil, l'error seria doblement desorientador.
- **Mai fer servir `Tooltip` per portar el text del tab en mòbil**: en tàctil només s'obre amb long-press (~700 ms), no és descobrible, xoca amb el menú contextual del sistema i es tanca sol. El tooltip és un ajut d'escriptori, mai l'única via al text.
- **Res de text apilat sota la icona**: «Pictogrames» i «Vocabulari» no hi caben en un tab estret i acabarien truncats, i el tab creixeria en alçada empenyent l'AppBar de 42px.
- **El breakpoint és `APP_TAB_LABEL_BREAKPOINT` (`sm`)**, el mateix de l'estàndard de configuracions. No multiplicar ruptures.
- **L'amagada és per CSS**, no per `useMediaQuery`: així el layout no depèn d'un render de JavaScript ni fa flash en carregar.
- **Tot l'ajust responsiu va dins d'un `theme.breakpoints.down(sm)`**, mai amb objectes `{ xs: …, sm: … }`. Per sobre del breakpoint el tab ha de conservar **intactes** les mides natives de MUI. En particular, **mai declarar `fontSize: "inherit"` per a escriptori**: el tab heretaria l'`1.75rem` del `Toolbar` de `BarNavigation` (i el `1rem` del body al diàleg) en lloc del seu `0.875rem`, i tant la icona com el text es veurien desmesurats. Per això `appTabSx` i `appTabLabelSx` són funcions de `theme`, no objectes.
- **Diana tàctil**: en `xs` el tab sense text baixa a `minWidth: 48` (el mínim WCAG de diana tàctil, no menys) i la icona creix a `1.4rem` per compensar la pèrdua del text. El tab seleccionat, que sí que mostra text, recupera les mides normals.
- **El títol de la barra cedeix abans que els tabs**: a `AppFullScreenDialog` el títol s'amaga en `xs` (`display: { xs: "none", sm: "block" }`) i el nom del diàleg passa a l'`aria-label` del `Dialog`.
- **Un destí es diu amb un nom; una acció, amb un verb**: els tabs i els ítems de navegació que
  porten a un lloc són noms (**Edició** · **Vista**, i al drawer Inici · Novetats · Configuració);
  els ítems que obren un diàleg i fan alguna cosa són verbs (Descarrega · Carrega). Els quatre tabs
  del modal de configuracions són noms per la mateixa raó. El motiu és l'amagada d'etiquetes en
  mòbil: com que el tab seleccionat és l'únic amb text, aquell text diu **on ets**, no què pots fer,
  i un infinitiu sol es llegeix com una acció pendent. **La regla s'aplica per idioma, no traduint
  mecànicament**: en anglès i en italià el terme estàndard del menú ja és «Edit» i «Modifica», i
  forçar-hi un nom seria pitjor.
- **Marca curta en mòbil**: el `h1` de `BarNavigation` mostra `APP_SHORT_NAME` (**«SqAAC»**) per sota de `sm` i «SequenciAAC» a partir de `sm`, amb l'`aria-label` del `h1` sempre amb el nom sencer. **No fer servir «SAAC» sol com a nom curt**: és el terme genèric del sector (Sistemes Augmentatius i Alternatius de Comunicació) i es llegiria com a categoria, no com a marca; «SqAAC» conserva l'arrel del nom propi. (És de la vista vella: al mòbil, la vista és sempre la nova, que no té barra.)

### Estat de migració

- ✅ **`TabsEditView`** — 2 tabs (Edició/Vista) via `AppTab`; valor derivat de `useLocation()`.
  Les etiquetes surten de `@shared/messages/navigation.lang`, **compartides amb el drawer**: el
  mateix destí no es pot dir de dues maneres segons per on s'hi arriba (era B4 del backlog).
- ✅ **`SettingsDialog`** — 4 tabs declarats a l'array `SETTINGS_TABS` (valor + icona + missatge); qui els pinta, dins d'un `Tabs` scrollable, és `AppFullScreenDialog`.
- ➖ **`TabsSequences`** — fora d'aquest estàndard. Amb l'**edició d'abans**, els seus tabs són
  números de seqüència, sense icona ni text traduïble. Amb l'**edició nova** no en té: les
  seqüències es trien al menú lateral (vegeu més avall).

---

## Menú lateral

Font única de veritat: `components/AppNavigationDrawer/` (el menú, `SidebarItem`, `SidebarTab` i
`sidebarLayout.ts`). El pinta **una sola vegada** `AppShell`, l'estructura de la vista nova; les
Novetats en pinten un de propi, només per sobre. Pla: `docs/plans/PLA-vista-nova.md`.

- **Dues vistes, dues estructures** (`LayoutShell`, segons `useEditLayout().isNew`: la nova sempre
  al mòbil, i a l'escriptori si l'usuari la tria). La **vella** és `BarNavigation`, sencera i sense
  condicions: la barra verda amb el logotip, que obre el calaix d'abans
  (`AppNavigationDrawerClassic`), Edició i Vista, i la configuració; i les seqüències en pestanyes.
  La **nova** és `AppShell`: només la franja verda a dalt (`TOP_STRIP_HEIGHT`, la de la pàgina
  d'inici), el menú lateral i el contingut. La tria és una de sola per a tota l'app i canvia
  l'estructura a l'instant. La vella se'n va amb B42.
- **Com el d'un xat, segons l'amplada** (`useSidebarDevice`): a l'**escriptori** (des de `lg`),
  obert i fix al costat del contingut, i es pot plegar a la tira d'icones; a la **tauleta** (de
  `sm` a `lg`), la tira d'icones, i la pestanya obre el menú sencer per sobre; al **mòbil** (per
  sota de `sm`), tancat. S'obre i es tanca **sempre amb la pestanya** (`SidebarTab`), que surt de la
  vora del menú; al mòbil, amb el menú tancat, és enganxada a la vora esquerra de la pantalla.
- **Ordre**: dalt, el logotip i «SequenciAAC» (plegat, només el logotip; el nom de la pàgina, l'h1,
  el porta `AppShell` per als lectors de pantalla); després els destins (Inici · Novetats · Edició ·
  Vista), el document (Document nou · Descarrega · Carrega) i **les seqüències del document**
  (`SequenceNavList`), com les converses, que és l'única part que es desplaça; a baix, un sol botó
  amb la configuració i el compte, que obre un menú cap amunt. Amb sessió, el botó porta la rodona
  de l'usuari i el correu. **No hi ha «Afegeix una seqüència»**: és al «+» de la barra de baix.
- **Cada seqüència té el seu «⋯»** (`SequenceActionsMenu`): canvia l'estil, canvia el nom,
  duplica-la (una còpia al final, «_nom_ (còpia)», amb el límit de 20: `useDuplicateSequence`),
  restableix els pictogrames i elimina-la. «Elimina la seqüència» hi és sempre: amb una sola
  seqüència, un avís diu que el document n'ha de tenir una com a mínim. La capçalera de l'edició nova ja no en té: només el nom i,
  a la dreta, el botó d'estil. (L'edició d'abans, sense menú lateral, conserva el «⋯» a la
  capçalera.)
- **Les seqüències només es trien aquí.** Ni pestanyes, ni fletxes, ni lliscament. Triar-ne una
  l'obre a l'edició (hi porta si s'és a la vista) i tanca el menú si era per sobre. L'oberta es
  marca només a l'edició (`aria-current`). A partir de 16, el títol diu quantes n'hi ha del màxim de
  20 (`MAX_SEQUENCES`, B45).
- **La tira d'icones** porta el que es fa més sovint: Edició, Vista i, a baix, la configuració.
  Les seqüències i «Torna a l'edició d'abans» només hi són amb el menú obert.
  Cada icona té el nom al tooltip (a la dreta) i a l'`aria-label`.
- **El peu del menú i la barra de baix de l'edició fan la mateixa alçada** (`BOTTOM_BAR_HEIGHT`),
  perquè les dues línies de sobre quadrin.
- **Les entrades tenen la forma dels desplegables** (`menuListSx`, també al calaix d'abans):
  arrodonides i separades de la vora, com els `MenuItem` del tema. La seleccionada (on s'és) i la
  que té el ratolí a sobre porten la marca dels toggles: la vora verda i l'ombra; la seleccionada,
  també el tint.
- **El contingut comença on acaben el menú i la franja.** `AppShell` declara l'amplada del menú a
  `--app-sidebar-width` (`SIDEBAR_WIDTH_VARIABLE`) i el que ocupa la part de dalt a
  `--app-top-height` i `--app-top-fixed`; les capes fixes de punta a punta (la barra de baix de
  l'edició, el panell de baix i l'escenari de la vista al mòbil) hi comencen. Sense declarar, valen
  el de la vista vella. Els càlculs que surten de l'amplada de la finestra, com l'escala del full a
  la vista, li resten l'amplada del menú amb `useSidebarWidth()`.
- **A la vista, el menú es plega a la tira d'icones** (a l'escriptori), perquè el full i la columna
  d'ajustos tinguin l'espai; **en tornar a l'edició, es torna a obrir**. Només en canviar de pàgina:
  dins de cada una, el que l'usuari plega o desplega es respecta (`AppShell`).
- **La columna d'ajustos de la vista nova és el mirall del menú** (`ViewSettingsAside`, a partir de
  tauleta): fixa a la dreta, per sota de la franja, amb la vora verda cap al full i la seva
  pestanya (`SidebarTab` amb `side="end"`). A l'escriptori comença desplegada i aparta el contingut
  (declara la seva amplada a `--app-aside-width`, `ASIDE_WIDTH_VARIABLE`, que llegeixen `AppShell`,
  la barra de baix de la vista i el botó d'estat); a la tauleta va per sobre del full i comença
  plegada. Les accions de la vista (ajustar el full, Imprimir i el PDF; amb la mida de pàgina
  «Pantalla», «Presenta», la pantalla completa) són a la barra de baix (`ViewActionsBar`), germana
  de la de l'edició. La mida «Pantalla» és una opció més de «Mida de pàgina», a la columna (C30): la
  pantalla sencera ja no és un interruptor a part. Allà on el navegador no fa la pantalla completa
  (l'iPhone), ni la mida ni el botó no hi surten (P2, F5a). La barra fa la
  mateixa alçada i la línia a la mateixa altura. Al mòbil, com sempre, el panell de baix. La vista
  vella no canvia.
- **El botó d'estat de la vista nova només diu on és la feina** (i, amb sessió, la desa al núvol):
  Descarrega i Document nou són al menú lateral i no es repeteixen al botó.
- **Al mòbil, a baix de tot hi ha la barra de navegació** (`components/MobileNavBar/`), a l'edició i
  a la vista: **Edició** i **Vista** a l'esquerra (icona i text sempre, enllaços amb
  `aria-current`, el destí actual amb la marca dels toggles) i, a la dreta, **el botó d'estat**, que
  al mòbil viu aquí i no sura al racó (`DocumentStatusFab` amb `placement="bar"`; el que sura no es
  pinta mentre hi hagi la barra, `useMobileNavBarShown`). La pinta `AppShell`, que en mesura
  l'alçada i la declara a `--app-bottom-nav-height` (`BOTTOM_NAV_HEIGHT_VARIABLE`) i a
  `useBottomNavHeight()`. La cerca de l'edició (`EditBottomBar`) i el panell d'ajustos de la vista
  (`AppBottomSheet`, prop `bottomOffset`) s'hi posen a sobre; amb el teclat virtual obert, el teclat
  tapa la barra i el que hi ha a sobre puja amb el teclat. El botó d'estat va a la barra i no a
  `components/` perquè les dependències van en un sol sentit: li arriba de `LanguageLayout` per la
  prop `bottomNavEnd`. Ve de B49 (opció 2).
- **No s'imprimeix**: el menú fix, la franja, la columna de la vista, la barra de baix i les pestanyes porten `@media print { display: none }`,
  i la impressió només pinta el full (`usePrintSheet`).

## Senyal de sessió (la rodona de l'usuari)

Font única de veritat: `components/UserAvatar/UserAvatar.tsx`.

- **Una sola rodona a tota l'app**: les dues primeres lletres del correu, dibuixades pel mateix
  component al drawer i a la barra. És el senyal de «tens sessió iniciada» i, si al menú fos d'una
  manera i a la barra d'una altra, no es llegiria com la mateixa cosa.
- **El botó de configuracions de la NavBar el porta a sobre**: amb sessió, la roda dentada passa a
  ser un distintiu petit al racó inferior dret de la rodona; sense sessió, el botó és la roda
  dentada de sempre. Així la confirmació d'haver entrat es veu sense obrir cap menú, i no cal
  gastar-hi cap altre lloc de la barra, que en mòbil ja va justa.
- **La rodona s'inverteix segons la superfície** (prop `onPrimary`): sobre el paper de configuració
  és verda amb la tinta fosca (`primary.contrastText`, 7,2:1); sobre el verd de la NavBar és fosca
  amb les lletres verdes, perquè una rodona verda damunt de la barra verda no es veuria. El
  distintiu de la roda dentada va sobre `primary.main` —el verd de la barra mateixa— i per això
  sembla una osca que separa la icona de la rodona, no una pastilla enganxada a sobre.
- **El nom accessible diu el compte**: amb sessió, el tooltip i l'`aria-label` del botó són
  «Configuracions · sessió iniciada com a {email}». En un botó només-icona el tooltip **és** el nom,
  i qui no distingeix la rodona ha de poder saber igualment amb quin compte treballa —el dispositiu
  d'AAC sovint es comparteix.

