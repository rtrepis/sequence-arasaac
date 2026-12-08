# Configuracions (panells d'ajustos)

> **Quan llegir-lo:** abans de tocar qualsevol panell d'ajustos: `SettingsDialog`, `SettingsLayout/`, `SettingRow`, `PictEditForm` o la columna de la pàgina de vista.

Patró únic per a tots els tabs del `SettingsDialog` (Usuari, Estil del document, Vista, Vocabulari), a `features/user-settings/components/SettingsDialog/panels/`. Font única de veritat: `apps/web/src/components/SettingsLayout/`.

## Components compartits

- **`SettingsPanelLayout`** — layout canònic de **tres** zones: mostra a l'esquerra, ajustos al mig i ajuda a la dreta. Props: `preview?`, `previewAside?`, `hint?`, `controlsGap`. **No té prop d'amplada**: les amplades les posa el propi layout, perquè la columna del mig ha de caure igual a tots els tabs. **`previewAside` és el que acompanya la mostra sense ser mostra** (llistes llargues, com el vocabulari desat): viu a la columna esquerra però en **mòbil** queda en flux normal, sense enganxar-se ni compartir el límit d'alçada de la mostra. Una llista dins de `preview` obligaria a acotar-la i generaria un scroll intern minúscul dins d'un bloc enganxat: dos scrolls competint en una pantalla de mòbil.
- **`SettingsPreviewFrame`** — marc visual únic de qualsevol previsualització: vora `divider`, `borderRadius: 1`, `boxShadow: 1`, `overflow: hidden`. Prop `background`: `"default"` (superfície de full, blanca en tots dos temes; per defecte) o `"paper"` (mostra d'un sol Card, segons el patró de zones). Les dimensions les aporta el fill via `sx`.
- **`SettingsActions`** — **única manera** de posar els botons d'acció d'un panell:
  van **al final de tot i a la dreta**, perquè afecten tot el que hi ha a sobre.
  Mateix criteri que el peu d'un diàleg (`AppDialogActions`): la secundària en text i
  `color="inherit"` a l'esquerra de la principal, que és `contained`; el que no és ni
  acceptar ni cancel·lar va sol a l'esquerra (`startAction`). L'explicació del que fan
  va a `helper`, **sota** la fila, no al costat d'un botó: si no, la fila deixa de
  tenir el mateix ordre que la d'un diàleg. Tots els botons són `StyledButton`.
  Amb `floatingClearance`, la fila reserva a la dreta l'amplada del botó flotant:
  cal allà on el panell viu dins de la finestra amb el botó a sobre —la columna
  de la pàgina de vista, que acaba al mateix racó—, no dins d'un diàleg que el tapa.
- **`SettingsPanelHint`** — guia d'un tab: `Alert severity="info" variant="outlined"` amb el text que diu **què s'ajusta aquí i sobre què tindrà efecte**. Un sol fill: el missatge traduït. Va **a la prop `hint` de `SettingsPanelLayout`**, mai com a fill de la columna de controls: on es dibuixa depèn de l'amplada i això només ho pot decidir el layout.
- **`SectionTitle`** — **contenidor** de secció: props `title` (capçalera en majúscules `text.secondary` + `Divider`), `children` (els ajustos de la secció) i `onApplyAll?`. Els `children` es renderitzen **indentats** (`pl: SETTINGS_INDENT`) sota el títol, com un esquema: `<SectionTitle title={...}>{ajustos}</SectionTitle>`, no com a germans després del títol. És el nivell superior de la jerarquia de separació.
- **`SettingRow`** — **única implementació** de la fila d'un ajust individual: `title` a l'esquerra (amb `cardTitle`) i `children` (el control) a la dreta. Props: `title`, `labelId?` (per a `aria-labelledby`) i `control?`, que tria com es dimensiona el control:
  - `"sized"` (per defecte) — slider, select, textfield: amplada acotada amb `settingControlWidth`; apila en mòbil.
  - `"wide"` — grups de toggles: amplada segons contingut (`flexShrink: 0`, mai comprimit contra el títol); apila en mòbil.
  - `"compact"` — `Switch`, `InputColor`: **sempre en línia**, també en mòbil — apilar-los només malgastaria alçada, mai els falta amplada.
  - `"block"` — una **graella d'opcions** (les miniatures del selector de plantilles, `TemplatePicker`): **sempre apilada**, títol a dalt i control a tota l'amplada. Al costat del títol no hi cabria més d'una opció per fila. No és per a un control sol: un select o un slider continuen sent `"sized"`.
  - `"fill"` — un valor amb el seu botó, sempre en línia: el control ocupa l'espai que deixa el títol i s'hi encongeix, perquè un text llarg es retalli amb «…». El fa servir la fila «Estil» del nivell «Bloc» de la vista (el nom de l'estil i la paleta, `StyleButton`).
  - `"wrap"` — un grup de botons que va **en línia si hi cap** al costat del títol i, si no, **en dues files** (la disposició de la pàgina, `DispositionToggle`, que agrupa els quatre botons en dues parelles que no es parteixen). Es pot encongir fins a dos botons d'amplada. El títol s'alinea **a dalt**, centrat amb la primera fila de botons. Al panell de configuració hi cap en línia; a la columna de la vista (350 px) va en dues files; en mòbil, apilat com els altres.

  Amb `helper?` (i `helperId?`, per a l'`aria-describedby` del control), la fila porta una línia
  d'explicació **visible, sota la fila**, en `caption` i `text.secondary`. És el lloc del que
  l'usuari **ha de** llegir per entendre l'ajust —per exemple, per què un control no respon—: un
  tooltip només surt amb el ratolí a sobre, i en tauleta no hi ha hover (vegeu C27 a
  `docs/BACKLOG-ux.md`). El tooltip queda per al context que és un afegit, no una condició.

  **Mai reescriure aquest patró a mà** amb `Box sx={settingRowInline}` + `FormLabel`.
- **`settingsAccordion`** — sx **única** de qualsevol acordió dins d'una configuració: **pla**, sense elevació, sense fons propi i sense la línia superior de MUI (`&:before`) — el `Divider` del `SectionTitle` ja és l'únic divisor visible. Va sempre amb `disableGutters`, `elevation={0}` i un `AccordionSummary` amb `expandIcon={<MdExpandMore />}` i `px: 0`, que l'alinea amb la resta de files. **El que distingeix un acordió d'un títol és només la fletxa que gira**, mai una caixa: una llista plegable no és una zona diferent del panell. El porta la llista d'imatges del compte (`AccountImagesList`). Els nivells de la columna de la vista (`SettingsLevel`, a sota) són l'excepció: hi ha caixa.
- **`SettingsLevel`** (`components/ViewSequencesSettings/SettingsLevel.tsx`) — **un nivell** de la
  columna de la vista: Document, Pàgina, i Seqüència o Bloc, del més ample al més concret. És una
  **targeta** (vora `divider`, `borderRadius: 2`, fons `background.default`) amb una capçalera de
  quatre peces: la **icona** (30 px, `LEVEL_ICON_PX`, sobre `background.paper`), el **tipus** de
  nivell (`overline`), el **nom** (el títol del document, «Pàgina 2 de 3», el nom del bloc) i la
  línia que diu **a què s'aplica** («A totes les pàgines», «Només a aquesta pàgina»). Amb
  `children`, és un acordió que es plega (`expanded`, `onExpandedChange`), i plegat la línia
  d'abast es canvia pel resum (`summary`) si n'hi ha; sense, és només la capçalera (el bloc quan no
  n'hi ha cap de seleccionat). A dins, les seccions de sempre (`SectionTitle`) i les files
  (`SettingRow`), separades per `SETTINGS_ROW_GAP`. **És l'única excepció declarada a «una zona no
  es marca amb una caixa»**: els tres nivells s'han de llegir com tres coses diferents, perquè el
  que s'hi canvia afecta coses diferents (tot el document, una pàgina, un bloc). En qualsevol altra
  configuració, una zona continua sent un `SectionTitle` sense caixa. El títol de l'acordió és un
  `h2`.
- **`SettingsLevels`** (al mateix fitxer) — **apila** els nivells (`gap: 1.5`) i els lliga amb la
  **línia de la cascada**: una línia vertical de 2 px en `divider`, a l'esquerra, que passa pel mig
  de les icones. Diu, sense paraules, que el de sota hereta del de dalt. La posició de la línia surt
  del marge de la targeta (`LEVEL_PADDING`, més petit al mòbil), la vora i mitja icona: si es canvia
  qualsevol de les tres, la línia s'ha de tornar a calcular. Els nivells sempre van dins de
  `SettingsLevels`, mai sols.
- **`LevelCrumbs`** (`components/ViewSequencesSettings/LevelCrumbs.tsx`) — les **molles** de dalt de
  la columna: «Document › Pàgina 2 › Rutina». Cada molla porta al seu nivell (l'obre, el porta a la
  vista i hi deixa el focus); l'última és on s'és, en negreta i amb `aria-current="location"`. A
  l'escriptori queden **enganxades** a dalt de la columna (`sticky`, fons `background.paper` opac
  perquè la columna hi passa per sota); al mòbil van a la capçalera del panell de baix
  (`AppBottomSheet`), que no es desplaça. Es parteixen en diverses línies abans que tallar un nom. Són
  necessàries perquè, amb un bloc seleccionat, Document i Pàgina es pleguen i la columna és llarga:
  sense molles, tornar al nivell de dalt era desplaçar-se a cegues.
- **On viu la columna** — a la vista vella, al costat del full, amb la fila de botons de la vista a
  dalt. A la vista nova (a partir de tauleta), a la columna fixa de la dreta (`ViewSettingsAside`),
  sense fila de botons: les accions són a la barra de baix (`ViewActionsBar`). El contingut, els
  nivells i les molles són els mateixos a totes dues. Vegeu «Menú lateral» a `navegacio.md`.
- **L'etiqueta de la disposició** — un `Chip` `size="small"` `variant="outlined"` amb el text de
  `arrangementTag` («Simple», «Columnes · 3», «Files · 2», «Lliure» o el nom de la plantilla). Diu
  **com es reparteix la pàgina** sense haver d'obrir-ne la configuració. Surt a la capçalera de cada
  pàgina de la vista (`PageHeader`, amb un tooltip, `arrangementHint`, que diu què farà afegir-hi un
  bloc, i `tabIndex={0}` perquè el tooltip s'hi arribi amb el teclat) i a la mostra del panell
  «Pàgina i distribució» (`ViewSettingsPreview`, a dalt a la dreta), **amb el mateix text** a tots
  dos llocs: l'usuari ha de reconèixer a la mostra el que després veurà al full. És informació, no un
  control: no es clica. No té color (`outlined`): el verd és per a l'acció i el número de la pàgina
  activa ja porta el punt verd.
- **`IconToggleButton`** — **única manera** de declarar un botó només-icona dins d'un
  `StyledToggleButtonGroup`. Pren **un sol** `message` (un `MessageDescriptor`) i en deriva el
  `Tooltip` i l'`aria-label`. Mai escriure `<Tooltip title={intl.formatMessage(x)}><ToggleButton
  aria-label="left">`: amb dues fonts, el text traduït i el nom accessible se separen i el segon
  acaba en anglès (era la troballa C5 del backlog). Funciona sense reenviar cap prop perquè el
  `ToggleButtonGroup` de MUI v6 passa la selecció per **context**, no clonant els fills (per
  això també funciona amb els botons agrupats dins d'una `Box`, com a `DispositionToggle`). La
  **icona fa 26 px** dins del botó de 55: amb la mida per defecte de MUI en feia 14 i costava de
  distingir. El botó no canvia de mida.

## Regles

- **Preview sempre a l'esquerra**, mai a la dreta; **l'ajuda sempre a la dreta**, mai a l'esquerra.
- **Tres columnes, dues o una, segons l'amplada** — i **sempre en el mateix ordre de lectura**: mostra, ajuda, ajustos.
  - **Escriptori** (a partir de `SETTINGS_THREE_COLUMN_BREAKPOINT`, `lg`): mostra · ajustos · ajuda.
  - **Tauleta** (`md`–`lg`): la mostra es queda a l'esquerra i la dreta apila l'ajuda **damunt** dels ajustos.
  - **Mòbil** (per sota de `md`): una sola columna a tota l'amplada, mostra → ajuda → ajustos.
- **La columna d'ajustos cau al mateix lloc a tots els tabs.** Les laterals **es reserven sempre**, també al tab Usuari, que no té mostra, i al Vocabulari sense sessió. Si els tabs sense mostra centressin els seus ajustos, canviar de pestanya els mouria de lloc i costaria de veure què ha canviat de debò. Per això les pistes de la graella són fixes (`SETTINGS_ASIDE_WIDTH` 280 · `SETTINGS_CONTROLS_WIDTH` 560 · 280) i no depenen del contingut, i **el layout no té prop d'amplada**.
- **Amplades derivades, no escrites**: `SETTINGS_MAX_WIDTH` (dues columnes) i `SETTINGS_WIDE_MAX_WIDTH` (tres) **es calculen** a partir de les tres pistes i de `SETTINGS_ZONE_GAP`. No hardcodejar amplades noves ni tocar-ne una sense l'altra. El `Container` del diàleg va a `maxWidth="xl"` perquè el `lg` per defecte (1200) escanyava el panell de tres columnes.
- **El que s'enganxa no es perd amb l'scroll**: la mostra queda visible mentre es toquen els controls a totes les amplades, i l'ajuda també en escriptori, on té columna pròpia. La clau és que la caixa enganxada porti **`alignSelf: "start"`**: una cel·la de graella estirada fa exactament l'alçada del contingut i l'enganxada no té on moure's, que és el que passava abans amb l'`alignItems: flex-start` del `Stack`.
- **En mòbil el panell és flex, no graella** — el que s'enganxa dins d'una graella només es pot moure dins de la seva cel·la, i la mostra ha de poder acompanyar **tot** l'scroll del panell, no només la seva fila. En flex, el bloc de referència és el contenidor sencer. Per això la columna esquerra hi passa a `display: contents` i els seus fills pengen del panell.
- **Tot tab comença amb la seva guia**: `SettingsPanelHint` es passa per la prop `hint` de `SettingsPanelLayout`, a tots els tabs sense excepció. Format únic (mai un `Typography` solt ni un `Alert` escrit a mà) perquè l'usuari trobi sempre l'explicació al mateix lloc i amb el mateix aspecte. El text respon a què configura el tab i sobre què tindrà efecte; si el panell té estats (crear/editar), el text **canvia amb l'estat** — és la manera de dir on ets sense afegir cap encapçalament (cas del tab Vocabulari).
- **El verd no és mai color de text**: un `Button` de text o `outlined` sense `color`
  pinta l'etiqueta amb `primary.main`, i sobre el paper de configuració es queda a
  **2,1:1** (F11 de l'estàndard de capes flotants). Tot botó que no sigui `contained`
  porta `color="inherit"`; el verd només al botó ple, on va amb `primary.contrastText`.
- **El contingut no s'enganxa a la barra**: el panell arrenca a `SETTINGS_CONTENT_TOP_GAP`
  de la barra superior del diàleg, i per sota de `md` —on l'`AppBar` és `fixed` i no
  ocupa lloc— el buit que la compensa fa exactament `APP_FULLSCREEN_APPBAR_HEIGHT`, que el posa `AppFullScreenDialog`.
  Amb els 40 px que hi havia, el primer element començava a sis píxels de la barra.
- **Toggles = marca de la casa**: qualsevol selector d'opcions discretes usa `StyledToggleButtonGroup` (arrodonit 55×55, `primary` en seleccionat). Mai `ToggleButtonGroup` pla de MUI dins del modal de settings.
- **Tot control ha de tenir nom accessible, i ha de sortir del títol de la seva fila**: `SettingRow` posa l'`id` que se li passa a `labelId` al `FormLabel`; el control l'ha de recollir. Un `Select` ho fa amb la seva prop **`labelId`** —**mai** amb `inputProps={{ "aria-labelledby": … }}`, que deixa el nom a l'`<input>` natiu amagat i no al `div[role="combobox"]`, l'element que llegeix i clica tothom—; un `Slider`, amb `aria-labelledby`; un `TextField`, amb `inputProps` (allà l'`<input>` sí que és el control). Sense això el control arriba com un «combobox» que llegeix el valor però no diu de què és.
- **Un `Tooltip` sobre un botó *amb text* porta `describeChild`**: amb un títol de text, MUI el posa com a `aria-label` del fill i **tapa l'etiqueta visible**. El nom accessible passaria a ser el tooltip, que no conté el text del botó (WCAG 2.5.3 «Label in Name», i qui fa servir control per veu no pot dir el que llegeix). Amb `describeChild` el tooltip és `aria-describedby` i el botó conserva el seu text. **No** aplica als botons només-icona (`IconToggleButton`, els d'afegir/treure seqüència): allà el tooltip **és** el nom.
- **Restaurar per defecte es diu sempre «Restaura [àmbit]»**: mateix verb a tot arreu, l'àmbit distingeix (`el pictograma` / `els pictogrames` / `la pàgina i la distribució` —abans «la vista»— / `les seqüències`) i el **tooltip diu a quins valors torna** — els de fàbrica o els que l'usuari té desats. És l'única diferència real entre els quatre botons i no pot viure en quatre verbs diferents.
- **Les preferències d'usuari només es desen quan l'usuari ho demana.** Cap ajust d'una pàgina de
  treball dispara `saveUserUiThunk` per si sol: el thunk envia **tota** la configuració (idioma,
  tema, vista, pictogrames i el vocabulari sencer amb les imatges) al compte o al `localStorage`, i
  ningú ha demanat res d'això movent un control. A la pàgina de vista, els canvis només es
  reflecteixen a `ui.viewSettings` —mirall de sessió, perquè anar a Edició i tornar conservi el
  format— i el desat de veritat el fa el botó «Desa com a preferències», via `useSaveUiSettings`
  (reintent, snackbar i `SettingsSaveErrorDialog`). Fins a la branca `claude/user-preferences-resize`
  ho feia un `onBlur` al `<form>` de tota la columna: com que `onBlur` és `focusout` i **puja**,
  qualsevol control que perdia el focus —els botons d'imprimir inclosos— enviava la configuració
  sencera, en silenci i despertant Render.
- **Un botó que restaura llegeix d'una instantània, mai del selector viu**: si l'estat que restaura
  també és el que s'hi escriu mentre es treballa, el botó torna als valors que l'usuari acaba de
  tocar i sembla que no faci res. `ViewSquenceSettings` en guarda una `useRef` en muntar i només
  l'avança quan es desen les preferències.
- **Criteri únic de fila**: tot ajust individual (slider, select, textfield, grup de toggles) porta el **títol a l'esquerra i el control a la dreta** (a partir de `sm`; vegeu *Comportament en mòbil*), sempre via `SettingRow`. `settingRowInline` és l'sx intern que hi ha a sota; `settingRow` (només padding vertical, sense flex) n'és la base. Cap dels dos s'aplica directament a una fila.
- **La fila no es parteix mai; el que es parteix és el títol**: `settingRowInline` va
  amb `flexWrap: nowrap`. Amb `wrap`, el navegador reparteix els elements per línies
  mirant l'amplada que **voldrien** tenir, abans de deixar-los encongir: a la columna
  de la pàgina de vista, que dona 289 px útils per fila, «Espai de pictogrames» (194)
  amb el seu control (150) no hi cabia i el control queia sota el títol, mentre que
  «Mida» (43) es quedava al costat. La columna sortia irregular, i canviava sola en
  canviar d'idioma o quan un control creixia. Sense `wrap`, l'encongiment sí que
  s'aplica: el títol es reparteix en dues línies i el control es queda sempre al
  mateix lloc.
- **Un ajust = una fila**: mai amuntegar diversos controls en una sola fila. Un bloc amb 3 controls (una vora, una tipografia) és una **secció pròpia** amb 3 files, no una fila composta. Els components que representen un bloc així (`SettingCardBorder`, `SettingCardFontGroup`) **es titulen ells mateixos** renderitzant el seu propi `SectionTitle` — així els contextos que no els embolcallen (com `PictEditForm`) obtenen la mateixa presentació sense canvis.
- **Color/pes del títol de fila**: el títol d'un ajust individual sempre usa `cardTitle` (`SettingsCards.styled.ts` — fosc `text.primary`, `fontWeight: bold`). Ho aplica `SettingRow`. Mai el gris per defecte de `FormLabel` (`text.secondary`), que quedaria igual que el títol de secció. El títol de secció (`SectionTitle`) sempre és gris (`text.secondary`) i en majúscules — és l'únic nivell gris de la jerarquia.
- **Amplada del control (dreta)**: el control (select/slider/textfield) porta `settingControlWidth` (`settingsLayout.styled.ts`) — `max-width: 33%` del contenidor amb `min-width: SETTINGS_CONTROL_MIN_WIDTH` (150px) de seguretat perquè un `Slider` no quedi inusable. Ho aplica `SettingRow` amb `control="sized"`; els grups `StyledToggleButtonGroup` (`"wide"`), els `Switch` i l'`InputColor` (`"compact"`) en queden exempts — ja són compactes per si mateixos.
- **`ApplyAll` és de secció, no de fila**: «aplica a tots els pictogrames» va un sol cop al final de la secció, via `onApplyAll` de `SectionTitle`. Els `SettingCard*` **no** porten cap prop `onApplyAll` (excepte `SettingCardBorder`, que només la reenvia al seu `SectionTitle` intern).
- **Separació = només sota el títol de secció** (`settingsLayout.styled.ts`):
  1. `SectionTitle` agrupa un conjunt d'ajustos relacionats, amb un `Divider` **just sota el títol** (únic divisor visible).
  2. `SettingRow` dona ritme a cada fila; la separació entre files ve del `gap`, **sense divisors entre ajustos** (evita carregar visualment).
- **Espaiat unificat**: `SETTINGS_ROW_GAP` entre files, `SETTINGS_ZONE_GAP` entre les dues zones. No hardcodejar gaps nous.

## Comportament en mòbil

L'estàndard és **un de sol** per a totes les amplades: no hi ha components mòbils duplicats, només un breakpoint declarat. Tot es codifica a `settingsLayout.styled.ts`.

- **Breakpoint únic: `sm` (600px)** — `SETTINGS_MOBILE_BREAKPOINT`. És el de la **fila**, no el del panell: el panell canvia de nombre de columnes a `md` i a `lg`, i el que fa la fila a 600px no depèn de cap dels dos. Es tria `sm` i no `md` perquè `SettingsPanelLayout` ja apila les zones per sota de `md`: entre 600 i 900px la columna d'ajustos hi és sola i arriba a `SETTINGS_CONTROLS_WIDTH` (560px), prou perquè fins i tot el grup de cabell (7 toggles ≈ 399px) càpiga al costat del títol.
- **Fila apilada per sota de `sm`** — `settingRowInline` porta `flexDirection: { xs: "column", sm: "row" }`. El títol va a dalt i el control a sota. Això és l'excepció declarada a la regla de «títol-esquerra/control-dreta»: en pantalla estreta un grup de toggles llarg no hi cap mai, i val més un apilat predictible que un wrap accidental. **Excepció de l'excepció**: `control="compact"` (switch, mostra de color) no apila mai — sempre hi caben i apilar-los només afegiria scroll.
- **Control a amplada completa per sota de `sm`** — `settingControlWidth` porta `width: { xs: "100%" }` i `minWidth: { xs: 0 }`. El mínim de seguretat de 150px només té sentit quan el control comparteix línia amb el títol.
- **El slider, amb marge a l'esquerra per sota de `sm`** — apilat sota el títol, començava arran de
  la vora esquerra, alineat amb el títol. El tema (`MuiSlider` a `themeMui.ts`) li posa
  `marginLeft: 2` en mòbil, per a tots els sliders de l'app.
- **En tàctil, un slider només es mou arrossegant-ne el botó** — en desplaçar el panell el dit queia
  a la barra i canviava un ajust sense voler. El tema, amb `(pointer: coarse)`, fa que la barra
  deixi passar el gest (`pointer-events: none`, `touch-action: pan-y`) i que només el botó el
  capturi. Tocar la barra ja no hi salta; el teclat i el ratolí no canvien.
- **Indentació reduïda** — `SETTINGS_INDENT` és `{ xs: 1, sm: 3 }`. Recupera 16px d'amplada útil per fila sense perdre la lectura d'esquema en escriptori.
- **Els toggles no es redueixen** — els 55×55 de `StyledToggleButtonGroup` són ≥44px, el mínim WCAG de diana tàctil. En mòbil el grup ocupa tota l'amplada i els botons flueixen en dues files (`flexWrap` ja present al styled).
- **Preview acotat i sota l'AppBar** — a `SettingsPanelLayout`, el preview sticky porta `top: SETTINGS_APPBAR_OFFSET` (l'AppBar del diàleg és `position: fixed` per sota de `md`) i `maxHeight: SETTINGS_PREVIEW_MOBILE_MAX_HEIGHT` (35vh) amb `overflow: auto`, perquè la mostra no deixi els controls fora de vista. L'acotació val **sempre per a la mostra**; el que no s'acota mai és la llista de `previewAside`, que queda en flux i es llegeix amb l'scroll de la pàgina.
- **L'offset és exactament l'alçada de la barra, i l'aire va per dins** — amb un `top` més gran que la barra, el contingut que passa per darrere de la mostra enganxada s'entreveu per la franja que queda entre les dues. La separació es fa amb el `padding` de dins de la caixa enganxada, que sí que va pintada.
- **En mòbil la zona de la mostra és `display: contents`** — un `sticky` només s'enganxa mentre el seu **pare** és a la vista, i el pare era la columna esquerra, tan alta com el seu contingut: la mostra se n'anava amunt tot just començar a baixar, justament quan es toquen els ajustos que ha d'ensenyar. Sense caixa, els fills passen a penjar del panell sencer i la mostra es queda visible mentre s'omple el formulari. Per això tant la mostra com la llista porten `width: 100%` en mòbil: sense caixa que les estiri, s'encongirien al contingut.
- **La llista de `previewAside` puja amb l'scroll, la mostra no** — en mòbil l'enganxada la fa **només** la mostra; el vocabulari desat es llegeix amb l'scroll de la pàgina, que és el que s'espera d'una llista.
- **La zona sticky sempre és opaca** — `bgcolor: "background.paper"`, el gris de la zona de configuració. Un bloc enganxat transparent deixa veure els controls passant-hi per sota i el text sembla flotar sobre la mostra. El fons coincideix amb el del panell, així que no s'hi veu cap costura.
- **La mostra ocupa tota l'amplada en mòbil i se centra a dins** — el contenidor de la mostra va a `width: 100%` amb el contingut centrat per `flex`, no a l'amplada del contingut. L'`alignItems="flex-start"` de la zona (necessari en escriptori) faria encongir la zona al contingut i deixaria el pictograma arrambat a l'esquerra de la pantalla; i un fons opac més estret que la pantalla no taparia el que passa per sota.
- **La fila és universal, el layout és per context** — `SettingRow` i les regles d'aquesta secció s'apliquen a *qualsevol* configuració de l'app (modal de settings, `PictEditForm`, panell de vista). `SettingsPanelLayout` és **exclusiu del modal de settings**; els contextos amb un layout responsive propi — com la graella `xs: "1fr"` / `md: "0.5fr 1.5fr"` de `PictEditForm` — el conserven.

## Estat de migració

- ✅ **Pàgina i distribució** (`ViewSettingsPanel`; abans «Vista», pas 7) — la pàgina (paper, orientació i **disposició**: Simple · Columnes · Files · Lliure, amb `DispositionToggle`, la mateixa peça que la columna de la vista, en línia, i en **dues files de dos** —Simple i Lliure a dalt, Files i Columnes a sota— on no hi cap (la columna de la vista; `control="wrap"`); la direcció i l'espai entre seqüències només hi surten en simple) i la distribució dels pictogrames amb què comencen els documents nous, com les altres pestanyes de preferències. Per defecte (pas 7c): simple, mida 0,90, espai entre pictogrames 1,5, espai entre seqüències 7 i tot centrat. **La mostra** són tres seqüències de colors (4, 5 i 6 pictogrames, numerats) amb l'etiqueta de la disposició a dalt a la dreta, la mateixa de la capçalera de la pàgina; en blocs, els fa el mateix model que les pàgines de debò, amb el requadre de cada bloc. Sota la mostra (`previewAside`), una casella per seqüència la mostra o l'amaga; és de la mostra i no es desa; totes les files via `SettingRow`; els botons, via `SettingsActions`.
- ✅ **Usuari** (`UserSettingsPanel`) — `SettingsPanelLayout` **sense mostra** (la columna esquerra
  queda reservada i buida, perquè els ajustos caiguin on cauen als altres tabs) + `SectionTitle` +
  `SettingRow`: idiomes, tema, **Imatges**
  (qualitat de pujada, també sense compte: mana sobre el pes de l'esborrany i sobre el que
  s'imprimeix) i **L'espai del teu compte** (comptadors + llistat d'imatges), aquesta última
  només amb sessió. La llista d'imatges va dins d'un acordió **plegat per defecte**
  (`settingsAccordion`): els comptadors són el que es llegeix primer i la llista pot ser llarga.
  **La càrrega no es difereix**: es continua demanant en obrir el tab, de manera que desplegar és
  immediat i ningú no espera el servidor de Render havent-hi clicat.
- ✅ **Pictogrames** (`DefaultForm`) — `SettingsPanelLayout` + `SettingsPreviewFrame background="paper"` + **7 seccions**: Pictograma, Text i numeració, Lletra del text, Lletra dels números (si `numbered`), Vora exterior, Vora interior, Aparença (si `color`). Les 4 últimes es titulen soles des del propi card.
- ✅ **Vocabulari** (`VocabularySettingsPanel`) — columna esquerra = mostra (`preview`: `SettingsPreviewFrame` amb el pictograma centrat) + **llista de paraules desades** (`previewAside`: `WordProfileList`, amb la miniatura del pictograma de cada paraula); columna central = formulari clàssic (secció Paraula, secció Pictograma) amb els botons **al final i a la dreta**. Sense sessió el panell és el mateix layout amb el formulari d'entrada al mig: la pestanya no ha de saltar de lloc segons si hi ha sessió. Triar una paraula de la llista carrega el formulari en mode edició: la guia canvia, la fila queda seleccionada amb el distintiu «Editant» i els botons passen a «Cancel·lar / Actualitzar». Desar, actualitzar i esborrar confirmen amb `showSnackbar`. Reanomenar mentre s'edita mou la paraula (esborra l'antiga) i bloqueja el desat si el nom nou ja existeix.
- ✅ **Família `SettingCard`** — tots migrats a `SettingRow`. `card`, `cardAction` i `cardContent` **eliminats** de `SettingsCards.styled.ts`; només hi queden `cardTitle` (consumit per `SettingRow`) i `cardColor`.
- ✅ **`PictEditForm`** i **`VocabularySettingsPanel`** — hereten la fila nova pels components compartits, sense tocar el seu layout propi (regla «la fila és universal, el layout és per context»).
- ✅ **`GlobalViewControls`** — totes les files (mida pàgina, orientació, separació seqüències, direcció) via `SettingRow`. Component **compartit** amb la pàgina de visualització (`ViewSquenceSettings`); verificat visualment als dos llocs. **Només files**: no renderitza ni seccions ni botons d'acció — qui el consumeix decideix el `SectionTitle` que l'embolcalla i on van els botons.
- ✅ **`SequenceViewRows`** (mida, espai i alineacions H/V dels pictogrames, a la pàgina de vista) — quatre `SettingRow`, amb `StyledToggleButtonGroup` per a les alineacions; `rows` tria quines. Només files: el fa servir el nivell «Bloc» (un bloc o una seqüència). Substitueix `SequenceControlsPanel`, l'acordió per seqüència amb l'interruptor «Aplica a totes», que ha desaparegut amb R5.
- ✅ **`PrintFooterSection`** — l'autor de la seqüència té **secció pròpia** («Peu d'impressió») i va **sempre l'últim**, tant a la columna de la pàgina de vista com al tab Vista del modal. El motiu: és l'únic ajust que no canvia res a pantalla — només surt al peu del full imprès i del PDF (`CopyRight`, `@media print`). Per això el títol de secció diu on apareix, en comptes d'un genèric «Autoria».
- ✅ **Columna de configuració de la pàgina de vista** (`ViewSquenceSettings`) — **tres nivells** (R5, R8 de `docs/plans/fets/PLA-mode-lliure.md`), del més ample al més concret, com a l'esbós (`docs/esbossos/esbos-columna-vista.html`). Cadascun és una **targeta** (`SettingsLevel`: vora `divider`, fons `background.default`) amb una icona, el tipus de nivell, el nom i la línia «S'aplica a…» o, plegat, un resum; `SettingsLevels` les apila i les lliga amb la **línia de la cascada**, que passa per les icones. És l'**excepció declarada** a «una zona no es marca amb una caixa»: els tres nivells s'han de llegir com tres coses diferents. **Document** (el títol del document; *Format de pàgina* —només el paper—, *Sense col·locar* i *Peu d'impressió*, amb «A quines pàgines» va la llicència quan n'hi ha més d'una), **Pàgina N de M** (la fila **«Disposició»**, una sola tria: *Simple* (abans «Contínua»), *Columnes*, *Files* o *Lliure*; en simple, la direcció i l'espai entre seqüències; en columnes o files, quantes; en blocs, a sota sempre les plantilles; la secció *Distribució dels pictogrames*; i el menú de la pàgina, o «Afegeix una pàgina» si el document encara no en té de pròpies) i el tercer nivell, que es diu **Seqüència** a les pàgines simples i **Bloc** a les pàgines en blocs (la distribució: mida, espai i alineacions; i, en blocs, les columnes de dins del bloc, automàtiques per defecte segons el repartiment de la pàgina). Amb «La mateixa a totes les seqüències / a tots els blocs», seleccionar-ne una obre el nivell «Pàgina», on es canvia, i activar-ho posa a totes la configuració de la més petita amb un avís que ho diu. **La mida, l'espai i l'alineació dels pictogrames no són mai del document**: cada pàgina tria, amb l'interruptor **«La mateixa a tots els blocs»** (l'antic «Aplica a totes», ara per pàgina), si són de la pàgina —i s'escriuen a tots els seus blocs— o de cada bloc. Activat, el nivell «Bloc» ho diu i no els té; amb un sol bloc a la pàgina, l'interruptor no hi és. És un mode d'edició, no es desa (C13 al pla). Les accions del bloc (a totes les pàgines, copiar, treure) són al seu menú, al full, i no a la columna. Sense bloc seleccionat, el nivell «Bloc» és només la capçalera («Cap bloc seleccionat» i com s'hi arriba). Amb un bloc, Document i Pàgina es pleguen (P1), i el que l'usuari plega o desplega a mà es respecta fins que canvia la selecció. A dalt, les molles (`LevelCrumbs`), fixes, porten a cada nivell. A partir de `md` la columna és `sticky` i, si no hi cap, es desplaça per dins. Per sota de `md`, la columna va al **panell de baix** (`AppBottomSheet`, vegeu `capes-flotants.md`; C29 i `docs/plans/fets/PLA-vista-mobil.md`), amb les molles a la seva capçalera, i la pàgina no es desplaça. **`SettingsLevel`, `SettingsLevels`, les molles (`LevelCrumbs`) i l'etiqueta de la disposició** són peces de l'estàndard des del 2026-11-22 (D24 del pla dels estils): vegeu «Components compartits». **La columna no té peu d'accions** (R10, 2026-11-12): abans hi havia «Aplica el meu estil per defecte» i «Desa com a preferències», i el segon portava el document cap a les preferències. Els estils van en una sola direcció, de la configuració cap al document: «Aplica el meu estil» és al menú «⋯» de la pàgina i del bloc, al full, i el que reben els documents nous es tria a la configuració. Els pictogrames del nivell «Bloc» són **el retoc d'aquell bloc** o, a la pàgina simple, **la vista d'aquella seqüència** (`docs/fonaments/03-model-contingut-estil.md`). Amplada de la columna: `VIEW_SETTINGS_COLUMN_WIDTH` (350px, a `ViewSequenceSettings.styled.ts`) — a 300px fins i tot els grups de toggles es partien; a 350 les files curtes i els toggles van en línia i només els títols llargs («Espai de pictogrames») es parteixen, perquè el mínim de 150px del control mana per damunt del `max-width: 33%`.
- ✅ **L'espai del full a la pàgina de vista** (`docs/plans/fets/PLA-mode-lliure.md`, §6) — a partir de `isMediumScreen` (900px), la barra de dalt porta dos botons més, només-icona i amb el nom igual que el tooltip: **«Amaga els ajustos de la vista» / «Mostra els ajustos de la vista»** (`aria-expanded` i `aria-controls` cap a la columna) i **«Ajusta a l'amplada» / «Mostra el full sencer»**. Amagada, la columna **no** surt de la pàgina: continua muntada amb `display: none`, perquè el botó hi apunti i els acordions es quedin com eren, i el full va al mig. **No és una capa flotant**: la columna empeny el full, no hi sura per sobre, perquè mentre es toca un ajust se n'ha de veure l'efecte sencer. Ajustar a l'amplada encabeix el full a l'amplada que queda i deixa baixar per veure'n la resta; l'escala continua sense passar mai d'1. Per sota de 900px no hi ha cap dels dos botons: la columna ja va sota el full i el full ja fa tota l'amplada. Tots dos són estat de la pàgina i **no es desen**. Per què tots dos i no només el primer: en un escriptori, el que limita el full gairebé sempre és l'alçada (un A4 vertical a 1366×768 surt a 431px d'ample), i només ajustar a l'amplada el deixa créixer (a 756px, mida real); amagar la columna és el que compta en pantalles estretes, com una tauleta apaïsada de 1024px (escala 0,56 → 0,82).
- ✅ **Disposició del document a la pàgina de vista** (ADR-005, `features/free-layout/`) — **cada pàgina tria** al nivell «Pàgina» la seva **Disposició**, en una sola fila: **Simple**, **Columnes**, **Files** o **Lliure** (`PageLevel`, i la mateixa tria al menú «⋯» de la pàgina; totes dues fan servir `useSheetDisposition`). Des del pas 7 no hi ha cap fila «Repartiment» a part ni cap opció «En blocs»; el document ja no té cap selector de disposició. Al nivell «Document», `FreeLayoutSettings` és la secció **«Sense col·locar»**: una línia diu que no s'imprimeixen i cada seqüència té el botó **«A la pàgina N»**, que la posa a la pàgina que segueix la columna (es pot desfer); sense cap seqüència fora, no hi és. La mida de pàgina «Pantalla» (la pantalla sencera, `FULLSCREEN`, una opció més del desplegable «Mida de pàgina» des de C30) també admet pàgines pròpies: és un paper virtual amb la forma de la pantalla on es tria (`docs/plans/fets/PLA-mode-lliure.md`, §13). **Clicar un bloc del full el selecciona** (`aria-pressed`, vora `sheetGuide`, mai al paper ni al PDF), Escape o un clic fora el deixen, i el menú del bloc (a totes les pàgines, copiar, treure) és al botó «⋯» del seu cantó, germà de la caixa. Les accions de cada pàgina són a la capçalera de la pàgina i també al nivell «Pàgina» (`PageActionsMenu`, el mateix menú); la pàgina que segueix la columna és la que ocupa més pantalla (`IntersectionObserver`) o la del bloc seleccionat, i es ressalta al full amb la guia `sheetGuide` per fora del marc (la mateixa marca que el bloc seleccionat, mai al paper) i un punt davant del seu títol. A la disposició automàtica, el full es ressalta igual quan hi ha una seqüència seleccionada. **Al mòbil** (C29), seleccionar no mou la pàgina: tocar un bloc porta el panell de baix a mig, amb el seu nivell obert i a dalt, i el full sencer a sobre; a la disposició lliure, un toc el selecciona (per moure'l) i un doble toc n'obre els ajustos. Tocar el full fora dels blocs porta al nivell «Pàgina» amb la mateixa regla. Girar el full és un ajust del nivell «Document» (*Format de pàgina*); a sobre del full només hi queden les sortides (imprimir i PDF, i la pantalla completa quan la pantalla sencera és encesa) i la pàgina on s'és.

## Panell «El meu estil»

- **És el tab d'estil del diàleg de configuració** (`DefaultSettingsPanel`), i edita **el meu
  estil**, que és una preferència: el reben els documents nous i el copia «Aplica el meu estil»
  (`docs/fonaments/03-model-contingut-estil.md`). Fins a R10 (2026-11-12) es deia «Estil del
  document» i editava el document obert. No toca mai el document: els estils van de la
  configuració cap al document, i mai al revés.
- **La capçalera substitueix la guia del tab** (`MyStyleHeader`, via la prop `header` de
  `DefaultForm`): títol «El meu estil», l'ajuda i les dues accions de fitxer, en aquest ordre:
  «Carrega un estil des d'un fitxer…» i «Desa el meu estil en un fitxer…». A partir de `md` són
  botons de 44 px dins de la capçalera; per sota, un únic «⋯» («Accions del meu estil») a la ranura
  d'acció de la capçalera, que obre un `Menu` de MUI (focus al primer element en obrir-lo, i de
  tornada al «⋯» en tancar-lo o en triar-ne un).
- **Les seccions no tenen «Aplica a tots»**: era una acció sobre el document obert.
- **La capçalera és `role="region"` amb el nom del títol**, no el `role="alert"` que l'`Alert` posa
  per defecte: no és cap avís, i el lector l'anunciaria cada vegada que s'obre el tab.
- **Totes les accions porten abans a les preferències el que hi ha al formulari**, perquè el que
  es desa en un fitxer sigui el que es veu. El formulari es desa amb la resta de la configuració en
  tancar-la.
- **Previsualització amb `ScaleToFit`**: la mostra s'encabeix al requadre escalant-la de manera
  uniforme (mai no es retalla, no es deforma ni s'amplia). Qualsevol previsualització d'un
  pictograma que pugui créixer amb els ajustos ho ha de fer igual (vegeu B29 al backlog).

