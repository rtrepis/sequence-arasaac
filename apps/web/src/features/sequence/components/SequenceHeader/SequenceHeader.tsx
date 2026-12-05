// La capçalera de la seqüència oberta a l'edició (pla dels estils, pas 5; D13,
// D16, D21 i D23; `docs/plans/PLA-vista-nova.md`, fase 3): el nom i l'estil.
//
// - **El nom** és per a qui edita i no s'imprimeix; sense, «Seqüència _N_». Es
//   canvia tocant-lo (el llapis).
// - **L'estil**, a la dreta: el botó de la paleta, amb l'aspecte del control
//   flotant de la casa i l'alçada d'un botó de confirmació (V3). Obre la
//   Galeria d'estils. Si algun pictograma té retocs, porta la **mateixa marca**
//   que la targeta, i el nom accessible diu «Personalitzat» i l'estil de base
//   (fonament 03, §6).
//
// La resta d'accions de la seqüència (reanomenar, restablir, treure) són al
// «⋯» de cada seqüència del menú lateral (`SequenceActionsMenu`).
//
// Ni la marca ni el nom no surten mai a la vista, la impressió ni el PDF: la
// capçalera és només de l'edició.
import React, { useState } from "react";
import {
  Box,
  ButtonBase,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { MdEdit, MdOutlinePalette, MdTune } from "react-icons/md";
import { useIntl } from "react-intl";
import { APP_TOUCH_TARGET_MIN } from "@/style/appShape";
import { floatingControlSx } from "@/style/floatingControl";
import { customizedMark } from "@features/sequence/components/PictEdit/PictEditModal.styled";
import StyleGallery from "@features/sequence/components/StyleGallery/StyleGallery";
import RenameSequenceDialog from "@features/sequence/components/SequenceActions/RenameSequenceDialog";
import useSequenceStyleInfo from "@features/sequence/components/SequenceActions/useSequenceStyleInfo";
import messages from "./SequenceHeader.lang";

/**
 * El botó d'estil fa l'alçada de la diana tàctil i l'amplada mínima d'un botó
 * de MUI: tan gran com un botó de confirmació (V3)
 */
const STYLE_BUTTON_WIDTH = 64;

interface SequenceHeaderProps {
  /** La clau de la seqüència oberta */
  sequenceKey: number;
  /** La capçalera de l'edició nova (pas 8), arran de la graella */
  compact?: boolean;
}

const SequenceHeader = ({
  sequenceKey,
  compact = false,
}: SequenceHeaderProps): React.ReactElement => {
  const intl = useIntl();
  const { name, customized, styleLabel } = useSequenceStyleInfo(sequenceKey);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);

  const renameLabel = intl.formatMessage(messages.rename);

  return (
    <Box
      component="header"
      data-testid="sequence-header"
      sx={{ px: compact ? 0 : 1, py: 0.5, "@media print": { display: "none" } }}
    >
      <Stack direction="row" alignItems="center" gap={1}>
        {/* El nom, que es canvia tocant-lo */}
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Tooltip title={renameLabel}>
            <ButtonBase
              onClick={() => setRenaming(true)}
              aria-label={`${name}. ${renameLabel}`}
              sx={{
                maxWidth: "100%",
                minHeight: APP_TOUCH_TARGET_MIN,
                px: 0.5,
                gap: 0.5,
                borderRadius: 1,
                justifyContent: "flex-start",
              }}
            >
              <Typography
                component="h2"
                variant="h6"
                noWrap
                sx={{ minWidth: 0 }}
              >
                {name}
              </Typography>
              <MdEdit aria-hidden size={18} style={{ flexShrink: 0 }} />
            </ButtonBase>
          </Tooltip>
        </Box>

        {/* L'estil, a la dreta, amb l'aspecte del control flotant (V3). El
            nom de l'estil, al tooltip i al nom accessible: a les targetes ja
            es veu aplicat */}
        <Tooltip title={styleLabel} enterTouchDelay={0}>
          <IconButton
            aria-label={styleLabel}
            aria-haspopup="dialog"
            data-testid="sequence-style"
            onClick={() => setGalleryOpen(true)}
            sx={[
              floatingControlSx(),
              {
                position: "relative",
                flexShrink: 0,
                width: STYLE_BUTTON_WIDTH,
                height: APP_TOUCH_TARGET_MIN,
                fontSize: 26,
              },
            ]}
          >
            <MdOutlinePalette aria-hidden />
            {customized && (
              // La mateixa marca que la targeta: un sol símbol per a la
              // mateixa cosa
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
      </Stack>

      {galleryOpen && (
        <StyleGallery
          open
          onClose={() => setGalleryOpen(false)}
          target={{ kind: "sequence", sequenceKey, name }}
        />
      )}

      <RenameSequenceDialog
        sequenceKey={sequenceKey}
        open={renaming}
        onClose={() => setRenaming(false)}
      />
    </Box>
  );
};

export default SequenceHeader;
