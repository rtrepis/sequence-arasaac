// Quines visites guiades ha fet ja aquest navegador, i qui en demana una.
//
// Les visites de la vista nova surten soles la primera vegada que s'obre cada
// pàgina (l'edició i la vista), i es poden tornar a fer des del menú lateral.
// Haver-la vista és una cosa de la pantalla, no de l'usuari: es recorda **en
// aquest navegador**, com la tria de l'edició (`useEditLayout`), i no va ni al
// document ni a les preferències.
import { useSyncExternalStore } from "react";

export type TourKind = "edit" | "view";

const SEEN_KEY = "guidedTourSeen";

const readSeen = (): TourKind[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter(
          (kind): kind is TourKind => kind === "edit" || kind === "view",
        )
      : [];
  } catch {
    return [];
  }
};

/** Aquest navegador ja ha vist aquesta visita */
export const hasSeenTour = (kind: TourKind): boolean =>
  readSeen().includes(kind);

export const markTourSeen = (kind: TourKind): void => {
  try {
    const seen = readSeen();
    if (!seen.includes(kind))
      localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, kind]));
  } catch {
    // Sense accés al navegador, tornarà a sortir la propera vegada
  }
};

// La visita que s'ha demanat des del menú, i qui ho escolta
let requested: TourKind | null = null;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const setRequested = (kind: TourKind | null): void => {
  requested = kind;
  listeners.forEach((listener) => listener());
};

/** Demana la visita d'aquesta pàgina (l'entrada «Visita guiada» del menú) */
export const requestTour = (kind: TourKind): void => setRequested(kind);

/** La visita demanada ja s'ha obert */
export const clearTourRequest = (): void => setRequested(null);

export const useTourRequest = (): TourKind | null =>
  useSyncExternalStore(subscribe, () => requested);
