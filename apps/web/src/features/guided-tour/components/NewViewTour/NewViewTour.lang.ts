import { defineMessages } from "react-intl";

// Textos de la visita guiada de la vista nova (edició i vista)
const messages = defineMessages({
  name: {
    id: "features.guidedTour.name",
    defaultMessage: "Visita guiada",
    description:
      "Nom accessible de la targeta de la visita guiada de la vista nova",
  },
  menuEntry: {
    id: "features.guidedTour.menuEntry",
    defaultMessage: "Visita guiada",
    description:
      "Entrada del menú lateral que torna a fer la visita guiada de la pàgina on s'és (l'edició o la vista)",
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
    description:
      "Quin pas de la visita guiada és, sobre quants n'hi ha. {current} i {total} són números",
  },
  editWelcomeTitle: {
    id: "features.guidedTour.edit.welcome.title",
    defaultMessage: "Una pantalla nova per fer seqüències",
    description:
      "Visita de l'edició, primer pas (al mig de la pantalla): títol",
  },
  editWelcomeBody: {
    id: "features.guidedTour.edit.welcome.body",
    defaultMessage:
      "Hem posat tot el que fas servir més a prop de la feina. Et fem una volta ràpida: la pots saltar quan vulguis.",
    description: "Visita de l'edició, primer pas: text",
  },
  editMenuTitle: {
    id: "features.guidedTour.edit.menu.title",
    defaultMessage: "El menú",
    description: "Visita de l'edició: el pas del menú lateral, títol",
  },
  editMenuBody: {
    id: "features.guidedTour.edit.menu.body",
    defaultMessage:
      "Aquí tens l'Edició i la Vista, el document (nou, descarregar-lo o carregar-ne un) i, a baix, les Configuracions. La pestanya de la vora el plega i el torna a obrir.",
    description:
      "Visita de l'edició: el pas del menú lateral (escriptori i tauleta). Edició, Vista i Configuracions són els noms de les entrades del menú",
  },
  editMenuTabBody: {
    id: "features.guidedTour.edit.menuTab.body",
    defaultMessage:
      "Toca aquesta pestanya per obrir el menú: hi ha l'Edició i la Vista, el document, les seqüències i les Configuracions.",
    description:
      "Visita de l'edició, al mòbil: el pas de la pestanya que obre el menú lateral",
  },
  editSequencesTitle: {
    id: "features.guidedTour.edit.sequences.title",
    defaultMessage: "Les seqüències del document",
    description:
      "Visita de l'edició: el pas de la llista de seqüències del menú, títol",
  },
  editSequencesBody: {
    id: "features.guidedTour.edit.sequences.body",
    defaultMessage:
      "Toca'n una per editar-la. El botó de tres punts de cada una li canvia l'estil o el nom, la duplica o l'elimina. Un document pot tenir fins a 20 seqüències.",
    description:
      "Visita de l'edició: el pas de la llista de seqüències del menú lateral",
  },
  editNameTitle: {
    id: "features.guidedTour.edit.name.title",
    defaultMessage: "El nom de la seqüència",
    description: "Visita de l'edició: el pas del nom de la seqüència, títol",
  },
  editNameBody: {
    id: "features.guidedTour.edit.name.body",
    defaultMessage:
      "Toca'l per canviar-lo. És el nom que surt al menú, i t'ajuda a trobar cada seqüència.",
    description: "Visita de l'edició: el pas del nom de la seqüència, a dalt",
  },
  editStyleTitle: {
    id: "features.guidedTour.edit.style.title",
    defaultMessage: "L'estil de la seqüència",
    description:
      "Visita de l'edició: el pas del botó d'estil (la paleta), títol",
  },
  editStyleBody: {
    id: "features.guidedTour.edit.style.body",
    defaultMessage:
      "La paleta obre la Galeria d'estils: hi tries com són les targetes d'aquesta seqüència, o en carregues un estil d'un fitxer.",
    description:
      "Visita de l'edició: el pas del botó d'estil. «Galeria d'estils» és el títol del diàleg que obre",
  },
  editAddTitle: {
    id: "features.guidedTour.edit.add.title",
    defaultMessage: "Afegir pictogrames",
    description:
      "Visita de l'edició: el pas de la barra de baix (la cerca i el botó +), títol",
  },
  editAddBody: {
    id: "features.guidedTour.edit.add.body",
    defaultMessage:
      "Escriu una paraula o una frase sencera a la Cerca màgica i en sortiran els pictogrames. El botó + afegeix un pictograma buit o una seqüència nova.",
    description:
      "Visita de l'edició: el pas de la barra de baix. «Cerca màgica» és el nom del camp de cerca",
  },
  editStatusTitle: {
    id: "features.guidedTour.edit.status.title",
    defaultMessage: "On és la teva feina",
    description:
      "Visita de l'edició: el pas del botó d'estat (on es desa la feina), títol",
  },
  editStatusBody: {
    id: "features.guidedTour.edit.status.body",
    defaultMessage:
      "Aquest botó et diu on es desa la feina i de quan és. Per guardar-la en un fitxer, al menú hi ha Descarrega.",
    description:
      "Visita de l'edició: el pas del botó d'estat. «Descarrega» és l'entrada del menú lateral",
  },
  editSwipeTitle: {
    id: "features.guidedTour.edit.swipe.title",
    defaultMessage: "Passa a la Vista lliscant",
    description:
      "Visita de l'edició, al mòbil: el pas de lliscar des de la vora, títol",
  },
  editSwipeBody: {
    id: "features.guidedTour.edit.swipe.body",
    defaultMessage:
      "Llisca el dit des de la vora dreta de la pantalla cap a l'esquerra i aniràs a la Vista. Des de la Vista, llisca des de la vora esquerra per tornar a l'Edició.",
    description:
      "Visita de l'edició, al mòbil: com es passa d'Edició a Vista lliscant des de la vora",
  },
  endTitle: {
    id: "features.guidedTour.end.title",
    defaultMessage: "Ja ho tens",
    description: "Darrer pas de les visites guiades, títol",
  },
  endBody: {
    id: "features.guidedTour.end.body",
    defaultMessage:
      "Aquesta visita la pots tornar a fer quan vulguis des del menú, a Visita guiada.",
    description:
      "Darrer pas de les visites guiades (al mòbil, i a la vista). «Visita guiada» és l'entrada del menú",
  },
  endBodyClassicEdit: {
    id: "features.guidedTour.end.bodyClassic.edit",
    defaultMessage:
      "Aquesta visita la pots tornar a fer quan vulguis des del menú, a Visita guiada. I si prefereixes l'edició d'abans, al menú hi ha Torna a l'edició d'abans.",
    description:
      "Darrer pas de la visita de l'edició a l'escriptori. «Visita guiada» i «Torna a l'edició d'abans» són entrades del menú",
  },
  viewWelcomeTitle: {
    id: "features.guidedTour.view.welcome.title",
    defaultMessage: "La Vista",
    description:
      "Visita de la vista, primer pas (al mig de la pantalla): títol",
  },
  viewWelcomeBody: {
    id: "features.guidedTour.view.welcome.body",
    defaultMessage:
      "Aquí prepares el document per imprimir-lo, desar-lo en PDF o mostrar-lo en una pantalla. Et fem una volta ràpida.",
    description: "Visita de la vista, primer pas: text",
  },
  viewPageTitle: {
    id: "features.guidedTour.view.page.title",
    defaultMessage: "Cada pàgina",
    description:
      "Visita de la vista: el pas de la capçalera de la pàgina, títol",
  },
  viewPageBody: {
    id: "features.guidedTour.view.page.body",
    defaultMessage:
      "A dalt de cada pàgina hi ha com es reparteix, el botó per afegir-hi seqüències i el menú de tres punts, amb les plantilles i les accions per duplicar o moure la pàgina.",
    description:
      "Visita de la vista: el pas de la capçalera de cada pàgina (la disposició, afegir i el menú de tres punts)",
  },
  viewSettingsTitle: {
    id: "features.guidedTour.view.settings.title",
    defaultMessage: "Els ajustos",
    description:
      "Visita de la vista: el pas dels ajustos (la columna o el panell de baix), títol",
  },
  viewSettingsBody: {
    id: "features.guidedTour.view.settings.body",
    defaultMessage:
      "La columna de la dreta té els ajustos del document, de la pàgina i del bloc que toques al full. A dalt et diu on ets, i la pestanya de la vora la plega.",
    description:
      "Visita de la vista, a l'escriptori: el pas de la columna d'ajustos de la dreta",
  },
  viewSettingsMobileBody: {
    id: "features.guidedTour.view.settingsMobile.body",
    defaultMessage:
      "Els ajustos són al panell de baix. Toca un bloc del full i el panell pujarà amb els seus ajustos; també el pots arrossegar amb el dit.",
    description:
      "Visita de la vista, al mòbil: el pas del panell d'ajustos de baix",
  },
  viewActionsTitle: {
    id: "features.guidedTour.view.actions.title",
    defaultMessage: "Imprimir i desar en PDF",
    description: "Visita de la vista: el pas d'imprimir i desar en PDF, títol",
  },
  viewActionsBody: {
    id: "features.guidedTour.view.actions.body",
    defaultMessage:
      "A la barra de baix hi ha Imprimir i Descarregar PDF, el botó per ajustar el full a l'amplada i l'interruptor per mostrar el document a pantalla completa.",
    description:
      "Visita de la vista, a l'escriptori: el pas de la barra de baix. «Imprimir» i «Descarregar PDF» són els noms dels botons",
  },
  viewActionsMobileBody: {
    id: "features.guidedTour.view.actionsMobile.body",
    defaultMessage:
      "Aquests dos botons imprimeixen el document i el desen en PDF.",
    description:
      "Visita de la vista, al mòbil: el pas dels botons d'imprimir i del PDF, a dalt",
  },
  viewSwipeTitle: {
    id: "features.guidedTour.view.swipe.title",
    defaultMessage: "Torna a l'Edició lliscant",
    description:
      "Visita de la vista, al mòbil: el pas de lliscar des de la vora, títol",
  },
  viewSwipeBody: {
    id: "features.guidedTour.view.swipe.body",
    defaultMessage:
      "Llisca el dit des de la vora esquerra de la pantalla cap a la dreta i tornaràs a l'Edició. Les pàgines del document es desplacen una sota l'altra.",
    description:
      "Visita de la vista, al mòbil: com es torna a l'Edició lliscant des de la vora",
  },
});

export default messages;
