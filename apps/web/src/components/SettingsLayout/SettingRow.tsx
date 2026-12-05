import {
  Box,
  FormLabel,
  Stack,
  SxProps,
  Theme,
  Typography,
} from "@mui/material";
import React from "react";
import { settingRowInline, settingControlWidth } from "./settingsLayout.styled";
import { cardTitle } from "../SettingsCards/SettingsCards.styled";
import { APP_CONTROL_SIZE } from "@/style/appShape";

/**
 * Com es dimensiona el control d'una fila:
 * - `sized` — slider, select, textfield: amplada acotada a 1/3; apila en mòbil.
 * - `wide` — grups de toggles: amplada lliure segons contingut; apila en mòbil.
 * - `compact` — switch, mostra de color: sempre en línia, també en mòbil
 *   (apilar-los només malgastaria alçada, mai els falta amplada).
 * - `block` — una graella d'opcions (les miniatures de les plantilles): el
 *   títol a dalt i el control a tota l'amplada, sempre apilats. Al costat del
 *   títol no hi cabria mai més d'una opció per fila.
 * - `wrap` — un grup de botons que va en línia si hi cap al costat del títol i,
 *   si no, en dues files de dos (la disposició de la pàgina). Aleshores el
 *   títol s'alinea a dalt, amb la primera fila.
 * - `fill` — un valor amb el seu botó (l'estil d'un bloc: el nom i la paleta):
 *   sempre en línia, i el control ocupa tot l'espai que deixa el títol i s'hi
 *   encongeix, perquè el text llarg es retalli amb «…».
 */
export type SettingControlVariant =
  | "sized"
  | "wide"
  | "compact"
  | "block"
  | "wrap"
  | "fill";

interface SettingRowProps {
  /** Títol de l'ajust: a l'esquerra en tauleta/escriptori, a dalt en mòbil. */
  title: React.ReactNode;
  /** Control de l'ajust. */
  children: React.ReactNode;
  /** id del títol, per associar-lo al control amb `aria-labelledby`. */
  labelId?: string;
  /** Dimensionat del control. Per defecte `sized`. */
  control?: SettingControlVariant;
  /**
   * Explicació visible **sota** la fila. Per al que l'usuari ha de llegir sense
   * haver de passar el ratolí per sobre: en tauleta no hi ha hover, i un tooltip
   * no el veu ningú que no el busqui.
   */
  helper?: React.ReactNode;
  /** id del text d'ajuda, per associar-lo al control amb `aria-describedby`. */
  helperId?: string;
}

// Mai per sota del contingut: sense això el grup de toggles es comprimeix
// contra el títol i les etiquetes llargues es parteixen en dues línies.
const wideControl: SxProps<Theme> = { flexShrink: 0, maxWidth: "100%" };

const controlStyles: Record<SettingControlVariant, SxProps<Theme>> = {
  sized: settingControlWidth,
  wide: wideControl,
  compact: wideControl,
  block: { width: "100%" },
  // Un grup de botons que, si no hi cap en línia, passa a dues files (la
  // disposició, `DispositionToggle`): pot encongir-se fins a dos botons
  wrap: {
    flexShrink: 1,
    minWidth: 2 * (APP_CONTROL_SIZE + 2),
    display: "flex",
    justifyContent: "flex-end",
  },
  fill: { flex: 1, minWidth: 0 },
};

// Amb `wrap`, el títol va a dalt (amb els botons de la primera fila, si en
// són dues), centrat amb una fila de botons
const wrapRow: SxProps<Theme> = {
  ...settingRowInline,
  alignItems: { xs: "flex-start", sm: "flex-start" },
  "& > legend": { paddingTop: { sm: "16px" } },
};

/**
 * Fila canònica d'un ajust individual segons l'estàndard de configuracions:
 * títol a l'esquerra i control a la dreta en tauleta/escriptori, apilats en mòbil.
 * És la única implementació d'aquest patró; no reescriure'l a mà enlloc.
 */
const SettingRow = ({
  title,
  children,
  labelId,
  control = "sized",
  helper,
  helperId,
}: SettingRowProps): React.ReactElement => {
  const row = (
    <Box
      sx={
        control === "compact" || control === "fill"
          ? { ...settingRowInline, flexDirection: "row", alignItems: "center" }
          : control === "block"
            ? {
                ...settingRowInline,
                flexDirection: "column",
                alignItems: "stretch",
              }
            : control === "wrap"
              ? wrapRow
              : settingRowInline
      }
    >
      <FormLabel component="legend" id={labelId} sx={cardTitle}>
        {title}
      </FormLabel>
      <Box sx={controlStyles[control]}>{children}</Box>
    </Box>
  );

  if (!helper) return row;

  // L'ajuda va enganxada a la seva fila, no al `gap` entre files: ha de llegir-se
  // com a part de l'ajust, no com un ajust nou
  return (
    <Stack direction="column">
      {row}
      <Typography id={helperId} variant="caption" color="text.secondary">
        {helper}
      </Typography>
    </Stack>
  );
};

export default SettingRow;
