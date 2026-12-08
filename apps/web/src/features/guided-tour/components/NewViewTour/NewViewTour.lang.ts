import { defineMessages } from "react-intl";

// Textos de la visita guiada de la vista nova (edició i vista)
const messages = defineMessages({
  name: {
    id: "features.guidedTour.name",
    defaultMessage: "Visita guiada",
    description: "Nom accessible de la targeta de la visita guiada de la vista nova",
  },
  menuEntry: {
    id: "features.guidedTour.menuEntry",
    defaultMessage: "Visita guiada",
    description: "Entrada del menú lateral que torna a fer la visita guiada de la pàgina on s'és (l'edició o la vista)",
  },
  next: {
    id: "features.guidedTour.next",
    defaultMessage: "Següent",
    description: "Botó de la visita guiada: passa al pas següent",
  },
  back: {
    id: "features.guidedTour.back",
    defaultMessage: "Anterior",
    description: "Botó de la visita guiada: torna al pas anterior",
  },
  finish: {
    id: "features.guidedTour.finish",
    defaultMessage: "Fet",
    description: "Botó de l'últim pas de la visita guiada: la tanca",
  },
  skip: {
    id: "features.guidedTour.skip",
    defaultMessage: "Salta la visita",
    description: "Botó de la visita guiada: la tanca sense acabar-la",
  },
  progress: {
    id: "features.guidedTour.progress",
    defaultMessage: "{current} de {total}",
    description: "Quin pas de la visita guiada és, sobre quants n'hi ha. {current} i {total} són números",
  },
  editWelcomeTitle: {
    id: "features.guidedTour.edit.welcome.title",
    defaultMessage: "Què hi ha de nou",
    description: "Visita de l'edició, primer pas (al mig de la pantalla): títol",
  },
  editWelcomeBody: {
    id: "features.guidedTour.edit.welcome.body",
    defaultMessage: "Des de l'última versió, SequenciAAC ha canviat molt: una pantalla nova, un estil per a cada seqüència, pàgines a la teva manera i més. Et fem una volta per les novetats: la pots saltar quan vulguis.",
    description: "Visita de l'edició, primer pas: text",
  },
  editMenuTitle: {
    id: "features.guidedTour.edit.menu.title",
    defaultMessage: "El menú",
    description: "Visita de l'edició: el pas del menú lateral, títol",
  },
  editMenuBody: {
    id: "features.guidedTour.edit.menu.body",
    defaultMessage: "Aquí tens l'Edició i la Vista, el document (nou, descarregar-lo o carregar-ne un) i, a baix, les Configuracions, on ara hi ha El meu estil: l'estil amb què neixen els documents nous. La pestanya de la vora plega el menú i el torna a obrir.",
    description: "Visita de l'edició: el pas del menú lateral (escriptori i tauleta). Edició, Vista i Configuracions són els noms de les entrades del menú",
  },
  editMenuTabBody: {
    id: "features.guidedTour.edit.menuTab.body",
    defaultMessage: "Toca aquesta pestanya per obrir el menú: hi ha l'Edició i la Vista, el document, les seqüències i les Configuracions, on ara hi ha El meu estil.",
    description: "Visita de l'edició, al mòbil: el pas de la pestanya que obre el menú lateral",
  },
  editSequencesTitle: {
    id: "features.guidedTour.edit.sequences.title",
    defaultMessage: "Les seqüències del document",
    description: "Visita de l'edició: el pas de la llista de seqüències del menú, títol",
  },
  editSequencesBody: {
    id: "features.guidedTour.edit.sequences.body",
    defaultMessage: "Toca'n una per editar-la. El botó de tres punts de cada una li canvia l'estil o el nom, la duplica o l'elimina. Un document pot tenir fins a 20 seqüències.",
    description: "Visita de l'edició: el pas de la llista de seqüències del menú lateral",
  },
  editNameTitle: {
    id: "features.guidedTour.edit.name.title",
    defaultMessage: "El nom de la seqüència",
    description: "Visita de l'edició: el pas del nom de la seqüència, títol",
  },
  editNameBody: {
    id: "features.guidedTour.edit.name.body",
    defaultMessage: "Toca'l per canviar-lo. És el nom que surt al menú, i t'ajuda a trobar cada seqüència.",
    description: "Visita de l'edició: el pas del nom de la seqüència, a dalt",
  },
  editStyleTitle: {
    id: "features.guidedTour.edit.style.title",
    defaultMessage: "L'estil de la seqüència",
    description: "Visita de l'edició: el pas del botó d'estil (la paleta), títol",
  },
  editStyleBody: {
    id: "features.guidedTour.edit.style.body",
    defaultMessage: "La paleta obre la Galeria d'estils: ara cada seqüència pot tenir el seu. Hi ha quatre estils a punt, El meu estil i el del document, i en pots carregar un d'un fitxer.",
    description: "Visita de l'edició: el pas del botó d'estil. «Galeria d'estils» és el títol del diàleg que obre",
  },
  editCardsTitle: {
    id: "features.guidedTour.edit.cards.title",
    defaultMessage: "Les targetes",
    description: "Visita de l'edició: el pas de les targetes de la seqüència, títol",
  },
  editCardsBody: {
    id: "features.guidedTour.edit.cards.body",
    defaultMessage: "Arrossega un pictograma per canviar-lo de lloc: els altres es fan a un costat. I si una paraula no hi cap, la targeta t'ho marca en taronja i et proposa com fer-la cabre.",
    description: "Visita de l'edició, a l'escriptori: el pas de les targetes (ordenar arrossegant i l'avís del text que no hi cap)",
  },
  editCardsMobileBody: {
    id: "features.guidedTour.edit.cardsMobile.body",
    defaultMessage: "Mantén premut un pictograma i mou el dit per canviar-lo de lloc; si l'aixeques sense moure'l, s'obre el seu menú. I si una paraula no hi cap, la targeta t'ho marca en taronja.",
    description: "Visita de l'edició, al mòbil: el pas de les targetes (ordenar amb el dit i l'avís del text que no hi cap)",
  },
  editAddTitle: {
    id: "features.guidedTour.edit.add.title",
    defaultMessage: "Afegir pictogrames",
    description: "Visita de l'edició: el pas de la barra de baix (la cerca i el botó +), títol",
  },
  editAddBody: {
    id: "features.guidedTour.edit.add.body",
    defaultMessage: "Escriu una paraula o una frase sencera a la Cerca màgica i en sortiran els pictogrames. El botó + afegeix un pictograma buit o una seqüència nova, que a la Vista poses a la pàgina que vulguis.",
    description: "Visita de l'edició: el pas de la barra de baix. «Cerca màgica» és el nom del camp de cerca",
  },
  editStatusTitle: {
    id: "features.guidedTour.edit.status.title",
    defaultMessage: "On és la teva feina",
    description: "Visita de l'edició: el pas del botó d'estat (on es desa la feina), títol",
  },
  editStatusBody: {
    id: "features.guidedTour.edit.status.body",
    defaultMessage: "Aquest botó et diu on es desa la feina i de quan és. Per guardar-la en un fitxer, al menú hi ha Descarrega.",
    description: "Visita de l'edició: el pas del botó d'estat. «Descarrega» és l'entrada del menú lateral",
  },
  editSwipeTitle: {
    id: "features.guidedTour.edit.swipe.title",
    defaultMessage: "Passa a la Vista lliscant",
    description: "Visita de l'edició, al mòbil: el pas de lliscar des de la vora, títol",
  },
  editSwipeBody: {
    id: "features.guidedTour.edit.swipe.body",
    defaultMessage: "Llisca el dit des de la vora dreta de la pantalla cap a l'esquerra i aniràs a la Vista. Des de la Vista, llisca des de la vora esquerra per tornar a l'Edició.",
    description: "Visita de l'edició, al mòbil: com es passa d'Edició a Vista lliscant des de la vora",
  },
  endTitle: {
    id: "features.guidedTour.end.title",
    defaultMessage: "Ja ho tens",
    description: "Darrer pas de les visites guiades, títol",
  },
  endBody: {
    id: "features.guidedTour.end.body",
    defaultMessage: "Aquesta visita la pots tornar a fer quan vulguis des del menú, a Visita guiada.",
    description: "Darrer pas de les visites guiades (al mòbil, i a la vista). «Visita guiada» és l'entrada del menú",
  },
  endBodyClassicEdit: {
    id: "features.guidedTour.end.bodyClassic.edit",
    defaultMessage: "Aquesta visita la pots tornar a fer quan vulguis des del menú, a Visita guiada. I si prefereixes l'edició d'abans, al menú hi ha Torna a l'edició d'abans.",
    description: "Darrer pas de la visita de l'edició a l'escriptori. «Visita guiada» i «Torna a l'edició d'abans» són entrades del menú",
  },
  viewWelcomeTitle: {
    id: "features.guidedTour.view.welcome.title",
    defaultMessage: "La Vista, amb pàgines",
    description: "Visita de la vista, primer pas (al mig de la pantalla): títol",
  },
  viewWelcomeBody: {
    id: "features.guidedTour.view.welcome.body",
    defaultMessage: "Ara un document pot tenir diverses pàgines, i cada una reparteix les seqüències a la seva manera. Et fem una volta per les novetats de la Vista.",
    description: "Visita de la vista, primer pas: text",
  },
  viewPageTitle: {
    id: "features.guidedTour.view.page.title",
    defaultMessage: "Cada pàgina",
    description: "Visita de la vista: el pas de la capçalera de la pàgina, títol",
  },
  viewPageBody: {
    id: "features.guidedTour.view.page.body",
    defaultMessage: "Cada pàgina tria com es reparteix: Simple, Columnes, Files o Lliure. A dalt hi ha el botó per afegir-hi seqüències o blocs, i el menú de tres punts, amb les plantilles (l'agenda, Primer / Després, la setmana…) i les accions per afegir, duplicar o moure pàgines.",
    description: "Visita de la vista: el pas de la capçalera de cada pàgina (la disposició, afegir i el menú de tres punts)",
  },
  viewSheetTitle: {
    id: "features.guidedTour.view.sheet.title",
    defaultMessage: "Els blocs de la pàgina",
    description: "Visita de la vista: el pas del full (els blocs), títol",
  },
  viewSheetBody: {
    id: "features.guidedTour.view.sheet.body",
    defaultMessage: "Toca una seqüència o un bloc de la pàgina per veure'n els ajustos. A les pàgines lliures, el pots moure i canviar-ne la mida. Cada bloc pot tenir el seu estil, i la pàgina pot portar rètols de text.",
    description: "Visita de la vista: el pas del full, amb els blocs (seqüències i rètols)",
  },
  viewSettingsTitle: {
    id: "features.guidedTour.view.settings.title",
    defaultMessage: "Els ajustos",
    description: "Visita de la vista: el pas dels ajustos (la columna o el panell de baix), títol",
  },
  viewSettingsBody: {
    id: "features.guidedTour.view.settings.body",
    defaultMessage: "La columna de la dreta té els ajustos del document, de la pàgina i del bloc que toques a la pàgina. Les seqüències que no són a cap pàgina hi surten a Sense col·locar: no s'imprimeixen fins que les poses en una pàgina.",
    description: "Visita de la vista, a l'escriptori: el pas de la columna d'ajustos de la dreta",
  },
  viewSettingsMobileBody: {
    id: "features.guidedTour.view.settingsMobile.body",
    defaultMessage: "Els ajustos són al panell de baix: toca un bloc de la pàgina i pujarà amb els seus ajustos. Les seqüències que no són a cap pàgina hi surten a Sense col·locar, i no s'imprimeixen fins que les poses en una pàgina.",
    description: "Visita de la vista, al mòbil: el pas del panell d'ajustos de baix",
  },
  viewActionsTitle: {
    id: "features.guidedTour.view.actions.title",
    defaultMessage: "Imprimir i desar en PDF",
    description: "Visita de la vista: el pas d'imprimir i desar en PDF, títol",
  },
  viewActionsBody: {
    id: "features.guidedTour.view.actions.body",
    defaultMessage: "A la barra de baix hi ha Imprimeix i Descarrega el PDF: la pàgina que veus és la que surt. Amb la mida de pàgina Pantalla, la pàgina pren la forma de la pantalla, i el botó Presenta la mostra en una tauleta o un projector.",
    description: "Visita de la vista, a l'escriptori: el pas de la barra de baix. «Imprimeix», «Descarrega el PDF» i «Presenta» són els noms dels botons, i «Pantalla», el de la mida de pàgina",
  },
  viewActionsMobileBody: {
    id: "features.guidedTour.view.actionsMobile.body",
    defaultMessage: "Aquests dos botons imprimeixen el document i el desen en PDF.",
    description: "Visita de la vista, al mòbil: el pas dels botons d'imprimir i del PDF, a dalt",
  },
  viewSwipeTitle: {
    id: "features.guidedTour.view.swipe.title",
    defaultMessage: "Torna a l'Edició lliscant",
    description: "Visita de la vista, al mòbil: el pas de lliscar des de la vora, títol",
  },
  viewSwipeBody: {
    id: "features.guidedTour.view.swipe.body",
    defaultMessage: "Llisca el dit des de la vora esquerra de la pantalla cap a la dreta i tornaràs a l'Edició. Les pàgines del document es desplacen una sota l'altra.",
    description: "Visita de la vista, al mòbil: com es torna a l'Edició lliscant des de la vora",
  },
});

export default messages;
