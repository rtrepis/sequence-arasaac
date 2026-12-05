import { defineMessages } from "react-intl";

const messages = defineMessages({
  panelDescription: {
    id: "components.viewSettingsPanel.panelDescription",
    defaultMessage:
      "The page and pictogram arrangement that new documents and new pages start with.",
    description:
      "Text explicatiu del panell «Pàgina i distribució» de la configuració: aquests valors només els agafen els documents nous i les pàgines que s'hi afegeixen",
  },
  sectionPageFormat: {
    id: "components.viewSettingsPanel.sectionPageFormat",
    defaultMessage: "Page format",
    description: "Títol de la secció de format de pàgina al panell de vista",
  },
  sectionPictograms: {
    id: "components.viewSettingsPanel.sectionPictograms",
    defaultMessage: "Pictogram arrangement",
    description:
      "Títol de la secció de mida i alineació de pictogrames al panell de vista",
  },
  reset: {
    id: "components.viewSettingsPanel.reset",
    defaultMessage: "Restore the page and arrangement",
    description:
      "Botó del panell «Pàgina i distribució»: torna la pàgina i la distribució dels pictogrames dels documents nous als valors de fàbrica",
  },
  tooltipReset: {
    id: "components.viewSettingsPanel.tooltipReset",
    defaultMessage:
      "Return the page and pictogram arrangement for new documents to factory values",
    description:
      "Tooltip del botó «Restaura la pàgina i la distribució» del panell «Pàgina i distribució»",
  },
  dispositionHelp: {
    id: "components.viewSettingsPanel.dispositionHelp",
    defaultMessage:
      "How the first page of a new document starts, and the pages you add to it.",
    description:
      "Ajuda sota la fila «Disposició» del panell «Pàgina i distribució»: és la disposició (simple, columnes, files o lliure) de la primera pàgina dels documents nous i de les pàgines que s'hi afegeixen",
  },
  previewSequences: {
    id: "components.viewSettingsPanel.previewSequences",
    defaultMessage: "Sequences in the preview",
    description:
      "Nom accessible del grup de caselles, sota la mostra del panell «Pàgina i distribució», que mostren o amaguen cadascuna de les tres seqüències de la mostra (no es desa)",
  },
});

export default messages;
