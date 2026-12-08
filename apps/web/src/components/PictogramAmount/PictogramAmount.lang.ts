import { defineMessages } from "react-intl";

const messages = defineMessages({
  amount: {
    id: "components.pictogramAmount",
    defaultMessage: "Pictograms:",
    description: "Amount Pictogram",
  },
  add: {
    id: "components.pictogramAmount.add.label",
    defaultMessage: "Afegeix un pictograma buit",
    description: "Add a pictogram to the amounts",
  },

  subtract: {
    id: "components.pictogramAmount.Subtract.label",
    defaultMessage: "Elimina l'últim pictograma",
    description: "Subtract a pictogram from the amounts",
  },
  helperText: {
    id: "components.pictogramAmount.helperText",
    defaultMessage:
      "Insert or extract a pictogram at the end of the sequence. You will find more functions with the right mouse button or long press on mobiles.",
    description: "Helper text amount pictograms",
  },
  info: {
    id: "components.pictogramAmount.info",
    defaultMessage: "Mostra més informació",
    description: "Toggle view or not more info",
  },
});

export default messages;
