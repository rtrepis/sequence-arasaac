import { defineMessages } from "react-intl";

const messages = defineMessages({
  search: {
    id: "components.pictogramSearch.label",
    defaultMessage: "Cerca",
    description: "search pictograms",
  },
  helperText: {
    id: "components.pictogramSearch.helperText",
    defaultMessage: "Pictogram search engine",
    description: "helper text",
  },
  pictogram: {
    id: "components.pictogramSearch.pictogram",
    defaultMessage: "Pictogram",
    description: "Pictogram",
  },
  alert: {
    id: "components.pictogramSearch.alert",
    defaultMessage: "No pictogram found with this word - Try another word!",
    description: "Search pictogram not founded results",
  },
  empty: {
    id: "components.pictogramSearch.empty",
    defaultMessage: "Empty",
    description: "Empty pictogram",
  },
  plus: {
    id: "components.pictogramSearch.plus",
    defaultMessage: "Mostra més pictogrames",
    description: "Plus pictograms",
  },
  minus: {
    id: "components.pictogramSearch.minus",
    defaultMessage: "Mostra'n menys",
    description: "Minus pictograms",
  },
});

export default messages;
