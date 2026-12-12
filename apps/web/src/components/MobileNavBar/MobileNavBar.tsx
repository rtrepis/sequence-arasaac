// La barra de baix del mòbil, a l'edició i a la vista: els dos destins (Edició
// i Vista) a l'abast del polze i, a la dreta, el botó d'estat del document, que
// al mòbil viu aquí i no sura al racó.
//
// És fixa a baix de tot. La cerca de l'edició (`EditBottomBar`) i el panell
// d'ajustos de la vista (`AppBottomSheet`) s'hi posen a sobre: `AppShell` en
// mesura l'alçada i la passa amb `BottomNavHeightContext` i
// `BOTTOM_NAV_HEIGHT_VARIABLE`. Amb el teclat virtual obert (Safari d'iOS), el
// teclat la tapa i el que hi ha a sobre puja amb el teclat.
//
// No sap res del document: el botó d'estat li arriba de fora (`end`), perquè
// les dependències van en un sol sentit (`pages` → `features` → `components`).
//
// No surt mai al paper: la impressió només pinta el full (`usePrintSheet`).
import React, { forwardRef } from "react";
import { alpha, Box, ButtonBase, Stack } from "@mui/material";
import { AiOutlineEdit, AiOutlineEye } from "react-icons/ai";
import { useIntl } from "react-intl";
import { Link, useLocation, useParams } from "react-router-dom";
import navigationMessages from "@shared/messages/navigation.lang";
import {
  APP_CONTROL_BORDER_WIDTH,
  APP_CORNER_RADIUS,
  APP_TOUCH_TARGET_MIN,
} from "@/style/appShape";
import { controlGlow } from "@/style/floatingControl";
import messages from "./MobileNavBar.lang";

interface MobileNavBarProps {
  /** El que va a la dreta: el botó d'estat del document */
  end?: React.ReactNode;
}

interface DestinationProps {
  to: string;
  icon: React.ReactNode;
  /** Ja traduït */
  label: string;
  /** On ets */
  selected: boolean;
}

/**
 * Un destí: icona i text, sempre tots dos (hi ha amplada de sobres). El que és
 * on ets porta la marca dels toggles, com al menú lateral: la vora verda, el
 * tint i l'ombra. La tinta és la del tema: el verd no és mai color de text.
 */
const Destination = ({
  to,
  icon,
  label,
  selected,
}: DestinationProps): React.ReactElement => (
  <ButtonBase
    component={Link}
    to={to}
    aria-current={selected ? "page" : undefined}
    sx={(theme) => ({
      minHeight: APP_TOUCH_TARGET_MIN,
      px: 2,
      gap: 1,
      borderRadius: `${APP_CORNER_RADIUS}px`,
      border: `${APP_CONTROL_BORDER_WIDTH}px solid transparent`,
      color: "text.primary",
      fontSize: theme.typography.body1.fontSize,
      fontWeight: selected ? "bold" : "normal",
      "& svg": { fontSize: "1.4rem", flexShrink: 0 },
      ...(selected && {
        borderColor: theme.palette.primary.main,
        backgroundColor: alpha(theme.palette.primary.main, 0.2),
        boxShadow: controlGlow(theme),
      }),
      "&.Mui-focusVisible": {
        borderColor: theme.palette.primary.main,
        boxShadow: controlGlow(theme),
      },
    })}
  >
    {icon}
    {label}
  </ButtonBase>
);

const MobileNavBar = forwardRef<HTMLElement, MobileNavBarProps>(
  ({ end }, ref): React.ReactElement => {
    const intl = useIntl();
    const { pathname } = useLocation();
    const { locale = "ca" } = useParams<{ locale: string }>();
    const isViewPage = pathname.includes("view-sequence");

    return (
      <Box
        ref={ref}
        component="nav"
        aria-label={intl.formatMessage(messages.label)}
        data-testid="mobile-nav-bar"
        sx={(theme) => ({
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          // Per damunt del panell de baix, que quan és plegat baixa per sota
          // seu; per sota del menú lateral obert
          zIndex: theme.zIndex.appBar,
          bgcolor: "background.default",
          borderTop: 1,
          borderColor: "divider",
          pt: 1,
          pb: "calc(8px + env(safe-area-inset-bottom, 0px))",
          pl: "max(16px, env(safe-area-inset-left, 0px))",
          pr: "max(16px, env(safe-area-inset-right, 0px))",
          "@media print": { display: "none" },
        })}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <Destination
            to={`/${locale}/create-sequence`}
            icon={<AiOutlineEdit aria-hidden />}
            label={intl.formatMessage(navigationMessages.edit)}
            selected={!isViewPage}
          />
          <Destination
            to={`/${locale}/view-sequence`}
            icon={<AiOutlineEye aria-hidden />}
            label={intl.formatMessage(navigationMessages.view)}
            selected={isViewPage}
          />
          <Box sx={{ ml: "auto", display: "flex" }}>{end}</Box>
        </Stack>
      </Box>
    );
  },
);

MobileNavBar.displayName = "MobileNavBar";

export default MobileNavBar;
