import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { SettingsDialogButton } from "@features/user-settings/components/SettingsDialog";
import { FormattedMessage, useIntl } from "react-intl";
import messages from "./BarNavigation.lang";
import { Box, Stack } from "@mui/material";
import NotPrint from "../utils/NotPrint/NotPrint";
import HideOnScroll, {
  APP_BAR_HEIGHT,
} from "../utils/HiddenOnScroll/HiddenOnScroll";
import React, { useEffect, useState } from "react";
import TabsEditView from "../TabsEditView/TabsEditView";
import LogoMenu from "../LogoMenu/LogoMenu";
import useEditLayout from "@features/sequence/hooks/useEditLayout";
import { useLocation } from "react-router-dom";
import { FLOATING_BOTTOM_INSET } from "@/style/appShape";
import { FLOATING_INSET_VARIABLE } from "@components/FloatingLayer";
import AppNavigationDrawer from "@components/AppNavigationDrawer/AppNavigationDrawer";
import {
  SIDEBAR_WIDTH_FULL,
  SIDEBAR_WIDTH_MINI,
  SIDEBAR_WIDTH_VARIABLE,
  SidebarWidthContext,
  useSidebarDevice,
} from "@components/AppNavigationDrawer/sidebarLayout";

interface BarProps {
  // ReactNode i no ReactElement: com a layout rep diversos fills (avisos + Outlet)
  children: React.ReactNode;
}

/**
 * Nom curt de la marca per a mòbil, on el nom sencer no cap al costat del tab actiu.
 * Conserva l'arrel pròpia de SequenciAAC: «SAAC» sol es llegiria com el terme
 * genèric del sector (Sistemes Augmentatius i Alternatius de Comunicació).
 */
const APP_SHORT_NAME = "SqAAC";

const BarNavigation = ({ children }: BarProps): React.ReactElement => {
  const intl = useIntl();
  const location = useLocation();
  // Anunci per a lectors de pantalla quan canvia la ruta
  const [routeAnnouncement, setRouteAnnouncement] = useState("");

  // El menú lateral, com el d'un xat (`sidebarLayout.ts`): obert a
  // l'escriptori, la tira d'icones a la tauleta i tancat al mòbil. Només amb
  // l'edició nova; amb la d'abans, el logotip obre el calaix de sempre (B42)
  const { isNew } = useEditLayout();
  const device = useSidebarDevice();
  // El menú per sobre del contingut: al mòbil, i la tauleta desplegada
  const [overlayOpen, setOverlayOpen] = useState(false);
  // A l'escriptori es pot plegar a la tira d'icones
  const [collapsed, setCollapsed] = useState(false);
  const docked =
    !isNew || device === "mobile"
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

  // El botó de dalt del menú fix: a la tauleta obre el menú sencer per sobre;
  // a l'escriptori el plega o el desplega
  const handleToggleDocked = () => {
    if (device === "tablet") setOverlayOpen(true);
    else setCollapsed((previous) => !previous);
  };

  // En passar a l'escriptori, el menú per sobre ja no té sentit
  useEffect(() => {
    if (device === "desktop") setOverlayOpen(false);
  }, [device]);

  useEffect(() => {
    const isView = location.pathname.includes("view-sequence");
    const isEdit = location.pathname.includes("create-sequence");

    let pageLabel = "";
    if (isView) {
      pageLabel = intl.formatMessage(messages.view);
    } else if (isEdit) {
      pageLabel = intl.formatMessage(messages.edit);
    }

    if (pageLabel) {
      // Actualitza el títol del document per a lectors de pantalla i barra del navegador
      document.title = `${pageLabel} — SequenciAAC`;
      // Actualitza l'anunci de canvi de ruta
      setRouteAnnouncement(pageLabel);
    }
  }, [location.pathname, intl]);

  return (
    <Box
      sx={{
        // L'amplada del menú fix, per a les capes fixes de punta a punta
        [SIDEBAR_WIDTH_VARIABLE]: `${sidebarWidth}px`,
        // El contingut comença on acaba el menú. Al paper no hi és
        pl: `var(${SIDEBAR_WIDTH_VARIABLE})`,
        "@media print": { pl: 0 },
      }}
    >
      {isNew && (
        <AppNavigationDrawer
          open={overlayOpen}
          onClose={() => setOverlayOpen(false)}
          docked={docked}
          onToggleDocked={handleToggleDocked}
        />
      )}
      {/* Regió aria-live per anunciar canvis de ruta als lectors de pantalla */}
      <Box
        aria-live="assertive"
        aria-atomic="true"
        sx={{
          position: "absolute",
          left: -9999,
          width: 1,
          height: 1,
          overflow: "hidden",
        }}
      >
        {routeAnnouncement}
      </Box>
      {/* Primer element focusable: salta al contingut principal */}
      <a href="#main-content" className="skip-link">
        <FormattedMessage {...messages.skipToContent} />
      </a>
      <NotPrint>
        {/* HideOnScroll només consumeix el seu propi fill (l'AppBar); escampar-hi
            els children del layout no hi arribava a fer res */}
        <HideOnScroll>
          <AppBar
            elevation={1}
            sx={{
              height: `${APP_BAR_HEIGHT}px`,
              // Fixa a dalt, comença on acaba el menú lateral
              width: `calc(100% - var(${SIDEBAR_WIDTH_VARIABLE}))`,
            }}
          >
            <Toolbar
              style={{ minHeight: "50px" }}
              sx={{
                fontSize: "1.75rem",
                justifyContent: "space-between",
                minHeight: "50px",
              }}
            >
              {/* Landmark de navegació principal */}
              <Stack
                component="nav"
                aria-label={intl.formatMessage(messages.mainNavigation)}
                direction={"row"}
                spacing={2}
                alignItems={"center"}
                height={"50px"}
              >
                {/* Amb l'edició d'abans, el logotip obre el seu calaix. Amb
                    la nova, al mòbil obre el menú lateral; a la tauleta i a
                    l'escriptori el menú ja hi és, amb el seu botó */}
                {!isNew && <LogoMenu />}
                {isNew && device === "mobile" && (
                  <LogoMenu onOpen={() => setOverlayOpen(true)} />
                )}
                {/* El nom s'escurça en mòbil per deixar amplada al tab actiu;
                    l'aria-label manté sempre el nom sencer per als lectors de pantalla */}
                <Typography
                  variant={"h5"}
                  component="h1"
                  fontWeight={800}
                  aria-label={intl.formatMessage(messages.title)}
                  sx={{ lineHeight: 0 }}
                >
                  <Box
                    component="span"
                    sx={{ display: { xs: "none", sm: "inline" } }}
                  >
                    <FormattedMessage {...messages.title} />
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      display: { xs: "inline", sm: "none" },
                      fontSize: "1.25rem",
                    }}
                  >
                    {APP_SHORT_NAME}
                  </Box>
                </Typography>
                <TabsEditView />
              </Stack>

              <Stack direction={"row"} alignItems={"center"}>
                <SettingsDialogButton />
              </Stack>
            </Toolbar>
          </AppBar>
        </HideOnScroll>
        <Toolbar />
      </NotPrint>
      {/* Contingut principal — destí del skip link */}
      <Container
        id="main-content"
        component="main"
        maxWidth={"xl"}
        sx={{
          // El botó d'estat i els avisos suren damunt del final del contingut:
          // sense aquest espai, l'última fila de pictogrames queda a sota i no
          // hi ha scroll que la pugui apartar, perquè la pàgina ja s'ha acabat.
          // El mínim és el que ocupa el botó, que hi és sempre; els avisos que
          // no marxen sols hi afegeixen la seva alçada mesurada.
          paddingBottom: `max(${FLOATING_BOTTOM_INSET}px, var(${FLOATING_INSET_VARIABLE}, 0px))`,
          // Al paper no hi sura res
          "@media print": { paddingBottom: 0 },
        }}
      >
        <SidebarWidthContext.Provider value={sidebarWidth}>
          {children}
        </SidebarWidthContext.Provider>
      </Container>
    </Box>
  );
};

export default BarNavigation;
