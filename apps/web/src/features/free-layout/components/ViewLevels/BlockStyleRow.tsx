// La fila «Estil» del nivell «Bloc» de la columna de la vista (pla dels
// estils, pas 6; fonament 03, §5 i §6).
//
// - El nom de l'estil que pinta el bloc: el seu reassignat, o el de la
//   seqüència. Si algun pictograma de la seqüència té retocs, «Personalitzat»,
//   amb la mateixa marca que la targeta i una ajuda amb l'estil de base (D13).
// - Si el bloc té un estil **reassignat**, una marca de «reassignat» (una altra
//   forma) i el botó «Torna a l'estil de la seqüència» (D14). Totes dues marques
//   poden sortir alhora.
// - La paleta (`StyleButton`, la mateixa de la capçalera de l'edició), al
//   costat del nom, obre la Galeria d'estils per a aquest bloc (D12): el mateix
//   que «Tria un estil…» del menú «⋯» del bloc. Només canvia aquest bloc, en
//   aquesta pàgina: la seqüència i els seus altres blocs no es toquen.
// - El nom, retallat amb «…» si no hi cap; i el que expliquen les marques, en
//   text de lectura sota la fila.
//
// La columna no surt mai al paper ni a la pantalla completa: les marques
// tampoc.
import React, { useState } from "react";
import { Box, Stack, Tooltip, Typography } from "@mui/material";
import { MdOutlinePalette, MdTune } from "react-icons/md";
import { TbArrowBackUp } from "react-icons/tb";
import { useIntl } from "react-intl";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import type { SequencePlacement } from "@/types/document";
import { APP_TOUCH_TARGET_MIN } from "@/style/appShape";
import StyledButton from "@/style/StyledButton";
import { SettingRow } from "@/components/SettingsLayout";
import { namedStyleOf } from "@features/sequence/style/namedStyle";
import {
  chooseBlockStyleThunk,
  retouchedCountOf,
} from "@features/sequence/store/sequenceStyleThunks";
import {
  customizedMark,
  reassignedMark,
} from "@features/sequence/components/PictEdit/PictEditModal.styled";
import StyleButton from "@features/sequence/components/StyleButton/StyleButton";
import StyleGallery from "@features/sequence/components/StyleGallery/StyleGallery";
import galleryMessages from "@features/sequence/components/StyleGallery/StyleGallery.lang";
import headerMessages from "@features/sequence/components/SequenceHeader/SequenceHeader.lang";
import messages from "./ViewLevels.lang";

const LABEL_ID = "view-level-block-style";

interface BlockStyleRowProps {
  placement: SequencePlacement;
  /** El nom del bloc (el de la seqüència) */
  name: string;
}

const BlockStyleRow = ({
  placement,
  name,
}: BlockStyleRowProps): React.ReactElement => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const [galleryOpen, setGalleryOpen] = useState(false);

  const { sequenceKey } = placement;
  const styles = useAppSelector((state) => state.document.styles);
  const documentStyleName = useAppSelector((state) => state.document.styleName);
  const sequenceStyleName = useAppSelector(
    (state) =>
      namedStyleOf(
        state.document.styles,
        state.document.sequenceStyleIds?.[sequenceKey],
      )?.name,
  );
  const retouched = useAppSelector((state) =>
    retouchedCountOf(state.document, sequenceKey),
  );

  const reassigned = namedStyleOf(styles, placement.styleId);
  // L'estil de la seqüència: el seu, o el del document (que pot no tenir nom)
  const sequenceName =
    sequenceStyleName ??
    documentStyleName ??
    intl.formatMessage(galleryMessages.documentStyle);
  const baseName = reassigned?.name ?? sequenceName;
  const customized = retouched > 0;
  const customizedHelp = intl.formatMessage(headerMessages.customizedHelp, {
    name: baseName,
    count: retouched,
  });
  const reassignedLabel = intl.formatMessage(messages.blockStyleReassigned, {
    name: sequenceName,
  });

  // Les marques, a mida de lectura: les de la targeta (15 px) aquí no es
  // veien
  const markSize = { width: 24, height: 24, fontSize: 16, flexShrink: 0 };
  // El que explica l'estil, en text que es llegeix: el que fa el bloc
  // reassignat i què vol dir «Personalitzat»
  const explanations = [
    ...(reassigned ? [reassignedLabel] : []),
    ...(customized ? [customizedHelp] : []),
  ];

  return (
    <Stack gap={1}>
      <SettingRow
        title={intl.formatMessage(messages.blockStyle)}
        labelId={`${LABEL_ID}-title`}
        control="fill"
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="flex-end"
          gap={1}
          aria-labelledby={`${LABEL_ID}-title`}
          role="group"
        >
          {/* El valor, no un títol: sense la negreta de la fila. Si no hi
              cap, es retalla amb «…» i el nom sencer és al tooltip */}
          <Tooltip title={customized ? customizedHelp : baseName}>
            <Typography
              data-testid="block-style-name"
              fontWeight="normal"
              noWrap
              sx={{ minWidth: 0 }}
            >
              {customized
                ? intl.formatMessage(headerMessages.customized)
                : baseName}
            </Typography>
          </Tooltip>
          {customized && (
            // La mateixa marca que la targeta (D13)
            <Box aria-hidden sx={{ ...customizedMark, ...markSize }}>
              <MdTune />
            </Box>
          )}
          {reassigned && (
            <Box
              role="img"
              aria-label={reassignedLabel}
              data-testid="reassigned-mark"
              sx={{ ...reassignedMark, ...markSize }}
            >
              <MdOutlinePalette aria-hidden />
            </Box>
          )}
          {/* El mateix botó que la capçalera de l'edició */}
          <StyleButton
            label={intl.formatMessage(messages.blockStyleChange)}
            onClick={() => setGalleryOpen(true)}
            aria-describedby={
              explanations.length > 0 ? `${LABEL_ID}-helper` : undefined
            }
          />
        </Stack>
      </SettingRow>
      {explanations.length > 0 && (
        <Typography id={`${LABEL_ID}-helper`} variant="body2">
          {explanations.join(" ")}
        </Typography>
      )}
      {reassigned && (
        <StyledButton
          color="inherit"
          startIcon={<TbArrowBackUp aria-hidden />}
          onClick={() =>
            dispatch(
              chooseBlockStyleThunk(placement.id, { name: sequenceName }),
            )
          }
          sx={{ minHeight: APP_TOUCH_TARGET_MIN, alignSelf: "flex-start" }}
        >
          {intl.formatMessage(messages.blockStyleBackToSequence)}
        </StyledButton>
      )}

      {galleryOpen && (
        <StyleGallery
          open
          onClose={() => setGalleryOpen(false)}
          target={{
            kind: "block",
            placementId: placement.id,
            sequenceKey,
            name,
          }}
        />
      )}
    </Stack>
  );
};

export default BlockStyleRow;
