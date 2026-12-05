import { defineMessages } from "react-intl";

// Textos de la llista de seqüències del menú lateral
const messages = defineMessages({
  title: {
    id: "features.sequence.navList.title",
    defaultMessage: "Seqüències",
    description:
      "Títol de la secció del menú lateral amb les seqüències del document obert",
  },
  titleCount: {
    id: "features.sequence.navList.titleCount",
    defaultMessage: "Seqüències · {count} de {max}",
    description:
      "Títol de la llista de seqüències del menú lateral quan el document s'acosta al màxim (B45): quantes en té i quantes en pot tenir",
  },
  listLabel: {
    id: "features.sequence.navList.listLabel",
    defaultMessage: "Seqüències del document",
    description:
      "Nom accessible de la llista de seqüències del menú lateral: triar-ne una l'obre a l'edició",
  },
  pictogramCount: {
    id: "features.sequence.navList.pictogramCount",
    defaultMessage:
      "{count, plural, =0 {Sense pictogrames} one {# pictograma} other {# pictogrames}}",
    description:
      "Segona línia de cada seqüència a la llista del menú lateral: quants pictogrames té",
  },
});

export default messages;
