import { useEffect, useState } from "react";

/**
 * L'alçada que hi ha des de la vora de dalt d'un element fins al peu de la
 * finestra, en px, comptada sobre el document i no sobre la pantalla: en
 * desplaçar-se no canvia, i així l'espai que ocupa no creix tot sol. Es torna
 * a mesurar quan canvia la finestra o el que hi ha a sobre (un bàner que es
 * tanca). Retorna la `ref` (de funció) i l'alçada, zero fins que es mesura.
 */
const useSpaceBelow = (): [(node: HTMLElement | null) => void, number] => {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!node) return undefined;
    const update = () => {
      const top = node.getBoundingClientRect().top + window.scrollY;
      setHeight(Math.max(0, window.innerHeight - top));
    };
    update();
    window.addEventListener("resize", update);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(document.body);
    return () => {
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [node]);

  return [setNode, height];
};

export default useSpaceBelow;
