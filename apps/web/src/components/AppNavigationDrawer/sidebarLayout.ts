// Mides i mode del menú lateral (`AppNavigationDrawer`), com el d'un xat:
//
// - **Escriptori** (des de `lg`): obert, amb el text de cada entrada. Es pot
//   plegar a la tira d'icones i tornar-lo a obrir.
// - **Tauleta** (de `sm` a `lg`): la tira d'icones. El botó de dalt obre el
//   menú sencer per sobre del contingut.
// - **Mòbil** (per sota de `sm`): tancat. S'obre amb la pestanya de la vora.
//
// Només a la vista nova (`components/AppShell/`); la vella té el calaix del
// logotip (`AppNavigationDrawerClassic`).
import { createContext, useContext } from "react";
import { useMediaQuery, useTheme } from "@mui/material";

/** Amplada del menú lateral obert, en px */
export const SIDEBAR_WIDTH_FULL = 264;

/** Amplada de la tira d'icones, en px: una diana tàctil i el seu marge */
export const SIDEBAR_WIDTH_MINI = 64;

/**
 * Variable CSS amb l'amplada que ocupa el menú lateral fix (0 al mòbil i a la
 * vista vella). La declara `AppShell`; la fan servir les capes fixes que van de
 * punta a punta (la barra de baix de l'edició, el panell de baix de la vista)
 * per començar on acaba el menú.
 */
export const SIDEBAR_WIDTH_VARIABLE = "--app-sidebar-width";

/**
 * La franja verda de dalt de la vista nova, la mateixa de la pàgina d'inici
 * (`WelcomePage`): 1em. És l'única cosa que hi ha a dalt; el menú comença a sota.
 */
export const TOP_STRIP_HEIGHT = 16;

/**
 * Variables CSS amb el que ocupa la part de dalt de l'app, per a les capes fixes
 * que hi han de començar a sota (l'escenari de la vista al mòbil):
 * `TOP_HEIGHT_VARIABLE`, el que ocupa normalment (la barra de la vista vella, o
 * la franja de la nova), i `TOP_FIXED_VARIABLE`, el que no s'amaga mai (res a la
 * vella, que amaga la barra; la franja a la nova). Sense declarar, valen el de
 * la vella.
 */
export const TOP_HEIGHT_VARIABLE = "--app-top-height";
export const TOP_FIXED_VARIABLE = "--app-top-fixed";

/**
 * Alçada de la barra de baix de l'edició (`EditBottomBar`: 8 + 48 + 8) i del
 * peu del menú lateral, la configuració, sense la línia de dalt. Totes dues tenen una línia a dalt, i
 * així queden a la mateixa alçada.
 */
export const BOTTOM_BAR_HEIGHT = 64;

/** Amplada de la pestanya que obre i tanca el menú, en px */
export const SIDEBAR_TAB_WIDTH = 24;

export type SidebarDevice = "desktop" | "tablet" | "mobile";

/**
 * Quin menú lateral toca segons l'amplada. `noSsr` perquè la primera pintada
 * ja surti amb el mode bo: sense, l'escriptori pintava primer el mòbil i el
 * contingut saltava de lloc.
 */
export const useSidebarDevice = (): SidebarDevice => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg"), { noSsr: true });
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"), {
    noSsr: true,
  });
  if (isDesktop) return "desktop";
  if (isMobile) return "mobile";
  return "tablet";
};

/**
 * L'amplada que ocupa ara el menú lateral fix, en px (0 al mòbil i a la vista
 * vella). La dona `AppShell`. La fan servir els càlculs que parteixen de l'amplada de la
 * finestra, com l'escala del full a la vista: el que en queda per al contingut
 * és la finestra menys el menú.
 */
export const SidebarWidthContext = createContext(0);

export const useSidebarWidth = (): number => useContext(SidebarWidthContext);

/**
 * Variable CSS amb l'amplada que ocupa la columna fixa de la dreta (la dels
 * ajustos de la vista nova, `ViewSettingsAside`), o res si no n'hi ha o és
 * plegada. La declara la columna mateixa a l'arrel del document, perquè viu
 * dins del contingut i l'han de llegir `AppShell` (el marge dret del contingut)
 * i les capes fixes (la barra de baix de la vista, el botó d'estat).
 */
export const ASIDE_WIDTH_VARIABLE = "--app-aside-width";

/**
 * Variable CSS amb l'alçada de la barra de baix del mòbil (`MobileNavBar`:
 * Edició, Vista i el botó d'estat), o res si no n'hi ha. La declara `AppShell`;
 * la llegeixen les capes fixes que s'hi han de posar a sobre.
 */
export const BOTTOM_NAV_HEIGHT_VARIABLE = "--app-bottom-nav-height";

/**
 * L'alçada de la barra de baix del mòbil, en px (0 si no n'hi ha). La dona
 * `AppShell`, que la mesura. La fan servir els càlculs en JavaScript de les
 * capes que hi van a sobre: la barra de la cerca de l'edició i el panell de baix
 * de la vista.
 */
export const BottomNavHeightContext = createContext(0);

export const useBottomNavHeight = (): number =>
  useContext(BottomNavHeightContext);
