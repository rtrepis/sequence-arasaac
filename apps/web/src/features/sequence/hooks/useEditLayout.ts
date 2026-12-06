// Quina pantalla d'edició es veu (pla dels estils, pas 10; D26 i Q4).
//
// Al mòbil, sempre la nova. A l'escriptori, des de la release del desembre del
// 2026, també la nova per defecte: qui vol la d'abans hi torna des del menú
// lateral («Torna a l'edició d'abans»), i la tria es recorda **en aquest
// navegador**. És una
// preferència d'interfície: no entra mai al document, i no va al compte perquè
// la vista d'abans es retirarà (B42) i la preferència amb ella.
//
// La tria és **una de sola per a tota l'app**: no la llegeix només l'edició,
// sinó també l'estructura de la pàgina (`LanguageLayout`): amb la nova,
// `AppShell` i el menú lateral; amb la d'abans, `BarNavigation` i el calaix del
// logotip. Per això viu en un magatzem del
// mòdul i no en l'estat de cada component: si no, triar-la a l'edició no
// canviaria el menú fins a recarregar.
import { useSyncExternalStore } from "react";
import { useMediaQuery, useTheme } from "@mui/material";

export type EditLayout = "new" | "classic";

const EDIT_LAYOUT_KEY = "editLayout";

/** La tria desada; sense tria (o sense accés al navegador), la nova */
const readStoredLayout = (): EditLayout => {
  try {
    return localStorage.getItem(EDIT_LAYOUT_KEY) === "classic"
      ? "classic"
      : "new";
  } catch {
    return "new";
  }
};

const storeLayout = (layout: EditLayout): void => {
  try {
    localStorage.setItem(EDIT_LAYOUT_KEY, layout);
  } catch {
    // Sense accés al navegador, la tria val per a aquesta visita i prou
  }
};

// El magatzem compartit: la tria i qui l'escolta
let current: EditLayout | null = null;
const listeners = new Set<() => void>();

const getSnapshot = (): EditLayout => {
  if (current === null) current = readStoredLayout();
  return current;
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const setLayout = (layout: EditLayout): void => {
  current = layout;
  storeLayout(layout);
  listeners.forEach((listener) => listener());
};

/** Per als tests: torna a llegir la tria del navegador */
export const resetEditLayoutForTests = (): void => {
  current = null;
};

interface EditLayoutState {
  /** Es pinta la pantalla nova (capçalera, graella, barra de baix i menú lateral) */
  isNew: boolean;
  /** Es pot triar: a l'escriptori sí, al mòbil no (sempre la nova) */
  canChoose: boolean;
  choose: (layout: EditLayout) => void;
}

const useEditLayout = (): EditLayoutState => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), {
    noSsr: true,
  });
  const preferred = useSyncExternalStore(subscribe, getSnapshot);

  return {
    isNew: isMobile || preferred === "new",
    canChoose: !isMobile,
    choose: setLayout,
  };
};

export default useEditLayout;
