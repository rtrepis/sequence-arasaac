// El formulari del nivell del text: el nivell i, a les frases, qui ho fa,
// quan i la variant. Amb un exemple en directe («rentar-se les mans»), que es
// llegeix amb el lector de pantalla quan canvia. És el mateix a la preferència
// del panell d'usuari, al diàleg de la seqüència i a la columna de la vista.
import React from "react";
import { Link, MenuItem, Select, Stack, Typography } from "@mui/material";
import { FormattedMessage, useIntl } from "react-intl";
import type { MessageDescriptor } from "react-intl";
import type {
  TextLevel,
  TextLevelId,
  TextPerson,
  TextTense,
  TextVariety,
} from "@sequence-arasaac/shared-types";
import { SettingRow } from "@components/SettingsLayout";
import useLexic from "../../hooks/useLexic";
import { proposalFor } from "../../utils/generateText";
import messages from "../../textLevel.lang";

/** Els nivells que es poden triar: la lectura fàcil (N5) no es genera. */
const LEVELS: { value: TextLevelId; label: MessageDescriptor }[] = [
  { value: "N0", label: messages.levelN0 },
  { value: "N1", label: messages.levelN1 },
  { value: "N2", label: messages.levelN2 },
  { value: "N3", label: messages.levelN3 },
  { value: "N4", label: messages.levelN4 },
];

const PERSONS: { value: TextPerson; label: MessageDescriptor }[] = [
  { value: "1s", label: messages.person1s },
  { value: "2s", label: messages.person2s },
  { value: "3s", label: messages.person3s },
];

// El present no hi és: és la «Frase curta»
const TENSES: { value: TextTense; label: MessageDescriptor }[] = [
  { value: "perfet", label: messages.tensePerfet },
  { value: "perifrastic", label: messages.tensePerifrastic },
  { value: "futur", label: messages.tenseFutur },
];

const VARIETIES: { value: TextVariety; label: MessageDescriptor }[] = [
  { value: "central", label: messages.varietyCentral },
  { value: "valencia", label: messages.varietyValencia },
  { value: "balear", label: messages.varietyBalear },
];

/** Sense nivell: la paraula d'ARASAAC, com sempre. */
const NONE = "none";

/** La paraula de l'exemple: un verb pronominal amb complement. */
const EXAMPLE_WORD = "rentar-se les mans";

/** El que es proposa en triar un nivell, a partir del que ja hi havia. */
export const withLevel = (
  previous: TextLevel | null,
  level: TextLevelId,
): TextLevel => {
  if (level !== "N3" && level !== "N4") return { level };
  return {
    level,
    person: previous?.person ?? "1s",
    ...(level === "N4" && { tense: previous?.tense ?? "perfet" }),
    ...(previous?.variety && { variety: previous.variety }),
  };
};

interface TextLevelFieldsProps {
  value: TextLevel | null;
  onChange: (value: TextLevel | null) => void;
  /** Prefix dels ids, perquè dos formularis no se n'emportin els mateixos */
  idPrefix: string;
  /** L'ajuda de la fila del nivell; sense, la de sempre */
  helper?: React.ReactNode;
}

const TextLevelFields = ({
  value,
  onChange,
  idPrefix,
  helper,
}: TextLevelFieldsProps): React.ReactElement => {
  const intl = useIntl();
  const level = value?.level;
  const sentence = level === "N3" || level === "N4";
  const lexic = useLexic(value !== null && value.level !== "N0");

  const example = (): string => {
    if (!value) return intl.formatMessage(messages.exampleWord);
    if (value.level === "N0") return intl.formatMessage(messages.exampleNoText);
    if (!lexic) return intl.formatMessage(messages.exampleLoading);
    const { text } = proposalFor(EXAMPLE_WORD, "verb", value, lexic);
    return intl.formatMessage(messages.example, { text });
  };

  const ids = {
    level: `${idPrefix}-level`,
    example: `${idPrefix}-example`,
    person: `${idPrefix}-person`,
    tense: `${idPrefix}-tense`,
    variety: `${idPrefix}-variety`,
  };

  return (
    <Stack gap={1}>
      <SettingRow
        title={<FormattedMessage {...messages.level} />}
        labelId={ids.level}
        helperId={ids.example}
        helper={
          <>
            {/* L'exemple canvia amb el que es tria: es llegeix sol */}
            <span aria-live="polite">{example()}</span>{" "}
            {helper ?? <FormattedMessage {...messages.onlyCatalan} />}
          </>
        }
      >
        <Select<string>
          value={level ?? NONE}
          onChange={(event) => {
            const next = event.target.value;
            onChange(
              next === NONE ? null : withLevel(value, next as TextLevelId),
            );
          }}
          size="small"
          fullWidth
          labelId={ids.level}
          aria-describedby={ids.example}
        >
          <MenuItem value={NONE}>
            {intl.formatMessage(messages.levelNone)}
          </MenuItem>
          {LEVELS.map(({ value: option, label }) => (
            <MenuItem key={option} value={option}>
              {intl.formatMessage(label)}
            </MenuItem>
          ))}
        </Select>
      </SettingRow>

      {value && sentence && (
        <SettingRow
          title={<FormattedMessage {...messages.person} />}
          labelId={ids.person}
        >
          <Select<TextPerson>
            value={value.person ?? "1s"}
            onChange={(event) =>
              onChange({ ...value, person: event.target.value as TextPerson })
            }
            size="small"
            fullWidth
            labelId={ids.person}
          >
            {PERSONS.map(({ value: option, label }) => (
              <MenuItem key={option} value={option}>
                {intl.formatMessage(label)}
              </MenuItem>
            ))}
          </Select>
        </SettingRow>
      )}

      {value && level === "N4" && (
        <SettingRow
          title={<FormattedMessage {...messages.tense} />}
          labelId={ids.tense}
        >
          <Select<TextTense>
            value={value.tense ?? "perfet"}
            onChange={(event) =>
              onChange({ ...value, tense: event.target.value as TextTense })
            }
            size="small"
            fullWidth
            labelId={ids.tense}
          >
            {TENSES.map(({ value: option, label }) => (
              <MenuItem key={option} value={option}>
                {intl.formatMessage(label)}
              </MenuItem>
            ))}
          </Select>
        </SettingRow>
      )}

      {value && sentence && (
        <SettingRow
          title={<FormattedMessage {...messages.variety} />}
          labelId={ids.variety}
        >
          <Select<TextVariety>
            value={value.variety ?? "central"}
            onChange={(event) => {
              const variety = event.target.value as TextVariety;
              // El central és el valor per defecte: no s'escriu
              onChange({
                level: value.level,
                ...(value.person && { person: value.person }),
                ...(value.tense && { tense: value.tense }),
                ...(variety !== "central" && { variety }),
              });
            }}
            size="small"
            fullWidth
            labelId={ids.variety}
          >
            {VARIETIES.map(({ value: option, label }) => (
              <MenuItem key={option} value={option}>
                {intl.formatMessage(label)}
              </MenuItem>
            ))}
          </Select>
        </SettingRow>
      )}

      {/* L'atribució del diccionari de formes verbals (LGPL) */}
      {value && value.level !== "N0" && <TextLevelCredits />}
    </Stack>
  );
};

/** On es pot consultar el codi del lèxic i la seva llicència. */
export const LEXIC_SOURCE_URL =
  "https://github.com/rtrepis/sequence-arasaac/tree/master/packages/linguistics";

export const TextLevelCredits = (): React.ReactElement => (
  <Typography variant="caption" color="text.secondary">
    <Link
      href={LEXIC_SOURCE_URL}
      target="_blank"
      rel="noreferrer"
      // El verd no és mai color de text (`colors.md`)
      color="inherit"
    >
      <FormattedMessage {...messages.credits} />
    </Link>
  </Typography>
);

export default TextLevelFields;
