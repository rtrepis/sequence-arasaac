import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import messages from "./BarNavigation.lang";

/**
 * El nom de la pàgina (Edició o Vista) quan canvia la ruta: el posa al títol de
 * la pestanya del navegador i el torna per a la regió `aria-live` que l'anuncia
 * als lectors de pantalla. El fan servir totes dues vistes (`BarNavigation`, la
 * vella, i `AppShell`, la nova).
 */
const useRouteAnnouncement = (): string => {
  const intl = useIntl();
  const { pathname } = useLocation();
  const [routeAnnouncement, setRouteAnnouncement] = useState("");

  useEffect(() => {
    const isView = pathname.includes("view-sequence");
    const isEdit = pathname.includes("create-sequence");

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
  }, [pathname, intl]);

  return routeAnnouncement;
};

export default useRouteAnnouncement;
