import { defineMessage } from "react-intl";
import { SettingsCardLang } from "../../../types/sequence.lang";

export const settingsCardLang: SettingsCardLang = {
  messages: {
    skin: defineMessage({
      id: "settings.skins.label",
      defaultMessage: "Skin",
      description: "Setting skin label",
    }),
    textPosition: defineMessage({
      id: "settings.textPosition.label",
      defaultMessage: "Text Position",
      description: "Setting Text Position label",
    }),
    hair: defineMessage({
      id: "settings.hair.label",
      defaultMessage: "Hair",
      description: "Setting Hair label",
    }),
  },
  // Els tons de pell, de clar a fosc. Es diuen pel to i no per l'ètnia, com
  // els emojis d'Unicode; les claus són les d'ARASAAC i no es mostren
  skin: {
    white: {
      message: defineMessage({
        id: "settings.skins.white",
        defaultMessage: "Clara",
        description: "To de pell (el més clar), pel to i no per l'ètnia",
      }),
    },
    asian: {
      message: defineMessage({
        id: "settings.skins.asian",
        defaultMessage: "Clara mitjana",
        description: "To de pell (el segon més clar), pel to i no per l'ètnia",
      }),
    },
    aztec: {
      message: defineMessage({
        id: "settings.skins.aztec",
        defaultMessage: "Mitjana",
        description: "To de pell (el del mig), pel to i no per l'ètnia",
      }),
    },
    mulatto: {
      message: defineMessage({
        id: "settings.skins.mulatto",
        defaultMessage: "Fosca mitjana",
        description: "To de pell (el segon més fosc), pel to i no per l'ètnia",
      }),
    },
    black: {
      message: defineMessage({
        id: "settings.skins.black",
        defaultMessage: "Fosca",
        description: "To de pell (el més fosc), pel to i no per l'ètnia",
      }),
    },
  },
  textPosition: {
    top: {
      message: defineMessage({
        id: "settings.textPosition.top",
        defaultMessage: "Top",
        description: "Type of setting text position",
      }),
    },
    bottom: {
      message: defineMessage({
        id: "settings.textPosition.bottom",
        defaultMessage: "Bottom",
        description: "Type of setting text position",
      }),
    },
    none: {
      message: defineMessage({
        id: "settings.textPosition.none",
        defaultMessage: "None",
        description: "Type of setting text position",
      }),
    },
  },
  hair: {
    black: {
      message: defineMessage({
        id: "settings.hair.black",
        defaultMessage: "Black",
        description: "Type of setting text position",
      }),
    },
    blonde: {
      message: defineMessage({
        id: "settings.hair.blonde",
        defaultMessage: "Blonde",
        description: "Type of setting text position",
      }),
    },
    brown: {
      message: defineMessage({
        id: "settings.hair.brown",
        defaultMessage: "Brown",
        description: "Type of setting text position",
      }),
    },
    darkBrown: {
      message: defineMessage({
        id: "settings.hair.darkBrown",
        defaultMessage: "Dark Brown",
        description: "Type of setting text position",
      }),
    },
    darkGray: {
      message: defineMessage({
        id: "settings.hair.darkGray",
        defaultMessage: "Dark Gray",
        description: "Type of setting text position",
      }),
    },
    gray: {
      message: defineMessage({
        id: "settings.hair.gray",
        defaultMessage: "Gray",
        description: "Type of setting text position",
      }),
    },
    red: {
      message: defineMessage({
        id: "settings.hair.red",
        defaultMessage: "Red",
        description: "Type of setting text position",
      }),
    },
  },
};
