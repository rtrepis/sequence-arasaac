# El taulell d'ús a GA4 (Exploracions)

> **Quan llegir-lo:** per muntar o retocar el taulell d'ús a Google Analytics, o
> quan s'afegeix un esdeveniment a `shared/analytics/` i cal que surti al taulell.
> Els esdeveniments i les regles són a `docs/estandards/analitica.md`.

El taulell són **tres exploracions** de GA4 (menú **Explora**): una
**exploració lliure** amb una pestanya per pregunta d'ús, un **embut** amb el
recorregut des d'obrir l'editor fins a la feina feta, i una altra exploració
lliure per a la **configuració** (el meu estil, la pàgina, la disposició i els
blocs).
Muntar-les costa uns 30 minuts, i només cal fer-ho una vegada.

Els noms dels menús van en català i, entre parèntesis, en anglès, que és com
surten si el panell de GA és en anglès.

## Abans de començar

1. **La versió ha d'estar publicada.** En local no s'envia res
   (`analitica.md`).
2. **La configuració del panell ha d'estar feta** (`analitica.md`, «Al panell de
   GA4»), sobretot les **dimensions personalitzades**: un paràmetre que no està
   registrat no es pot posar a cap exploració, i les dimensions només compten des
   del dia que es creen.
3. **La retenció de dades a 14 mesos.** Les exploracions, a diferència dels
   informes, **només veuen fins on arriba la retenció**: amb els 2 mesos per
   defecte, el taulell mai no podrà mirar més enllà de dos mesos enrere.
4. **Si les xifres petites surten amagades** (un avís de «llindar de dades»):
   és Google Signals. A **Administrador → Recollida de dades**, apagar-lo, o a
   **Identitat per als informes** (*Reporting identity*) triar **Basada en el
   dispositiu** (*Device-based*). Amb pocs usuaris, GA amaga les files.

Les primeres dades fan profit al cap d'una o dues setmanes. Abans, les xifres
són massa petites per treure'n res.

## Exploració 1: «SequenciAAC · Ús de les funcionalitats»

**Explora → Exploració lliure** (*Free form*). Posar-li el nom a dalt a
l'esquerra i, a **Interval de dates**, «Últims 28 dies».

### Variables (la columna de l'esquerra, una sola vegada)

Al **+** de **Dimensions**, importar:

- De les predefinides: **Nom de l'esdeveniment** (*Event name*) i **Categoria
  de dispositiu** (*Device category*).
- De les personalitzades, totes: `search_mode`, `origin`, `result`, `via`,
  `custom_image`, `method`, `sequence_count`, `template`, `target`, `style`,
  `kind`, `intent`, `paper`, `orientation`, `page_count`, `word_count`, `tour`,
  `trigger`, `finished`. (Les de la configuració van a l'exploració 3.)

Al **+** de **Mètriques**: **Recompte d'esdeveniments** (*Event count*) i **Total
d'usuaris** (*Total users*).

### Les pestanyes

Cada pestanya es fa igual: el **+** de dalt afegeix una pestanya nova, i a la
columna **Configuració** (*Settings*) es tria la **Visualització**, s'arrosseguen
les dimensions a **Files** (*Rows*) o **Columnes** (*Columns*), les mètriques a
**Valors** (*Values*) i es posa el **Filtre**. Una exploració lliure admet 10
pestanyes, i aquí se'n fan servir 10. Tots els filtres són sobre **Nom de
l'esdeveniment**: «coincideix exactament amb» per a un sol esdeveniment, o
«coincideix amb l'expressió regular» per a diversos (la llista separada per `|`,
sense espais).

| # | Pestanya | Visualització | Files | Columnes | Valors | Filtre (nom de l'esdeveniment) | Què respon |
|---|---|---|---|---|---|---|---|
| 1 | Resum | Taula | Nom de l'esdeveniment | Categoria de dispositiu | Total d'usuaris, Recompte d'esdeveniments | regex (vegeu sota) | Quines funcionalitats es fan servir, quanta gent les fa servir, i al mòbil o a l'ordinador |
| 2 | Pictogrames | Taula | `origin` | `result` | Recompte d'esdeveniments | `pictogram_search` | D'on surten els pictogrames (ARASAAC, el vocabulari personal, o no es troben), amb la cerca màgica o targeta per targeta |
| 3 | Edició | Taula | Nom de l'esdeveniment | `via` | Recompte d'esdeveniments, Total d'usuaris | regex `pictogram_edit\|pictogram_text_edit\|image_upload\|vocabulary_word_save` | **Si s'edita el text d'un pictograma** i on (`editor` o `card`); quantes vegades s'obre l'editor; imatges pròpies i vocabulari |
| 4 | Seqüències i pàgines | Taula | Nom de l'esdeveniment, `template` | `method` | Recompte d'esdeveniments, Total d'usuaris | regex `sequence_add\|template_apply\|text_block_add` | Si es dupliquen seqüències, quines plantilles es trien i **si s'afegeixen blocs de text** |
| 5 | Mida dels documents | Barres (*Bar chart*) | `sequence_count` | — | Recompte d'esdeveniments | `sequence_add` | Fins a quantes seqüències arriben els documents |
| 6 | Estils | Barres | `style` | `target` | Recompte d'esdeveniments | `style_choose` | Quins estils de la Galeria es trien, i si es canvia l'estil d'una seqüència o d'un bloc |
| 7 | Resultat | Taula | Nom de l'esdeveniment, `paper` | `orientation` | Recompte d'esdeveniments, Total d'usuaris | regex `print\|pdf_download\|file_save\|fullscreen_enter` | Com acaba la feina: imprès, PDF, desat o a la pantalla; amb quin paper |
| 8 | Fitxers | Taula | `intent` | `result` | Recompte d'esdeveniments | `file_open` | Què s'obre, i quants fitxers no es poden obrir (`invalid`) |
| 9 | Visita guiada | Taula | `tour`, `trigger` | `finished` | Recompte d'esdeveniments | regex `tour_start\|tour_close` | Si la visita s'acaba o se salta, i si algú la torna a demanar des del menú |
| 10 | Tendència | Línia (*Line chart*) | Nom de l'esdeveniment | — | Recompte d'esdeveniments | regex `print\|pdf_download\|file_save` | Si la feina feta creix setmana a setmana (la línia ja va per data; granularitat «Setmana») |

Si es llegeix el fitxer sense format, a la taula les barres de les regex surten
precedides d'una barra inversa (`\|`): a GA s'hi escriuen sense.

La regex de la pestanya 1, sencera per copiar:

```
magic_search|pictogram_search|image_upload|pictogram_edit|pictogram_text_edit|vocabulary_word_save|sequence_add|template_apply|text_block_add|style_choose|file_save|file_open|print|pdf_download|fullscreen_enter|tour_start|tour_close
```

**Com llegir les dues preguntes de l'edició:**

- *Editen el text d'un pictograma?* Pestanya 3: `pictogram_text_edit` (per `via`)
  comparat amb `pictogram_edit`, que és cada vegada que s'obre l'editor.
- *Afegeixen blocs de text?* Pestanya 4: `text_block_add`. Els rètols que crea una
  plantilla no hi compten: surten a `template_apply`.

`sequence_count` és un número desat com a dimensió: a les barres, `10` surt
abans que `2`. Per llegir-lo, ordenar per la columna de la dimensió no serveix;
cal mirar els valors un a un.

## Exploració 2: «SequenciAAC · Del document a la feina feta»

**Explora → Exploració d'embut** (*Funnel exploration*). Amb **Embut obert**
(*Make open funnel*) activat: es pot entrar a qualsevol pas, perquè qui obre un
fitxer ja fet no passa pel primer.

Els passos (a **Passos** → *Edit*), cadascun amb la condició que s'indica:

| Pas | Nom | Condició |
|---|---|---|
| 1 | Obre l'editor | Esdeveniment `page_view`, amb el paràmetre `page_location` que **conté** `/create-sequence` |
| 2 | Hi posa pictogrames | Esdeveniment `pictogram_search` **o** (afegint una condició alternativa, *Add alternative*) `file_open` |
| 3 | Passa a la vista | Esdeveniment `page_view`, amb `page_location` que **conté** `/view-sequence` |
| 4 | Treu la feina | Esdeveniment `print`, **o** `pdf_download`, **o** `file_save` |

**Desglossament** (*Breakdown*): Categoria de dispositiu, per veure si al mòbil
es perd més gent que a l'ordinador.

El que hi diu: en quin pas es perd la gent. Si molts arriben al pas 3 i pocs al
4, el problema és la vista o la impressió; si molts es queden al pas 1, és
començar.

## Exploració 3: «SequenciAAC · Configuració»

Les 10 pestanyes de l'exploració 1 ja són plenes: la configuració va a part.
**Explora → Exploració lliure**, «Últims 28 dies». A **Variables**: **Nom de
l'esdeveniment** i les personalitzades `setting`, `source`, `value`,
`disposition`, `scope`, `action` i `block_kind`; com a mètriques, **Recompte d'esdeveniments** i **Total
d'usuaris**.

| # | Pestanya | Visualització | Files | Columnes | Valors | Filtre (nom de l'esdeveniment) | Què respon |
|---|---|---|---|---|---|---|---|
| 1 | Resum | Taula | Nom de l'esdeveniment | — | Total d'usuaris, Recompte d'esdeveniments | regex (vegeu sota) | Quanta gent toca cada tipus de configuració |
| 2 | El meu estil | Barres | `setting` | — | Total d'usuaris | `my_style_edit` | Quins ajustos del meu estil es canvien (lletra, vores, pell…) |
| 3 | D'on surt el meu estil | Taula | `source` | — | Total d'usuaris, Recompte d'esdeveniments | `my_style_set` | Si el meu estil es fa a mà (pestanya 2) o se n'agafa un de la Galeria o d'un fitxer |
| 4 | Preferències de pàgina | Barres | `setting` | — | Total d'usuaris | `page_preference_edit` | Quines preferències dels documents nous es canvien (paper, disposició, mida…) |
| 5 | Pàgina del document | Taula | `setting`, `value` | — | Recompte d'esdeveniments, Total d'usuaris | `page_setup_change` | Quin paper, orientació i direcció es trien per al document |
| 6 | Disposició | Anell (*Donut*) | `disposition` | — | Recompte d'esdeveniments | `page_disposition_change` | Si les pàgines es deixen simples o es passen a columnes, files o lliure |
| 7 | Ajustos d'una pàgina | Taula | `setting` | — | Recompte d'esdeveniments, Total d'usuaris | `page_setting_change` | Si es canvia la direcció o l'espai d'una pàgina concreta |
| 8 | Mida dels pictogrames | Taula | `setting` | `scope` | Total d'usuaris, Recompte d'esdeveniments | `pictogram_view_change` | Si es canvia la mida, l'espai o l'alineació dels pictogrames, i si d'un bloc o de tota la pàgina |
| 9 | Blocs de text | Barres | `setting` | — | Total d'usuaris | `text_block_change` | Si els blocs de text s'omplen (`text`) i quins ajustos se'ls toquen |
| 10 | Accions sobre els blocs | Taula | `action` | `block_kind` | Total d'usuaris, Recompte d'esdeveniments | `block_action` | Si els blocs s'arrosseguen, es copien, es fan comuns, se'ls canvien les columnes… |

Regex de la pestanya 1, per copiar:

```
my_style_edit|my_style_set|page_preference_edit|page_setup_change|page_disposition_change|page_setting_change|pictogram_view_change|text_block_change|block_action
```

Amb el teclat, cada pas de fletxa d'un lliscador o d'un bloc es compta com un
canvi: les xifres de `pictogram_view_change` i de `move`/`resize` són més altes
que les vegades que algú s'hi ha posat. Per saber quanta gent ho fa, mirar
**Total d'usuaris**, no el recompte.

Per llegir-la: un ajust que gairebé ningú no toca és un candidat a amagar o a
simplificar; un de molt tocat, a posar-lo més a mà. A la pestanya 4, els noms
són els de l'app (`pageSize`, `sizePict`, `pictSpaceBetween`…), no els de la
pantalla.

## Quan s'afegeix un esdeveniment

1. Registrar-ne els paràmetres nous com a dimensions (`analitica.md`).
2. Afegir-lo a la regex de les pestanyes 1 i 9, i a la pestanya que li toqui, o
   fer-ne una de nova si respon una pregunta nova.
3. Actualitzar aquest document en el mateix commit.
