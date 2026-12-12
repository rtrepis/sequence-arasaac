// La visita guiada de la vista nova (V12 de `docs/plans/PLA-vista-nova.md`):
// una per a l'edició i una per a la vista. Ensenya les novetats des de l'última
// versió publicada (la v2.4.2): la pantalla nova, els estils, les pàgines i els
// blocs, ordenar arrossegant i la pantalla sencera. Surt sola la primera vegada que
// aquest navegador obre cada pàgina amb la vista nova, i es torna a fer des de
// l'entrada «Visita guiada» del menú lateral. La forma és de `GuidedTour`;
// aquí hi ha només quins passos té cada pàgina i on s'enganxen.
import React, { useEffect, useMemo, useState } from "react";
import { useIntl, type IntlShape } from "react-intl";
import { GuidedTour, type GuidedTourStep } from "@components/GuidedTour";
import { trackEvent, yesNo } from "@shared/analytics/analytics";
import { useSidebarDevice } from "@components/AppNavigationDrawer/sidebarLayout";
import {
  clearTourRequest,
  hasSeenTour,
  markTourSeen,
  useTourRequest,
  type TourKind,
} from "@features/guided-tour/hooks/tourStore";
import messages from "./NewViewTour.lang";

/** El temps que es deixa a la pàgina per pintar-se abans d'obrir la visita */
const AUTO_START_DELAY = 900;

const editSteps = (intl: IntlShape, mobile: boolean): GuidedTourStep[] => {
  const text = (id: keyof typeof messages): string =>
    intl.formatMessage(messages[id]);
  return [
    {
      id: "welcome",
      title: text("editWelcomeTitle"),
      body: text("editWelcomeBody"),
    },
    mobile
      ? {
          id: "menuTab",
          targets: ['[data-testid="sidebar-tab"]'],
          title: text("editMenuTitle"),
          body: text("editMenuTabBody"),
        }
      : {
          id: "menu",
          targets: ['[data-tour="menu"]'],
          title: text("editMenuTitle"),
          body: text("editMenuBody"),
        },
    {
      id: "sequences",
      targets: ['[data-tour="sequences"]'],
      title: text("editSequencesTitle"),
      body: text("editSequencesBody"),
    },
    {
      id: "name",
      targets: ['[data-tour="sequence-name"]'],
      title: text("editNameTitle"),
      body: text("editNameBody"),
    },
    {
      id: "style",
      targets: ['[data-testid="sequence-style"]'],
      title: text("editStyleTitle"),
      body: text("editStyleBody"),
    },
    {
      // La primera targeta de la seqüència: sense pictogrames, el pas no surt
      id: "cards",
      targets: ['[data-testid="card-pictogram"]'],
      title: text("editCardsTitle"),
      body: mobile ? text("editCardsMobileBody") : text("editCardsBody"),
    },
    {
      id: "add",
      targets: ['[data-testid="edit-bottom-bar"]'],
      title: text("editAddTitle"),
      body: text("editAddBody"),
    },
    // Al mòbil, la barra de baix: Edició i Vista, i el botó d'estat a la dreta
    ...(mobile
      ? [
          {
            id: "nav",
            targets: ['[data-testid="mobile-nav-bar"]'],
            title: text("editNavTitle"),
            body: text("editNavBody"),
          },
        ]
      : []),
    {
      id: "status",
      targets: ['[data-tour="document-status"]'],
      title: text("editStatusTitle"),
      body: text("editStatusBody"),
    },
    {
      id: "end",
      title: text("endTitle"),
      // A l'escriptori es pot tornar a l'edició d'abans; al mòbil, no
      body: mobile ? text("endBody") : text("endBodyClassicEdit"),
    },
  ];
};

const viewSteps = (intl: IntlShape, mobile: boolean): GuidedTourStep[] => {
  const text = (id: keyof typeof messages): string =>
    intl.formatMessage(messages[id]);
  return [
    {
      id: "welcome",
      title: text("viewWelcomeTitle"),
      body: text("viewWelcomeBody"),
    },
    {
      id: "page",
      targets: ['[data-tour="page-header"]'],
      title: text("viewPageTitle"),
      body: text("viewPageBody"),
    },
    {
      // El full de la primera pàgina, amb els seus blocs
      id: "sheet",
      targets: ['[id^="view-page-frame-"]'],
      title: text("viewSheetTitle"),
      body: text("viewSheetBody"),
    },
    mobile
      ? {
          id: "settings",
          targets: ["[data-snap]"],
          title: text("viewSettingsTitle"),
          body: text("viewSettingsMobileBody"),
        }
      : {
          id: "settings",
          targets: ['[data-testid="view-settings-aside"]'],
          title: text("viewSettingsTitle"),
          body: text("viewSettingsBody"),
        },
    mobile
      ? {
          id: "actions",
          targets: ['[data-tour="view-mobile-actions"]'],
          title: text("viewActionsTitle"),
          body: text("viewActionsMobileBody"),
        }
      : {
          id: "actions",
          targets: ['[data-testid="view-actions-bar"]'],
          title: text("viewActionsTitle"),
          body: text("viewActionsBody"),
        },
    // Al mòbil, la barra de baix: per tornar a l'Edició, i el botó d'estat
    ...(mobile
      ? [
          {
            id: "nav",
            targets: ['[data-testid="mobile-nav-bar"]'],
            title: text("viewNavTitle"),
            body: text("viewNavBody"),
          },
        ]
      : []),
    { id: "end", title: text("endTitle"), body: text("endBody") },
  ];
};

/** Hi ha un diàleg obert: la visita espera que es tanqui */
const isDialogOpen = (): boolean =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') !== null;

interface NewViewTourProps {
  kind: TourKind;
}

const NewViewTour = ({ kind }: NewViewTourProps): React.ReactElement => {
  const intl = useIntl();
  const device = useSidebarDevice();
  const mobile = device === "mobile";
  const requested = useTourRequest();
  const [open, setOpen] = useState(false);

  // La primera vegada, sola, quan la pàgina ja s'ha pintat i no hi ha cap
  // diàleg obert (el de recuperar la feina, per exemple)
  useEffect(() => {
    if (hasSeenTour(kind)) return;
    const timer = window.setInterval(() => {
      if (isDialogOpen()) return;
      window.clearInterval(timer);
      setOpen(true);
      trackEvent("tour_start", { tour: kind, trigger: "auto" });
    }, AUTO_START_DELAY);
    return () => window.clearInterval(timer);
  }, [kind]);

  // Des del menú
  useEffect(() => {
    if (requested !== kind) return;
    clearTourRequest();
    setOpen(true);
    trackEvent("tour_start", { tour: kind, trigger: "menu" });
  }, [requested, kind]);

  const steps = useMemo(
    () => (kind === "edit" ? editSteps(intl, mobile) : viewSteps(intl, mobile)),
    [kind, intl, mobile],
  );

  return (
    <GuidedTour
      open={open}
      steps={steps}
      labels={{
        name: intl.formatMessage(messages.name),
        next: intl.formatMessage(messages.next),
        back: intl.formatMessage(messages.back),
        finish: intl.formatMessage(messages.finish),
        skip: intl.formatMessage(messages.skip),
        progress: (current, total) =>
          intl.formatMessage(messages.progress, { current, total }),
      }}
      onClose={(finished) => {
        // Saltada o acabada, ja s'ha vist: no torna a sortir sola
        markTourSeen(kind);
        trackEvent("tour_close", { tour: kind, finished: yesNo(finished) });
        setOpen(false);
      }}
    />
  );
};

export default NewViewTour;
