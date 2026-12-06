import { defineMessages } from "react-intl";

const messages = defineMessages({
  limitReached: {
    id: "features.sequence.addSequence.limitReached",
    defaultMessage:
      "Aquest document ja té {max} seqüències, el màxim. Per continuar, descarrega'l i comença'n un de nou.",
    description:
      "Avís quan es vol afegir una seqüència a un document que ja en té el màxim (B45). No s'afegeix",
  },
  duplicated: {
    id: "features.sequence.addSequence.duplicated",
    defaultMessage: "S'ha duplicat «{name}».",
    description:
      "Confirmació després de «Duplica» al menú «⋯» d'una seqüència. {name} és el nom de la seqüència original",
  },
  copyName: {
    id: "features.sequence.addSequence.copyName",
    defaultMessage: "{name} (còpia)",
    description:
      "Nom de la seqüència que surt de duplicar-ne una. {name} és el nom de l'original",
  },
});

export default messages;
