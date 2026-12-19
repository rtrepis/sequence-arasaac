# Analítica d'ús (Google Analytics 4)

> **Quan llegir-lo:** abans d'afegir, canviar o treure un esdeveniment d'analítica
> (`apps/web/src/shared/analytics/`), de tocar el fragment de GA a
> `apps/web/index.html` o de configurar la propietat de GA4.

## Per a què serveix

Per saber **quin ús es fa de cada funcionalitat**: d'on surten els pictogrames,
quantes seqüències té un document, quines plantilles i estils es trien, si la feina
acaba impresa, en PDF o desada, i si la visita guiada s'acaba. No serveix per
saber **qui** fa res.

## Regles

- **Un sol lloc per als esdeveniments: `shared/analytics/analytics.ts`.** La
  interfície `AnalyticsEvents` és la llista de tots els que l'app envia, amb els
  paràmetres de cadascun, i `trackEvent(nom, paràmetres)` és l'única manera
  d'enviar-ne. Cap crida a `window.gtag` fora d'aquella carpeta.
  *Per què*: abans cada component escrivia el seu, amb noms com `safe-event`
  (per *save*) o `click-print-view`, i amb el format de la versió antiga de GA
  (`event_category`, `event_label`, `value` amb text), que GA4 no mostra. Amb el
  tipus, un nom mal escrit o un paràmetre que falta no compila.
- **Mai text escrit per l'usuari ni cap identificador seu.** Ni paraules cercades,
  ni vocabulari, ni títols, ni noms de seqüència, ni el correu. Només categories
  tancades i números.
  *Per què*: el vocabulari personal i els títols poden portar el nom d'un infant.
  I GA és un servei de fora.
- **Noms en `snake_case`, i el sí o no com a `"yes"`/`"no"`** (`yesNo()`). Són els
  noms que recomana GA4, i GA4 desa els booleans com a text igualment.
- **L'esdeveniment es crida on l'usuari ha fet l'acció**, quan s'ha fet de debò
  (després del `dispatch`, no en obrir el diàleg), i no on el codi la repeteix per
  si sol.
- **Sense GA, `trackEvent` no fa res**: ni error ni avís a la consola. Als tests
  `window.gtag` no hi és.
- **GA només es carrega a la web publicada.** El fragment d'`index.html` no fa res
  en mode de desenvolupament (`vite`), ni a `localhost`/`127.0.0.1` (un build
  obert amb `vite preview`, els tests e2e), ni sense `VITE_GOOGLE_ANALYTICS_ID`.
  Llavors `window.gtag` no existeix i `trackEvent` no envia res.
  *Per què*: el `.env` porta l'identificador de la propietat de producció, i les
  proves a l'ordinador es barrejaven amb l'ús real (en desenvolupament, a més,
  `React.StrictMode` dobla les vistes de pàgina). Per veure-hi els esdeveniments
  en local, cal obrir el build amb una adreça que no sigui local (`vite preview
  --host` i la IP de l'ordinador); llavors sí que s'envien a GA.
- **Les vistes de pàgina les envia només `usePageTracking`**, a cada canvi de
  ruta. `index.html` configura GA amb `send_page_view: false`.
  *Per què*: abans la càrrega de la pàgina ja en comptava una i el hook una altra.

## Els esdeveniments

| Esdeveniment | Paràmetres | Quan |
|---|---|---|
| `page_view` | `page_path`, `page_location`, `page_title` | A cada ruta |
| `magic_search` | `search_mode` (`words`/`ai`), `word_count` | Cerca màgica |
| `pictogram_search` | `origin` (`magic`/`card`), `result` (`arasaac`/`vocabulary`/`not_found`) | Cada paraula cercada a ARASAAC |
| `image_upload` | — | Imatge pròpia posada |
| `pictogram_edit` | — | Editor d'un pictograma obert i tancat |
| `pictogram_text_edit` | `via` (`editor`/`card`) | El text d'un pictograma ha canviat (a l'editor, comptat en tancar-lo, o a la targeta) |
| `vocabulary_word_save` | `custom_image` | Paraula desada al vocabulari personal |
| `sequence_add` | `method` (`new`/`duplicate`), `sequence_count` | Seqüència nova o duplicada |
| `template_apply` | `template` | Plantilla aplicada a una pàgina |
| `text_block_add` | — | Bloc de text afegit |
| `style_choose` | `target` (`sequence`/`block`), `style` (`base`/`mine`/`file`/`app_<clau>`) | Estil triat a la Galeria |
| `my_style_edit` | `setting` (`font`, `number_font`, `numbered`, `text_position`, `border_in`, `border_out`, `skin`, `hair`, `color`, `fitzgerald`) | Un ajust del panell «El meu estil» canviat, en tancar la configuració (un per ajust) |
| `my_style_set` | `source` (`gallery`/`file`) | El meu estil substituït per un de la Galeria o per un fitxer d'estil |
| `page_preference_edit` | `setting` (el nom de l'ajust: `pageSize`, `orientation`, `direction`, `disposition`, `sizePict`…) | Una preferència de pàgina dels documents nous canviada a Configuració, en tancar-la (un per ajust; mai el valor) |
| `page_setup_change` | `setting` (`paper`/`orientation`/`direction`), `value` | El paper, l'orientació o la direcció del document, a la columna de la vista |
| `page_disposition_change` | `disposition` (`auto`/`columns`/`rows`/`free`) | La disposició d'una pàgina |
| `page_setting_change` | `setting` (`direction`/`gap`) | La direcció o l'espai entre seqüències d'una pàgina concreta (l'espai, en deixar anar el control) |
| `pictogram_view_change` | `setting` (`size`/`space`/`alignment_h`/`alignment_v`), `scope` (`sequence`/`block`/`page`) | La mida, l'espai o l'alineació dels pictogrames d'un bloc, en deixar anar el control (amb el teclat, una per pas). `page`: amb «Igual a tots els blocs» |
| `text_block_change` | `setting` (`text`/`font_size`/`bold`/`alignment_h`/`alignment_v`) | Un ajust d'un bloc de text; `text`, en sortir del camp si s'hi ha escrit (mai què) |
| `block_action` | `action` (`move`, `resize`, `columns`, `make_common`, `remove_common`, `copy_to_page`, `remove`, `reset_pictograms`, `add_to_page`, `uniform_on`, `uniform_off`), `block_kind` (`sequence`/`text`/`unknown`) | Una acció sobre un bloc: arrossegar-lo, el menú «⋯», les columnes, posar-lo a la pàgina… |
| `file_save` | `kind` (`document`/`style`) | Fitxer desat |
| `file_open` | `intent` (`document`/`style`), `result` (`document`/`style`/`invalid`) | Fitxer obert |
| `print` | `paper`, `orientation` | Imprimir des de la vista |
| `pdf_download` | `paper`, `orientation`, `page_count` | PDF descarregat |
| `fullscreen_enter` | — | Pantalla completa |
| `tour_start` | `tour` (`edit`/`view`), `trigger` (`auto`/`menu`) | Visita guiada oberta |
| `tour_close` | `tour`, `finished` | Visita guiada acabada o saltada |

El tipus de dispositiu (mòbil, tauleta, ordinador) no cal enviar-lo: GA4 ja el
recull sol.

## Al panell de GA4 (configuració que no és codi)

1. **Dimensions personalitzades** (Administrador → Definicions personalitzades),
   d'àmbit «Esdeveniment», una per paràmetre: `search_mode`, `origin`, `result`,
   `via`, `custom_image`, `method`, `template`, `target`, `style`, `kind`,
   `intent`, `paper`, `orientation`, `tour`, `trigger`, `finished`, `setting`,
   `source`, `value`, `disposition`, `scope`, `action`, `block_kind`, i també els
   tres números, `word_count`, `sequence_count` i `page_count`. Com a dimensions i
   no com a mètriques: una mètrica només se suma, i el que es vol saber és com es
   reparteixen (quants documents tenen 1, 2 o 3 seqüències).
   Sense això, els paràmetres arriben però no surten als informes. No són
   retroactives: compten des que es creen.
2. **Mesura millorada** (Fluxos de dades → el flux web): apagar «Canvis de pàgina
   basats en l'historial del navegador». Si no, cada canvi de ruta es compta dues
   vegades.
3. **Esdeveniments clau**: `print`, `pdf_download` i `file_save`. Són el resultat de
   la feina.
4. **Retenció de dades**: pujar-la de 2 a 14 mesos (Configuració de dades →
   Retenció de dades). Tampoc no és retroactiva.

Els límits del pla gratuït (500 noms d'esdeveniment, 50 dimensions, 50 mètriques)
són a `docs/estudis/ESTUDI-limits-serveis-gratuits.md` §7. Aquí se'n fan servir 27
noms i 26 dimensions.

## El taulell

Les exploracions de GA4 que responen les preguntes d'ús, pas a pas, són a
`docs/estandards/analitica-exploracions.md`.

## Consentiment

Aquesta release no porta avís de galetes ni el mode de consentiment de Google.
Decisió de l'usuari del 2026-12-08: es revisarà més endavant.
