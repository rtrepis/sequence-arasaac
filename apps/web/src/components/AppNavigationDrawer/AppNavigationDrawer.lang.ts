import { defineMessages } from "react-intl";

// Traduccions del menú lateral (AppShell, LogoMenu i NewsNavBar)
const messages = defineMessages({
  sidebar: {
    id: "components.appNavigationDrawer.sidebar",
    defaultMessage: "Menú",
    description:
      "Nom accessible del menú lateral de l'app (navegació, document i seqüències)",
  },
  collapse: {
    id: "components.appNavigationDrawer.collapse",
    defaultMessage: "Plega el menú",
    description:
      "Botó de dalt del menú lateral obert, a l'escriptori: el deixa en una tira d'icones",
  },
  expand: {
    id: "components.appNavigationDrawer.expand",
    defaultMessage: "Desplega el menú",
    description:
      "Botó de dalt de la tira d'icones del menú lateral: mostra el menú sencer, amb el text i les seqüències",
  },
  welcome: {
    id: "components.appNavigationDrawer.welcome",
    defaultMessage: "Inici",
    description: "Ítem de navegació a la pàgina de benvinguda",
  },
  news: {
    id: "components.appNavigationDrawer.news",
    defaultMessage: "Novetats",
    description: "Ítem de navegació a la llista de novetats",
  },
  help: {
    id: "components.appNavigationDrawer.help",
    defaultMessage: "Ajuda",
    description:
      "Ítem de navegació a la pàgina d'ajuda (la guia d'ús i les preguntes freqüents)",
  },
  download: {
    id: "components.appNavigationDrawer.download",
    defaultMessage: "Descarrega",
    description: "Ítem per descarregar la seqüència com a fitxer",
  },
  load: {
    id: "components.appNavigationDrawer.load",
    defaultMessage: "Carrega",
    description: "Ítem per carregar una seqüència des d'un fitxer",
  },
  admin: {
    id: "components.appNavigationDrawer.admin",
    defaultMessage: "Administració",
    description: "Ítem d'accés al panell d'administració (només per a admins)",
  },
  logoutConfirmTitle: {
    id: "components.appNavigationDrawer.logoutConfirmTitle",
    defaultMessage: "Tanques la sessió?",
    description:
      "Títol de la confirmació de tancar sessió amb feina sense còpia",
  },
  logoutConfirmBody: {
    id: "components.appNavigationDrawer.logoutConfirmBody",
    defaultMessage:
      "En sortir també es tanca el document, i el que hi ha a pantalla no és desat al núvol: es perd.",
    description: "Cos de la confirmació de tancar sessió amb feina sense còpia",
  },
  logoutSaveFirst: {
    id: "components.appNavigationDrawer.logoutSaveFirst",
    defaultMessage: "Desa al núvol abans",
    description: "Botó per desar la feina al núvol abans de tancar la sessió",
  },
  logoutDocumentClosed: {
    id: "components.appNavigationDrawer.logoutDocumentClosed",
    defaultMessage:
      "Sessió tancada. El document també s'ha tancat: no es queda en aquest dispositiu.",
    description: "Confirmació de tancar sessió quan hi havia un document obert",
  },
});

export default messages;
