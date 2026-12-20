import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";
import "./App.css";
import { ReactElement, lazy, Suspense, useEffect } from "react";
import LanguageLayout from "./pages/LanguagesLayout/LanguagesLayaut";
import WelcomeLayout from "./pages/WelcomePage/WelcomeLayout";
import AuthStandaloneLayout from "./pages/AuthStandaloneLayout/AuthStandaloneLayout";
import { Box, CircularProgress } from "@mui/material";

// Pàgines carregades de forma diferida (code splitting per ruta)
const loadEditPage = () =>
  import("./pages/EditSequencesPage/EditSequencesPage");
const loadViewPage = () => import("./pages/ViewSequencePage/ViewSequencePage");
const EditSequencesPage = lazy(loadEditPage);
const ViewSequencePage = lazy(loadViewPage);
const NewsLayout = lazy(() => import("./pages/NewsLayout/NewsLayout"));
const ChangelogPage = lazy(() => import("./pages/ChangelogPage/ChangelogPage"));
const NewsDetailPage = lazy(
  () => import("./pages/NewsDetailPage/NewsDetailPage"),
);
const SignupPage = lazy(() => import("./pages/SignupPage/SignupPage"));
const SetPasswordPage = lazy(
  () => import("./pages/SetPasswordPage/SetPasswordPage"),
);
const ForgotPasswordPage = lazy(
  () => import("./pages/ForgotPasswordPage/ForgotPasswordPage"),
);
const AdminPage = lazy(() => import("./pages/AdminPage/AdminPage"));

import { usePageTracking } from "@shared/analytics/usePageTracking";
import useEditLayout from "@features/sequence/hooks/useEditLayout";
import { ACCOUNTS_ENABLED } from "./configs/accountsConfig";
import { useAppSelector } from "./app/hooks";
import { isLangsApp } from "@sequence-arasaac/i18n";

// Fallback mentre es carrega un chunk de ruta
const PageLoadingFallback = (): ReactElement => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="50vh"
  >
    <CircularProgress />
  </Box>
);

/**
 * Des de l'edició, el codi de la vista (i a l'inrevés) es baixa quan el
 * navegador no té res més a fer: sense això, el primer pas d'una pàgina a
 * l'altra esperava la descàrrega i mostrava la roda de càrrega. Una sola
 * vegada: el navegador ja el té, i `import()` no el torna a demanar.
 */
const usePrefetchSiblingPage = (): void => {
  const { pathname } = useLocation();
  const onEdit = pathname.endsWith("/create-sequence");
  const onView = pathname.endsWith("/view-sequence");
  useEffect(() => {
    if (!onEdit && !onView) return undefined;
    const load = (): void => {
      // Si falla (sense xarxa), ja es tornarà a provar en navegar-hi
      (onEdit ? loadViewPage() : loadEditPage()).catch(() => undefined);
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(load, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(load, 1500);
    return () => window.clearTimeout(id);
  }, [onEdit, onView]);
};

// Redirigeix /news/:slug → /${appLang}/news/:slug (compatibilitat URLs antigues)
const RedirectNews = ({ appLang }: { appLang: string }): ReactElement => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/${appLang}/news/${slug ?? ""}`} replace />;
};

/**
 * Porta a l'edició amb idioma sense perdre els paràmetres de l'adreça: un
 * enllaç amb passos (`?steps=…`) els ha de conservar. L'idioma és el de
 * l'enllaç (`lang`), si és de l'app; si no, el de l'usuari.
 */
const RedirectToEdit = ({ appLang }: { appLang: string }): ReactElement => {
  const { search } = useLocation();
  const lang = new URLSearchParams(search).get("lang")?.toLowerCase();
  const locale = isLangsApp(lang) ? lang : appLang;
  return (
    <Navigate to={{ pathname: `/${locale}/create-sequence`, search }} replace />
  );
};

const App = (): ReactElement => {
  // Quina pantalla d'edició es veu va amb cada vista de pàgina: és la que diu
  // quanta gent fa servir encara la d'abans (B42)
  const { isNew } = useEditLayout();
  usePageTracking(isNew ? "new" : "classic");
  usePrefetchSiblingPage();
  const {
    lang: { app: appLang },
  } = useAppSelector((state) => state.ui);
  // Aquí hi havia un efecte que, amb sessió (o amb la caché del compte),
  // reescrivia la URL a l'idioma desat: `/ca/…` saltava a `/en/…`. Sense compte
  // no ho feia, i eren dues regles per a la mateixa cosa (B23). Ara mana sempre
  // la URL, i l'idioma desat només decideix on aterra qui entra per l'arrel o
  // per una adreça antiga sense idioma (`useCurrentLocale`).

  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <Routes>
        <Route
          path="/"
          index
          element={<WelcomeLayout localeBrowser={appLang} />}
        />

        {/* Redirects de URLs antigues sense locale */}
        <Route
          path="changelog"
          element={<Navigate to={`/${appLang}/news`} replace />}
        />
        <Route path="news/:slug" element={<RedirectNews appLang={appLang} />} />
        <Route
          path="create-sequence"
          element={<RedirectToEdit appLang={appLang} />}
        />
        {/* L'adreça curta de l'enllaç «frase → seqüència» (`/edit?steps=…`) */}
        <Route path="edit" element={<RedirectToEdit appLang={appLang} />} />
        <Route
          path="view-sequence"
          element={<Navigate to={`../${appLang}/create-sequence`} replace />}
        />

        {/* App (editor/visualitzador) amb BarNavigation o AppShell */}
        <Route
          path=":locale"
          element={<LanguageLayout localeBrowser={appLang} />}
        >
          <Route path="create-sequence" element={<EditSequencesPage />} />
          <Route path="view-sequence" element={<ViewSequencePage />} />
        </Route>

        {/* Secció de notícies — més específic que :locale, cap col·lisió */}
        <Route
          path=":locale/news"
          element={<NewsLayout localeBrowser={appLang} />}
        >
          <Route index element={<ChangelogPage />} />
          <Route path=":slug" element={<NewsDetailPage />} />
        </Route>

        {/* Pàgines d'autenticació fora de LanguageLayout (no porten BarNavigation):
            signup i forgot-password es naveguen des de dins l'app i porten locale;
            set-password és destí d'un enllaç construït pel backend i no en porta
            —el layout hi cau al localeBrowser. Comparteixen AuthStandaloneLayout
            perquè totes necessiten el seu propi <IntlProvider>, que aquí no els
            arriba de LanguageLayout. */}
        {ACCOUNTS_ENABLED && (
          <Route element={<AuthStandaloneLayout localeBrowser={appLang} />}>
            <Route path=":locale/signup" element={<SignupPage />} />
            <Route
              path=":locale/forgot-password"
              element={<ForgotPasswordPage />}
            />
            <Route path="set-password" element={<SetPasswordPage />} />
          </Route>
        )}

        {/* Panell d'administració — eina interna, fora de LanguageLayout.
            Va amb la resta de funcions de compte: hi cal sessió d'administrador,
            i sense comptes no n'hi pot haver cap. */}
        {ACCOUNTS_ENABLED && <Route path="admin" element={<AdminPage />} />}

        <Route path="*" element={<Navigate to={"/"} replace />} />
      </Routes>
    </Suspense>
  );
};

export default App;
