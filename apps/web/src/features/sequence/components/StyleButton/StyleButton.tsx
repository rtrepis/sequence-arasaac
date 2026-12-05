// El botó que obre la Galeria d'estils: la paleta, amb l'aspecte del control
// flotant de la casa i la seva mida (`APP_CONTROL_SIZE`, la mateixa del botó
// d'estat i dels toggles dels ajustos). És el de la capçalera de l'edició nova
// i el de la fila «Estil» de la columna de la vista: un sol botó per a la
// mateixa acció (`docs/plans/PLA-vista-nova.md`, V3).
//
// Si algun pictograma té retocs, porta la mateixa marca que la targeta.
import React from "react";
import { Box, IconButton, Tooltip } from "@mui/material";
import { MdOutlinePalette, MdTune } from "react-icons/md";
import { APP_CONTROL_SIZE } from "@/style/appShape";
import { floatingControlSx } from "@/style/floatingControl";
import { customizedMark } from "@features/sequence/components/PictEdit/PictEditModal.styled";

interface StyleButtonProps {
  /** Ja traduït: tooltip i nom accessible */
  label: string;
  onClick: () => void;
  /** Hi ha pictogrames retocats: la marca de la targeta */
  customized?: boolean;
  "aria-describedby"?: string;
  "data-testid"?: string;
}

const StyleButton = ({
  label,
  onClick,
  customized = false,
  "aria-describedby": describedBy,
  "data-testid": testId,
}: StyleButtonProps): React.ReactElement => (
  <Tooltip title={label} enterTouchDelay={0}>
    <IconButton
      aria-label={label}
      aria-haspopup="dialog"
      aria-describedby={describedBy}
      data-testid={testId}
      onClick={onClick}
      sx={[
        floatingControlSx(),
        {
          position: "relative",
          flexShrink: 0,
          width: APP_CONTROL_SIZE,
          height: APP_CONTROL_SIZE,
          fontSize: 26,
        },
      ]}
    >
      <MdOutlinePalette aria-hidden />
      {customized && (
        // La mateixa marca que la targeta: un sol símbol per a la mateixa cosa
        <Box
          aria-hidden
          data-testid="sequence-customized-mark"
          sx={{
            ...customizedMark,
            position: "absolute",
            right: 2,
            bottom: 2,
            width: 15,
            height: 15,
            fontSize: 9,
          }}
        >
          <MdTune />
        </Box>
      )}
    </IconButton>
  </Tooltip>
);

export default StyleButton;
