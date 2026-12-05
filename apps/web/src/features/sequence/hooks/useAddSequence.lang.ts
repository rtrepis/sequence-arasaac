import { defineMessages } from "react-intl";

const messages = defineMessages({
  limitReached: {
    id: "features.sequence.addSequence.limitReached",
    defaultMessage:
      "Aquest document ja té {max} seqüències, el màxim. Per continuar, descarrega'l i comença'n un de nou.",
    description:
      "Avís quan es vol afegir una seqüència a un document que ja en té el màxim (B45). No s'afegeix",
  },
});

export default messages;
