import { defineMessages } from "react-intl";

const messages = defineMessages({
  created: {
    id: "features.pictogram.sequenceLink.created",
    defaultMessage:
      "S'ha creat una seqüència de {count, plural, one {# pas} other {# passos}} des de l'enllaç. Revisa-la i desa-la quan vulguis.",
    description:
      "Confirmació quan s'obre l'edició amb un enllaç que porta passos (`?steps=`). No s'ha desat res: la persona revisa la seqüència i la desa ella",
  },
  notFound: {
    id: "features.pictogram.sequenceLink.notFound",
    defaultMessage:
      "No s'ha trobat cap pictograma per a: {steps}. Toca'n la targeta en blanc per triar-ne un.",
    description:
      "Va darrere de la confirmació quan algun pas de l'enllaç no té pictograma. {steps} és la llista dels passos, separats per comes",
  },
  truncated: {
    id: "features.pictogram.sequenceLink.truncated",
    defaultMessage:
      "L'enllaç en portava més de {max}: només s'han afegit els {max} primers.",
    description:
      "Va darrere de la confirmació quan l'enllaç porta més passos dels que s'hi admeten",
  },
  loading: {
    id: "features.pictogram.sequenceLink.loading",
    defaultMessage: "Buscant els pictogrames de l'enllaç…",
    description:
      "Missatge de progrés mentre es busquen a ARASAAC els pictogrames dels passos d'un enllaç",
  },
  empty: {
    id: "features.pictogram.sequenceLink.empty",
    defaultMessage:
      "L'enllaç no porta cap pas, i no s'ha afegit res a la seqüència.",
    description:
      "Avís quan s'obre l'edició amb un enllaç de passos buit (`?steps=` sense res)",
  },
});

export default messages;
