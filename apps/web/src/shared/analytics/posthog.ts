// PostHog: el segon destí dels esdeveniments de `trackEvent`, al costat de GA4.
//
// Es carrega només a la web publicada, amb les mateixes condicions que GA
// (`index.html`): ni en mode de desenvolupament ni a l'ordinador. La llibreria
// es baixa a part (import dinàmic), perquè no engreixi la càrrega de l'app; els
// esdeveniments que arriben abans que acabi de carregar es guarden i s'envien
// després.
//
// Sense avís de galetes: mode sense galetes (`cookieless_mode`), que no desa
// res al navegador. Res automàtic: ni clics (podrien portar text de l'usuari),
// ni vistes de pàgina (les envia `usePageTracking`), ni gravacions de sessió.
// Vegeu `docs/estandards/analitica.md`.

import type { PostHog } from "posthog-js";

type Pending = { name: string; properties?: Record<string, unknown> };

let client: PostHog | null = null;
let pending: Pending[] | null = null;

const isLocalHost = (hostname: string): boolean =>
  /^(localhost|127\.0\.0\.1|\[::1\])$/.test(hostname);

/** Si aquesta càrrega de l'app ha d'enviar res a PostHog */
const shouldLoad = (key: string | undefined): key is string =>
  import.meta.env.PROD &&
  typeof window !== "undefined" &&
  !isLocalHost(window.location.hostname) &&
  typeof key === "string" &&
  key.startsWith("phc_");

/** Carrega PostHog una sola vegada, a l'arrencada de l'app */
export const initPostHog = (): void => {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  if (pending !== null || client !== null || !shouldLoad(key)) return;
  pending = [];

  import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host:
          import.meta.env.VITE_POSTHOG_HOST ?? "https://eu.i.posthog.com",
        defaults: "2026-08-30",
        cookieless_mode: "always",
        person_profiles: "identified_only",
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        disable_session_recording: true,
        disable_surveys: true,
        capture_dead_clicks: false,
        capture_heatmaps: false,
        capture_exceptions: false,
        // Cap indicador de funcionalitat (feature flag): ni se'n demana cap
        advanced_disable_flags: true,
      });
      client = posthog;
      pending?.forEach(({ name, properties }) =>
        posthog.capture(name, properties),
      );
      pending = null;
    })
    .catch(() => {
      // Bloquejat pel navegador o sense xarxa: l'analítica no pot trencar l'app
      pending = null;
    });
};

/** Envia un esdeveniment a PostHog, si s'ha carregat o s'està carregant */
export const captureInPostHog = (
  name: string,
  properties?: Record<string, unknown>,
): void => {
  if (client !== null) client.capture(name, properties);
  else if (pending !== null) pending.push({ name, properties });
};
