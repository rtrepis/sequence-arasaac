import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import messages from "./BarNavigation.lang";
import { applyPageMeta } from "@shared/hooks/usePageMeta";
import seoMessages from "@shared/messages/seo.lang";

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
      // El títol de la pestanya, per a lectors de pantalla i barra del
      // navegador. No s'indexa: depèn del que hi ha en cada navegador
      applyPageMeta({
        title: `${pageLabel} — SequenciAAC`,
        description: intl.formatMessage(
          isView ? seoMessages.viewDescription : seoMessages.editDescription,
        ),
        indexable: false,
      });
      // Actualitza l'anunci de canvi de ruta
      setRouteAnnouncement(pageLabel);
    }
  }, [pathname, intl]);

  return routeAnnouncement;
};

export default useRouteAnnouncement;
