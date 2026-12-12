import { useLocation } from "react-router-dom";
import { useSidebarDevice } from "@components/AppNavigationDrawer/sidebarLayout";

/**
 * Si hi ha la barra de baix del mòbil (`MobileNavBar`): al mòbil, a l'edició i
 * a la vista, i només a la vista nova (`AppShell`), que al mòbil és sempre la
 * que hi ha. Qui pinta la barra és `AppShell`; el botó d'estat ho mira per no
 * surar al racó quan ja és a la barra.
 */
const useMobileNavBarShown = (): boolean => {
  const device = useSidebarDevice();
  const { pathname } = useLocation();
  const isWorkPage =
    pathname.includes("/create-sequence") ||
    pathname.includes("/view-sequence");

  return device === "mobile" && isWorkPage;
};

export default useMobileNavBarShown;
