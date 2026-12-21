// El text que el nivell proposa per a un pictograma. La paraula d'ARASAAC
// (`img.searched.word`) no canvia mai: el text es calcula cada vegada a partir
// d'ella i del nivell de la seqüència, com l'estil es resol a partir dels
// retocs. Un text escrit a mà (`pict.text`) sempre mana.
import {
  proposaText,
  type Lexic,
  type Proposta,
  type TipusArasaac,
} from "@sequence-arasaac/linguistics";
import type { TextLevel } from "@sequence-arasaac/shared-types";
import type { PictApiAra } from "@/types/sequence";

/** La categoria de Fitzgerald del pictograma, en el tipus que entén el motor. */
export const tipusOf = (
  category: PictApiAra["category"],
): TipusArasaac | undefined => {
  switch (category) {
    case "verb":
      return "verb";
    case "noun":
    case "properNoun":
      return "nom";
    case "descriptive":
    case "socialContent":
    case "miscellaneous":
      return "altre";
    default:
      // "none" o sense valor: no se sap, i el motor ho dedueix de la paraula
      return undefined;
  }
};

/** La proposta del motor per a una paraula i un nivell. */
export const proposalFor = (
  word: string,
  category: PictApiAra["category"],
  textLevel: TextLevel,
  lexic: Lexic,
): Proposta =>
  proposaText(
    word,
    {
      nivell: textLevel.level,
      persona: textLevel.person,
      temps: textLevel.tense,
      varietat: textLevel.variety,
      tipus: tipusOf(category),
    },
    lexic,
  );
