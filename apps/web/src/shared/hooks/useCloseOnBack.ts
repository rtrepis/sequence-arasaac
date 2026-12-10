// Al mòbil, el gest d'enrere (lliscar des de la vora a l'Android, el botó
// d'enrere) tanca la capa oberta i no surt de la pàgina de sota. Ningú no
// espera que tirar enrere amb un diàleg obert el tregui de l'edició.
//
// El navegador no deixa aturar el gest: només deixa decidir on porta. Per això,
// en obrir-se la capa s'afegeix una entrada a l'historial amb la mateixa
// adreça, i el gest d'enrere la treu en comptes de treure la pàgina. Si la capa
// es tanca d'una altra manera (la creu, un botó, l'ESC), es treu l'entrada que
// havia posat, perquè el següent «enrere» torni a fer el que tocava.
import { useEffect, useRef } from "react";

/** La marca de les entrades que posen les capes, a `history.state` */
const LAYER_KEY = "appLayer";

/** Només als dispositius tàctils, que són els que tenen el gest */
const TOUCH_QUERY = "(pointer: coarse)";

interface Layer {
  id: string;
  close: () => void;
}

/** Les capes obertes amb la seva entrada, de baix a dalt */
const layers: Layer[] = [];

/** Quants «enrere» ha demanat l'app mateixa i no s'han de tractar com el gest */
let ownBacks = 0;

let listening = false;

const handlePopState = () => {
  if (ownBacks > 0) {
    ownBacks -= 1;
    return;
  }
  // El gest tanca només la capa de dalt: amb una confirmació oberta damunt
  // d'un diàleg, se'n va la confirmació i el diàleg es queda
  layers.pop()?.close();
};

const listen = () => {
  if (listening) return;
  listening = true;
  window.addEventListener("popstate", handlePopState);
};

const currentLayerId = (): unknown => {
  const state: unknown = window.history.state;
  return typeof state === "object" && state !== null
    ? (state as Record<string, unknown>)[LAYER_KEY]
    : undefined;
};

const isTouchDevice = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia(TOUCH_QUERY).matches;

let nextId = 0;

/**
 * Fa que el gest d'enrere tanqui la capa mentre és oberta (`open`), en lloc de
 * canviar de pàgina. Només als dispositius tàctils.
 */
const useCloseOnBack = (open: boolean, onClose: () => void): void => {
  // L'últim `onClose`, sense haver de tornar a posar l'entrada si canvia
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open || !isTouchDevice()) return undefined;
    listen();

    nextId += 1;
    const layer: Layer = {
      id: `layer-${nextId}`,
      close: () => onCloseRef.current(),
    };
    // Es conserva l'estat de React Router (`key`, `idx`, `usr`): per a ell,
    // tornar d'aquesta entrada és quedar-se on era
    const previous: unknown = window.history.state;
    window.history.pushState(
      {
        ...(typeof previous === "object" && previous !== null ? previous : {}),
        [LAYER_KEY]: layer.id,
      },
      "",
    );
    layers.push(layer);

    return () => {
      const index = layers.indexOf(layer);
      // Ja la va treure el gest: no hi ha res a desfer
      if (index === -1) return;
      layers.splice(index, 1);
      // Es tanca d'una altra manera: es treu l'entrada, però només si encara
      // s'és en una entrada de capa que ja no té capa oberta. Si el tancament
      // ha portat a una altra pàgina, l'entrada queda enrere i fer «enrere» ara
      // trauria l'usuari de la pàgina nova
      const current = currentLayerId();
      if (
        typeof current === "string" &&
        !layers.some(({ id }) => id === current)
      ) {
        ownBacks += 1;
        window.history.back();
      }
    };
  }, [open]);
};

export default useCloseOnBack;
