import { defineMessages } from "react-intl";

const messages = defineMessages({
  cardTitle: {
    id: "components.settingCardSearchOrder.cardTitle",
    defaultMessage: "Search order",
    description:
      "Títol de l'ajust que tria quins pictogrames surten primer en cercar",
  },
  ariaLabel: {
    id: "components.settingCardSearchOrder.ariaLabel",
    defaultMessage: "Which pictograms come first when searching",
    description: "Aria label del grup de botons de l'ordre de la cerca",
  },
  arasaac: {
    id: "components.settingCardSearchOrder.arasaac",
    defaultMessage: "ARASAAC",
    description:
      "Opció: l'ordre en què ARASAAC dona els pictogrames, sense tocar-lo",
  },
  schematicFirst: {
    id: "components.settingCardSearchOrder.schematicFirst",
    defaultMessage: "Schematic",
    description:
      "Opció: primer els pictogrames esquemàtics d'ARASAAC. Ha de ser curt: va sota una icona",
  },
  schematicLast: {
    id: "components.settingCardSearchOrder.schematicLast",
    defaultMessage: "Non-schematic",
    description:
      "Opció: primer els pictogrames que no són esquemàtics. Ha de ser curt: va sota una icona",
  },
  helperArasaac: {
    id: "components.settingCardSearchOrder.helperArasaac",
    defaultMessage: "Pictograms appear in the order ARASAAC gives them.",
    description: "Explicació de l'opció «ARASAAC» de l'ordre de la cerca",
  },
  helperSchematicFirst: {
    id: "components.settingCardSearchOrder.helperSchematicFirst",
    defaultMessage:
      "Schematic pictograms first, then the rest. Within each group, the ARASAAC order.",
    description: "Explicació de l'opció «Esquemàtics» de l'ordre de la cerca",
  },
  helperSchematicLast: {
    id: "components.settingCardSearchOrder.helperSchematicLast",
    defaultMessage:
      "Non-schematic pictograms first, then the schematic ones. Within each group, the ARASAAC order.",
    description:
      "Explicació de l'opció «No esquemàtics» de l'ordre de la cerca",
  },
});

export default messages;
