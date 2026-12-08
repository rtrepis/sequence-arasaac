import { MenuItem, Select, SelectChangeEvent, Slider } from "@mui/material";
import React from "react";
import { FormattedMessage } from "react-intl";
import { MdTableRows, MdViewColumn } from "react-icons/md";
import { MdScreenRotation } from "react-icons/md";
import {
  ViewSettings,
  SequenceDirection,
  PageOrientation,
  PageSize,
} from "@/types/ui";
import { PAGE_SIZES } from "@features/print/utils/pageFormat";
import StyledToggleButtonGroup from "@/style/StyledToggleButtonGroup";
import { SettingRow, IconToggleButton } from "@/components/SettingsLayout";
import messages from "./ViewSequencesSettings.lang";

// L'A4 i l'A3 es diuen igual a tots els idiomes; la resta de mides es tradueixen
const PAGE_SIZE_LABELS: Record<PageSize, React.ReactNode> = {
  A4: "A4",
  A3: "A3",
  LETTER: <FormattedMessage {...messages.pageSizeLetter} />,
  TABLOID: <FormattedMessage {...messages.pageSizeTabloid} />,
  FULLSCREEN: <FormattedMessage {...messages.fullScreen} />,
};

// Prefix dels ids dels títols de fila, per lligar-los als controls amb aria-labelledby
const GLOBAL_CONTROLS_LABEL_ID = "global-view-controls";

interface GlobalViewControlsProps {
  viewSettings: ViewSettings;
  pageSize: PageSize;
  sequenceCount: number;
  onPageSizeChange: (pageSize: PageSize) => void;
  onDirectionChange: (
    event: React.MouseEvent<HTMLElement>,
    newDirection: SequenceDirection | null,
  ) => void;
  onSequenceSpaceChange: (event: Event, value: number | number[]) => void;
  onOrientationChange?: (orientation: PageOrientation) => void;
  /** La fila de la mida del paper. A la columna de la vista és del nivell «Document» */
  showPaper?: boolean;
  /** La fila de la direcció. A la columna de la vista és del nivell «Pàgina» */
  showDirection?: boolean;
  /**
   * Si la mida de pàgina ofereix «Pantalla». Allà on el navegador no pot fer
   * la pantalla completa (l'iPhone) no l'ofereix, tret que el document ja la
   * porti (P2 de `docs/BACKLOG-ux.md`, F5a)
   */
  showScreen?: boolean;
  /**
   * Files que van després de l'orientació i abans de l'espai entre
   * seqüències i la direcció: la disposició, al panell de la configuració
   */
  afterOrientation?: React.ReactNode;
}

/**
 * Controls globals de visualització: format de pàgina, orientació, separació
 * entre seqüències i direcció. Només files d'ajust (`SettingRow`); qui el
 * consumeix decideix la secció que l'embolcalla i els botons d'acció.
 */
const GlobalViewControls = ({
  viewSettings,
  pageSize,
  sequenceCount,
  onPageSizeChange,
  onDirectionChange,
  onSequenceSpaceChange,
  onOrientationChange,
  showPaper = true,
  showDirection = true,
  showScreen = true,
  afterOrientation,
}: GlobalViewControlsProps): React.ReactElement => {
  const isFullscreen = pageSize === "FULLSCREEN";

  return (
    <>
      {/* La pantalla és una mida més, al costat dels papers (C30): el full
          pren la forma d'aquesta pantalla, per presentar el document i no per
          imprimir-lo. Llavors l'ajuda ho diu */}
      {showPaper && (
        <SettingRow
          title={<FormattedMessage {...messages.pageSize} />}
          labelId={`${GLOBAL_CONTROLS_LABEL_ID}-page-size`}
          helperId={`${GLOBAL_CONTROLS_LABEL_ID}-page-size-helper`}
          helper={
            isFullscreen ? (
              <FormattedMessage {...messages.fullScreenHelper} />
            ) : undefined
          }
        >
          {/* Sense InputLabel flotant: el títol de la fila ja fa d'etiqueta */}
          <Select<PageSize>
            value={pageSize}
            onChange={(event: SelectChangeEvent<PageSize>) =>
              onPageSizeChange(event.target.value as PageSize)
            }
            size="small"
            fullWidth
            labelId={`${GLOBAL_CONTROLS_LABEL_ID}-page-size`}
            inputProps={{
              "aria-describedby": isFullscreen
                ? `${GLOBAL_CONTROLS_LABEL_ID}-page-size-helper`
                : undefined,
            }}
          >
            {PAGE_SIZES.filter(
              (size) => size !== "FULLSCREEN" || showScreen || isFullscreen,
            ).map((size) => (
              <MenuItem key={size} value={size}>
                {PAGE_SIZE_LABELS[size]}
              </MenuItem>
            ))}
          </Select>
        </SettingRow>
      )}

      {/* Amb la pantalla, l'orientació és la de la pantalla */}
      {onOrientationChange && !isFullscreen && (
        <SettingRow
          title={<FormattedMessage {...messages.tooltipOrientation} />}
          control="wide"
        >
          <StyledToggleButtonGroup
            value={viewSettings.orientation}
            exclusive
            onChange={(_, val: PageOrientation | null) =>
              val && onOrientationChange(val)
            }
          >
            <IconToggleButton
              value="landscape"
              message={messages.tooltipOrientationLandscape}
            >
              <MdScreenRotation style={{ transform: "rotate(90deg)" }} />
            </IconToggleButton>
            <IconToggleButton
              value="portrait"
              message={messages.tooltipOrientationPortrait}
            >
              <MdScreenRotation />
            </IconToggleButton>
          </StyledToggleButtonGroup>
        </SettingRow>
      )}

      {afterOrientation}

      {sequenceCount > 1 && (
        <SettingRow
          title={<FormattedMessage {...messages.sequenceSpaceBetween} />}
          labelId={`${GLOBAL_CONTROLS_LABEL_ID}-sequence-space`}
        >
          <Slider
            aria-labelledby={`${GLOBAL_CONTROLS_LABEL_ID}-sequence-space`}
            name="sequenceSpaceBetween"
            step={0.5}
            min={0}
            max={10}
            value={viewSettings.sequenceSpaceBetween}
            valueLabelDisplay="auto"
            valueLabelFormat={(value: number) => parseFloat(value.toFixed(2))}
            onChange={onSequenceSpaceChange}
          />
        </SettingRow>
      )}

      {showDirection && (
        <SettingRow
          title={<FormattedMessage {...messages.direction} />}
          control="wide"
        >
          <StyledToggleButtonGroup
            value={viewSettings.direction}
            exclusive
            onChange={onDirectionChange}
          >
            <IconToggleButton
              value="row"
              message={messages.tooltipDirectionRow}
            >
              <MdTableRows />
            </IconToggleButton>
            <IconToggleButton
              value="column"
              message={messages.tooltipDirectionColumn}
            >
              <MdViewColumn />
            </IconToggleButton>
          </StyledToggleButtonGroup>
        </SettingRow>
      )}
    </>
  );
};

export default GlobalViewControls;
