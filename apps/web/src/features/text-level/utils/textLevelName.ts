import type { MessageDescriptor } from "react-intl";
import type { TextLevel, TextLevelId } from "@sequence-arasaac/shared-types";
import messages from "../textLevel.lang";

const LEVEL_NAME: Record<TextLevelId, MessageDescriptor> = {
  N0: messages.levelN0,
  N1: messages.levelN1,
  N2: messages.levelN2,
  N3: messages.levelN3,
  N4: messages.levelN4,
  // No es pot triar a l'app, però un fitxer el pot portar
  N5: messages.levelN5,
};

/** El nom del nivell, per dir-lo al «⋯» i a la columna de la vista. */
export const textLevelNameMessage = (
  textLevel: TextLevel | null | undefined,
): MessageDescriptor =>
  textLevel ? LEVEL_NAME[textLevel.level] : messages.levelNone;

/** Dos nivells diuen el mateix (els valors per defecte compten com a absents). */
export const sameTextLevel = (
  a: TextLevel | null | undefined,
  b: TextLevel | null | undefined,
): boolean => {
  if (!a || !b) return !a && !b;
  return (
    a.level === b.level &&
    (a.person ?? "1s") === (b.person ?? "1s") &&
    (a.tense ?? "perfet") === (b.tense ?? "perfet") &&
    (a.variety ?? "central") === (b.variety ?? "central")
  );
};
