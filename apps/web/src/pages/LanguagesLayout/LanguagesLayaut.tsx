import React from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";
// La vista nova o la vella, segons l'edició triada (B42)
import LayoutShell from "@components/AppShell/LayoutShell";
import EmailVerificationBanner from "@features/backend/auth/components/EmailVerificationBanner";
import BackendWakeUpNotice from "@features/backend/api/BackendWakeUpNotice";
import DocumentDraftSync from "@features/sequence/components/DocumentDraftSync";
import NewDocumentPagesSync from "@features/free-layout/components/NewDocumentPagesSync/NewDocumentPagesSync";
import NewDocumentStyleSync from "@features/sequence/components/NewDocumentStyleSync/NewDocumentStyleSync";
import NewDocumentTextLevelSync from "@features/sequence/components/NewDocumentTextLevelSync/NewDocumentTextLevelSync";
import SessionExpiredNotice from "@features/backend/auth/components/SessionExpiredNotice";
import DocumentStatusFab from "@features/sequence/components/DocumentStatusFab/DocumentStatusFab";
import DocumentStyleNotice from "@features/sequence/components/DocumentStyle/DocumentStyleNotice";
import StyleUndoSnackbar from "@features/sequence/components/DocumentStyle/StyleUndoSnackbar";
import AppIntlProvider from "@app/providers/AppIntlProvider";

const LanguageLayout = ({ localeBrowser }: { localeBrowser: string }) => {
  const { locale } = useParams<{ locale: string }>();

  if (!["ca", "es", "en", "fr", "it"].includes(locale || "")) {
    return <Navigate to="/es/create-sequence" replace />;
  }

  return (
    <AppIntlProvider locale={locale ?? localeBrowser} defaultLocale="es">
      {/* Autodesat de l'esborrany: va al layout perquè és l'únic lloc que
          embolcalla l'editor i el visualitzador alhora, i perquè necessita
          l'IntlProvider per poder avisar si el navegador no pot desar */}
      <DocumentDraftSync />
      {/* Un document nou i buit comença amb la disposició de les preferències */}
      <NewDocumentPagesSync />
      {/* I amb una còpia del meu estil, que no segueix mai (D1) */}
      <NewDocumentStyleSync />
      {/* I amb el nivell del text de les preferències, mentre és buit */}
      <NewDocumentTextLevelSync />
      {/* Al mòbil, el botó d'estat és a la barra de baix, amb Edició i Vista */}
      <LayoutShell bottomNavEnd={<DocumentStatusFab placement="bar" />}>
        {/* L'avís de verificació va aquí i no dins de cada pàgina: així apareix
            tant a l'editor com al visualitzador sense duplicar-lo */}
        <EmailVerificationBanner />
        {/* Al mateix lloc i pel mateix motiu: el bàner d'estat de l'estil del
            document obert ha de sortir tant a l'editor com al visualitzador */}
        <DocumentStyleNotice />
        {/* Es pinta a baix, però va al DOM aquí dalt, just després del bàner,
            perquè el tabulador arribi aviat a «Desfés» */}
        <StyleUndoSnackbar placement="layout" />
        <Outlet />
        {/* Va al layout i no a index.tsx perquè necessita l'IntlProvider, i aquest és
            l'únic lloc de l'app on l'usuari fa crides al backend (entrar, desar, carregar) */}
        <BackendWakeUpNotice />
        {/* Al costat de l'avís de desvetllament perquè comparteix motiu: totes
            dues coses passen per sota, sense que l'usuari hagi demanat res, i
            han de poder aparèixer tant a l'editor com al visualitzador */}
        <SessionExpiredNotice />
      </LayoutShell>
      {/* Fora del Container: és una capa flotant, no contingut de la pàgina, i
          ha de quedar al racó de la finestra i no al del contenidor centrat.
          Quan hi ha la barra de baix del mòbil, no es pinta: és a la barra */}
      <DocumentStatusFab />
    </AppIntlProvider>
  );
};

export default LanguageLayout;
