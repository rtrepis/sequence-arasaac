// Mides i mode del menú lateral (`AppNavigationDrawer`), com el d'un xat:
//
// - **Escriptori** (des de `lg`): obert, amb el text de cada entrada. Es pot
//   plegar a la tira d'icones i tornar-lo a obrir.
// - **Tauleta** (de `sm` a `lg`): la tira d'icones. El botó de dalt obre el
//   menú sencer per sobre del contingut.
// - **Mòbil** (per sota de `sm`): tancat. S'obre amb el logotip de la barra.
import { createContext, useContext } from "react";
import { useMediaQuery, useTheme } from "@mui/material";

/** Amplada del menú lateral obert, en px */
export const SIDEBAR_WIDTH_FULL = 264;

/** Amplada de la tira d'icones, en px: una diana tàctil i el seu marge */
export const SIDEBAR_WIDTH_MINI = 64;

/**
 * Variable CSS amb l'amplada que ocupa el menú lateral fix (0 al mòbil). La
 * declara `BarNavigation`; la fan servir les capes fixes que van de punta a
 * punta (la barra de l'app i la barra de baix de l'edició) per començar on
 * acaba el menú.
 */
export const SIDEBAR_WIDTH_VARIABLE = "--app-sidebar-width";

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
 * L'amplada que ocupa ara el menú lateral fix, en px (0 al mòbil). La dona
 * `BarNavigation`. La fan servir els càlculs que parteixen de l'amplada de la
 * finestra, com l'escala del full a la vista: el que en queda per al contingut
 * és la finestra menys el menú.
 */
export const SidebarWidthContext = createContext(0);

export const useSidebarWidth = (): number => useContext(SidebarWidthContext);
