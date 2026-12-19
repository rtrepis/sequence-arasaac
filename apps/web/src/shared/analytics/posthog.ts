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

// Un esdeveniment arribat abans que PostHog acabi de carregar. Es guarda amb
// l'hora i l'adreça d'aquell moment: si s'enviés amb les de quan carrega, una
// vista de pàgina feta mentrestant sortiria amb l'adreça de la pàgina següent
type Pending = {
  name: string;
  properties: Record<string, unknown>;
  timestamp: Date;
};

// El projecte de PostHog de l'app. El testimoni és públic (el navegador el porta
// a cada petició i només serveix per enviar esdeveniments): va al codi perquè la
// web publicada l'envia encara que el servidor no tingui el `.env`. Les
// variables `VITE_POSTHOG_KEY` i `VITE_POSTHOG_HOST`, si hi són, manen.
const DEFAULT_KEY = "phc_wMK5WEXQBoCnKS553rHJCd9CVtxvQQg4prDPUXqV6JVs";
const DEFAULT_HOST = "https://eu.i.posthog.com";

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
  const key = import.meta.env.VITE_POSTHOG_KEY || DEFAULT_KEY;
  if (pending !== null || client !== null || !shouldLoad(key)) return;
  pending = [];

  import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: import.meta.env.VITE_POSTHOG_HOST || DEFAULT_HOST,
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
      pending?.forEach(({ name, properties, timestamp }) =>
        posthog.capture(name, properties, { timestamp }),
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
  else if (pending !== null)
    pending.push({
      name,
      properties: {
        $current_url: window.location.href,
        $pathname: window.location.pathname,
        ...properties,
      },
      timestamp: new Date(),
    });
};
