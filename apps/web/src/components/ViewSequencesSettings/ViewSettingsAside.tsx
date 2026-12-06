// La columna d'ajustos de la vista nova (fase 7 de `docs/plans/PLA-vista-nova.md`):
// el mirall del menú lateral de l'esquerra. Fa tota l'alçada per sota de la
// franja verda, té el fons de la zona de configuració, una vora verda cap al
// full i la seva pestanya per plegar-la i desplegar-la.
//
// - **Escriptori**: fixa. Desplegada, el contingut s'hi aparta (`AppShell` en
//   llegeix l'amplada a `ASIDE_WIDTH_VARIABLE`).
// - **Tauleta**: per sobre del full, i comença plegada: no hi ha amplada per a
//   tot.
//
// Plegada, només en queda la pestanya, a la vora dreta de la pantalla. La
// columna continua muntada: cada nivell es retroba com s'havia deixat.
//
// La vista vella i el mòbil no la fan servir: la vella té la seva columna al
// costat del full, i el mòbil, el panell de baix.
import React, { useLayoutEffect } from "react";
import { Box } from "@mui/material";
import { APP_CONTROL_BORDER_WIDTH } from "@/style/appShape";
import SidebarTab from "@components/AppNavigationDrawer/SidebarTab";
import {
  ASIDE_WIDTH_VARIABLE,
  TOP_STRIP_HEIGHT,
} from "@components/AppNavigationDrawer/sidebarLayout";
import { VIEW_SETTINGS_COLUMN_WIDTH } from "./ViewSequenceSettings.styled";

/** L'aire de dins de la columna, a cada costat, en px */
const ASIDE_PADDING = 12;

/** Amplada de la columna desplegada, vora inclosa, en px */
export const VIEW_ASIDE_WIDTH =
  VIEW_SETTINGS_COLUMN_WIDTH + 2 * ASIDE_PADDING + APP_CONTROL_BORDER_WIDTH;

interface ViewSettingsAsideProps {
  /** L'`id` de la zona dels ajustos: la pestanya hi apunta */
  id: string;
  open: boolean;
  onToggle: () => void;
  /** Per sobre del full (la tauleta) en comptes d'apartar-lo */
  overlay: boolean;
  /** Ja traduïts: «Amaga…» i «Mostra els ajustos de la vista» */
  hideLabel: string;
  showLabel: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  /**
   * El que va a dalt i no es desplaça (les molles): fora de la zona que es
   * desplaça, perquè els ajustos no s'hi vegin passar per sobre
   */
  header?: React.ReactNode;
  children: React.ReactNode;
}

const ViewSettingsAside = ({
  id,
  open,
  onToggle,
  overlay,
  hideLabel,
  showLabel,
  onKeyDown,
  header,
  children,
}: ViewSettingsAsideProps): React.ReactElement => {
  // Només aparta el contingut la columna fixa i desplegada
  const reserved = open && !overlay ? VIEW_ASIDE_WIDTH : 0;
  // Abans de pintar (i abans que la vista mesuri l'espai del full): amb un
  // efecte normal, el full es mesurava sense la columna i es tornava a pintar
  useLayoutEffect(() => {
    const root = document.documentElement.style;
    root.setProperty(ASIDE_WIDTH_VARIABLE, `${reserved}px`);
    return () => {
      root.removeProperty(ASIDE_WIDTH_VARIABLE);
    };
  }, [reserved]);

  return (
    <>
      <Box
        component="aside"
        data-testid="view-settings-aside"
        sx={(theme) => ({
          position: "fixed",
          top: TOP_STRIP_HEIGHT,
          bottom: 0,
          right: 0,
          width: VIEW_ASIDE_WIDTH,
          boxSizing: "border-box",
          display: open ? "flex" : "none",
          flexDirection: "column",
          bgcolor: "background.paper",
          // La mateixa vora verda que el menú de l'esquerra, cap al full
          borderLeft: `${APP_CONTROL_BORDER_WIDTH}px solid`,
          borderLeftColor: "primary.main",
          zIndex: overlay ? theme.zIndex.drawer : theme.zIndex.appBar - 1,
          ...(overlay && { boxShadow: theme.shadows[8] }),
          "@media print": { display: "none" },
        })}
      >
        <SidebarTab
          placement="attached"
          side="end"
          direction="collapse"
          label={hideLabel}
          onClick={onToggle}
          testId="view-settings-tab"
        />
        {/* La capçalera, de la línia de dalt fins a la vora dels ajustos: el
            seu fons és el de la columna, i res no hi passa per sota */}
        {header && (
          <Box
            sx={{
              flexShrink: 0,
              px: `${ASIDE_PADDING}px`,
              py: 1,
              borderBottom: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            {header}
          </Box>
        )}
        <Box
          id={id}
          onKeyDown={onKeyDown}
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            p: `${ASIDE_PADDING}px`,
          }}
        >
          {children}
        </Box>
      </Box>
      {!open && (
        <SidebarTab
          placement="edge"
          side="end"
          direction="expand"
          label={showLabel}
          onClick={onToggle}
          testId="view-settings-tab"
        />
      )}
    </>
  );
};

export default ViewSettingsAside;
