// La pestanya que obre i tanca el menú lateral (V1 de
// `docs/plans/PLA-vista-nova.md`): surt de la vora del menú com la pestanya
// d'una carpeta. Al mòbil, amb el menú tancat, és enganxada a la vora esquerra
// de la pantalla.
//
// La columna d'ajustos de la vista nova en fa servir una de mirall (`side="end"`):
// surt de la seva vora esquerra, i plegada queda a la vora dreta de la pantalla.
import React from "react";
import { ButtonBase, Tooltip } from "@mui/material";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import {
  APP_CONTROL_BORDER_WIDTH,
  APP_TOUCH_TARGET_MIN,
} from "@/style/appShape";
import { SIDEBAR_TAB_WIDTH, TOP_STRIP_HEIGHT } from "./sidebarLayout";

/** Distància de la pestanya a la part de dalt del menú */
const TAB_TOP = 12;

interface SidebarTabProps {
  /** Ja traduït: «Plega el menú» o «Desplega el menú» */
  label: string;
  /** La fletxa apunta cap a dins (plegar) o cap a fora (desplegar) */
  direction: "collapse" | "expand";
  onClick: () => void;
  /**
   * `attached`: dins del menú, sortint de la seva vora dreta. `edge`: sola, a
   * la vora esquerra de la pantalla (el mòbil amb el menú tancat)
   */
  placement: "attached" | "edge";
  /**
   * `start` (per defecte): el menú de l'esquerra. `end`: la columna de la
   * dreta, amb la pestanya i les fletxes en mirall
   */
  side?: "start" | "end";
  /** Per als tests: cada pestanya té el seu */
  testId?: string;
}

const SidebarTab = ({
  label,
  direction,
  onClick,
  placement,
  side = "start",
  testId = "sidebar-tab",
}: SidebarTabProps): React.ReactElement => {
  const isStart = side === "start";
  // La fletxa apunta cap a on anirà la vora: plegar el menú de l'esquerra és
  // anar cap a l'esquerra; plegar la columna de la dreta, cap a la dreta
  const pointsLeft = (direction === "collapse") === isStart;
  return (
    <Tooltip title={label} placement={isStart ? "right" : "left"}>
      <ButtonBase
        onClick={onClick}
        aria-label={label}
        data-testid={testId}
        sx={(theme) => ({
          ...(placement === "attached"
            ? {
                position: "absolute",
                top: TAB_TOP,
                [isStart ? "right" : "left"]: -SIDEBAR_TAB_WIDTH,
              }
            : {
                position: "fixed",
                top: TOP_STRIP_HEIGHT + TAB_TOP,
                [isStart ? "left" : "right"]: 0,
                zIndex: theme.zIndex.appBar,
              }),
          width: SIDEBAR_TAB_WIDTH,
          height: 48,
          bgcolor: "background.paper",
          color: "text.secondary",
          // La pestanya és del menú: la mateixa vora verda
          border: `${APP_CONTROL_BORDER_WIDTH}px solid`,
          [isStart ? "borderLeft" : "borderRight"]: 0,
          borderColor: "primary.main",
          borderRadius: isStart ? "0 12px 12px 0" : "12px 0 0 12px",
          fontSize: "1.25rem",
          // Opaca també amb el ratolí a sobre: sura damunt del contingut
          "&:hover": { color: "text.primary" },
          // La diana tàctil arriba als 44 px sense fer més ampla la pestanya
          "&::after": {
            content: '""',
            position: "absolute",
            top: 0,
            bottom: 0,
            [isStart ? "left" : "right"]: 0,
            width: APP_TOUCH_TARGET_MIN,
          },
          "@media print": { display: "none" },
        })}
      >
        {pointsLeft ? (
          <MdChevronLeft aria-hidden />
        ) : (
          <MdChevronRight aria-hidden />
        )}
      </ButtonBase>
    </Tooltip>
  );
};

export default SidebarTab;
