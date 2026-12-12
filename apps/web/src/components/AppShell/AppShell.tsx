// L'estructura de la vista nova (`docs/plans/PLA-vista-nova.md`): a dalt, només
// la franja verda de la pàgina d'inici; al costat, el menú lateral
// (`AppNavigationDrawer`), com el d'un xat; i el contingut. Sense barra de dalt:
// Edició, Vista i la configuració són al menú. Al mòbil, Edició i Vista també
// són a la barra de baix (`MobileNavBar`), amb el botó d'estat.
//
// La vista vella és `BarNavigation`, sencera i sense condicions. `LanguageLayout`
// tria l'una o l'altra amb `useEditLayout`, i el dia que es retiri la vella (B42)
// n'hi haurà prou d'esborrar-la.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Box, Container } from "@mui/material";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import { FLOATING_BOTTOM_INSET } from "@/style/appShape";
import { FLOATING_INSET_VARIABLE } from "@components/FloatingLayer";
import AppNavigationDrawer from "@components/AppNavigationDrawer/AppNavigationDrawer";
import SidebarTab from "@components/AppNavigationDrawer/SidebarTab";
import drawerMessages from "@components/AppNavigationDrawer/AppNavigationDrawer.lang";
import {
  ASIDE_WIDTH_VARIABLE,
  BOTTOM_NAV_HEIGHT_VARIABLE,
  BottomNavHeightContext,
  SIDEBAR_TAB_WIDTH,
  SIDEBAR_WIDTH_FULL,
  SIDEBAR_WIDTH_MINI,
  SIDEBAR_WIDTH_VARIABLE,
  SidebarWidthContext,
  TOP_FIXED_VARIABLE,
  TOP_HEIGHT_VARIABLE,
  TOP_STRIP_HEIGHT,
  useSidebarDevice,
} from "@components/AppNavigationDrawer/sidebarLayout";
import barMessages from "@components/BarNavigation/BarNavigation.lang";
import useRouteAnnouncement from "@components/BarNavigation/useRouteAnnouncement";
import { MobileNavBar, useMobileNavBarShown } from "@components/MobileNavBar";

/** Fora de la pantalla però llegible pels lectors de pantalla */
const visuallyHidden = {
  position: "absolute",
  left: -9999,
  width: 1,
  height: 1,
  overflow: "hidden",
} as const;

interface AppShellProps {
  // ReactNode i no ReactElement: com a layout rep diversos fills (avisos + Outlet)
  children: React.ReactNode;
  /**
   * El que va a la dreta de la barra de baix del mòbil (`MobileNavBar`): el
   * botó d'estat del document, que arriba de fora perquè és d'una feature
   */
  bottomNavEnd?: React.ReactNode;
}

const AppShell = ({
  children,
  bottomNavEnd,
}: AppShellProps): React.ReactElement => {
  const intl = useIntl();
  const routeAnnouncement = useRouteAnnouncement();

  // Obert a l'escriptori, la tira d'icones a la tauleta i tancat al mòbil
  const device = useSidebarDevice();
  // El menú per sobre del contingut: al mòbil, i la tauleta desplegada
  const [overlayOpen, setOverlayOpen] = useState(false);
  // A l'escriptori es pot plegar a la tira d'icones
  const [collapsed, setCollapsed] = useState(false);
  const docked =
    device === "mobile"
      ? undefined
      : device === "tablet" || collapsed
        ? "mini"
        : "full";
  const sidebarWidth =
    docked === "full"
      ? SIDEBAR_WIDTH_FULL
      : docked === "mini"
        ? SIDEBAR_WIDTH_MINI
        : 0;

  // La pestanya del menú fix: a la tauleta obre el menú sencer per sobre; a
  // l'escriptori el plega o el desplega
  const handleToggleDocked = () => {
    if (device === "tablet") setOverlayOpen(true);
    else setCollapsed((previous) => !previous);
  };

  // En passar a la vista, el menú es plega a la tira d'icones i deixa l'espai
  // al full i a la columna d'ajustos; en tornar a l'edició, es torna a obrir
  // (`docs/plans/PLA-vista-nova.md`, fase 7). Només quan es canvia de pàgina:
  // dins de cada una, el que l'usuari plega o desplega es respecta
  const { pathname } = useLocation();
  const isViewPage = pathname.includes("/view-sequence");
  const isEditPage = pathname.includes("/create-sequence");
  // Es decideix durant el render, en canviar de pàgina, i no en un efecte: amb
  // l'efecte, la vista es muntava amb el menú obert, el plegava després i
  // tornava a pintar tot el full a una altra escala
  const page = isViewPage ? "view" : isEditPage ? "edit" : "other";
  const [previousPage, setPreviousPage] = useState<string | null>(null);
  if (page !== previousPage) {
    setPreviousPage(page);
    if (page === "view") setCollapsed(true);
    if (page === "edit") setCollapsed(false);
  }

  // La barra de baix del mòbil, a l'edició i a la vista. La seva alçada es
  // mesura (la vora segura de baix del telèfon hi suma) i es passa a les capes
  // que s'hi posen a sobre
  const showBottomNav = useMobileNavBarShown();
  const bottomNavRef = useRef<HTMLElement>(null);
  const [bottomNavHeight, setBottomNavHeight] = useState(0);
  useLayoutEffect(() => {
    const nav = bottomNavRef.current;
    if (!showBottomNav || !nav) {
      setBottomNavHeight(0);
      return undefined;
    }
    const measure = () =>
      setBottomNavHeight(Math.round(nav.getBoundingClientRect().height));
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [showBottomNav]);

  // En passar a l'escriptori, el menú per sobre ja no té sentit
  useEffect(() => {
    if (device === "desktop") setOverlayOpen(false);
  }, [device]);

  return (
    <Box
      sx={{
        // L'amplada del menú fix i el que ocupa la franja, per a les capes fixes
        [SIDEBAR_WIDTH_VARIABLE]: `${sidebarWidth}px`,
        [TOP_HEIGHT_VARIABLE]: `${TOP_STRIP_HEIGHT}px`,
        [TOP_FIXED_VARIABLE]: `${TOP_STRIP_HEIGHT}px`,
        [BOTTOM_NAV_HEIGHT_VARIABLE]: `${bottomNavHeight}px`,
        // El contingut comença on acaben el menú i la franja, i acaba on comença
        // la columna fixa de la dreta, si n'hi ha (la dels ajustos de la vista,
        // que declara la seva amplada). Al paper no hi són
        pl: `var(${SIDEBAR_WIDTH_VARIABLE})`,
        pr: `var(${ASIDE_WIDTH_VARIABLE}, 0px)`,
        pt: `${TOP_STRIP_HEIGHT}px`,
        "@media print": { pl: 0, pr: 0, pt: 0 },
      }}
    >
      {/* Regió aria-live per anunciar canvis de ruta als lectors de pantalla */}
      <Box aria-live="assertive" aria-atomic="true" sx={visuallyHidden}>
        {routeAnnouncement}
      </Box>
      {/* Primer element focusable: salta al contingut principal */}
      <a href="#main-content" className="skip-link">
        <FormattedMessage {...barMessages.skipToContent} />
      </a>
      {/* El nom de l'app, per als lectors de pantalla: el que es veu és al menú */}
      <Box component="h1" sx={visuallyHidden}>
        {intl.formatMessage(barMessages.title)}
      </Box>

      {/* La franja verda, de punta a punta, com a la pàgina d'inici */}
      <Box
        aria-hidden
        sx={(theme) => ({
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: TOP_STRIP_HEIGHT,
          bgcolor: "primary.main",
          zIndex: theme.zIndex.drawer + 1,
          "@media print": { display: "none" },
        })}
      />

      <AppNavigationDrawer
        open={overlayOpen}
        onClose={() => setOverlayOpen(false)}
        docked={docked}
        onToggleDocked={handleToggleDocked}
        topOffset={TOP_STRIP_HEIGHT}
      />
      {/* Al mòbil, amb el menú tancat, la pestanya és a la vora de la pantalla */}
      {device === "mobile" && !overlayOpen && (
        <SidebarTab
          placement="edge"
          direction="expand"
          label={intl.formatMessage(drawerMessages.expand)}
          onClick={() => setOverlayOpen(true)}
        />
      )}

      {/* Contingut principal — destí del skip link */}
      <Container
        id="main-content"
        component="main"
        maxWidth={"xl"}
        sx={{
          // Al mòbil, la pestanya no ha de tapar el començament del contingut
          ...(device === "mobile" && { pl: `${SIDEBAR_TAB_WIDTH + 12}px` }),
          // El botó d'estat i els avisos suren damunt del final del contingut:
          // vegeu el mateix espai a `BarNavigation`
          paddingBottom: `max(${FLOATING_BOTTOM_INSET}px, var(${FLOATING_INSET_VARIABLE}, 0px))`,
          // Al paper no hi sura res
          "@media print": { paddingBottom: 0, pl: 0 },
        }}
      >
        <SidebarWidthContext.Provider value={sidebarWidth}>
          <BottomNavHeightContext.Provider value={bottomNavHeight}>
            {children}
          </BottomNavHeightContext.Provider>
        </SidebarWidthContext.Provider>
      </Container>

      {showBottomNav && <MobileNavBar ref={bottomNavRef} end={bottomNavEnd} />}
    </Box>
  );
};

export default AppShell;
