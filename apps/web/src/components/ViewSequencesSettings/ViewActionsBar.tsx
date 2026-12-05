// La barra de baix de la vista nova (fase 7 de `docs/plans/PLA-vista-nova.md`):
// les accions principals de la vista, al mig, entre el menú de l'esquerra i la
// columna d'ajustos de la dreta. És la germana de la barra de baix de l'edició
// (`EditBottomBar`): la mateixa alçada i la mateixa línia de dalt, que queda a
// l'alçada de la del peu del menú (`BOTTOM_BAR_HEIGHT`).
//
// Declara la seva alçada a `FloatingLayer`, com la de l'edició: el botó d'estat
// i els avisos s'hi posen a sobre, i el contingut en reserva l'alçada perquè el
// final del full no hi quedi a sota.
//
// No surt mai al paper.
import React, { useEffect, useId, useRef, useState } from "react";
import { Box, Stack } from "@mui/material";
import {
  setFloatingBase,
  setFloatingFloor,
  setFloatingInset,
} from "@components/FloatingLayer";
import {
  ASIDE_WIDTH_VARIABLE,
  SIDEBAR_WIDTH_VARIABLE,
} from "@components/AppNavigationDrawer/sidebarLayout";

interface ViewActionsBarProps {
  children: React.ReactNode;
}

const ViewActionsBar = ({
  children,
}: ViewActionsBarProps): React.ReactElement => {
  const layerId = `view-actions-bar-${useId()}`;
  const barRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  // L'alçada es mesura: en un idioma llarg, els botons poden fer dues files
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    const measure = () => setHeight(bar.getBoundingClientRect().height);
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (height === 0) return;
    setFloatingBase(layerId, height);
    setFloatingFloor(layerId, height);
    setFloatingInset(layerId, height);
  }, [layerId, height]);

  useEffect(
    () => () => {
      setFloatingBase(layerId, null);
      setFloatingFloor(layerId, null);
      setFloatingInset(layerId, null);
    },
    [layerId],
  );

  return (
    <Box
      ref={barRef}
      data-testid="view-actions-bar"
      sx={{
        position: "fixed",
        // Entre el menú de l'esquerra i la columna d'ajustos
        left: `var(${SIDEBAR_WIDTH_VARIABLE}, 0px)`,
        right: `var(${ASIDE_WIDTH_VARIABLE}, 0px)`,
        bottom: 0,
        zIndex: (theme) => theme.zIndex.appBar - 1,
        bgcolor: "background.default",
        borderTop: 1,
        borderColor: "divider",
        py: 1,
        px: 2,
        "@media print": { display: "none" },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        flexWrap="wrap"
        gap={1}
        sx={{ minHeight: 48 }}
      >
        {children}
      </Stack>
    </Box>
  );
};

export default ViewActionsBar;
