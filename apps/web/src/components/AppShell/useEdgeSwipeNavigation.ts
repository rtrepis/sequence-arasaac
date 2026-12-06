// Al mòbil, lliscar des de la vora de la pantalla passa d'Edició a Vista i
// tornar (`docs/plans/PLA-vista-nova.md`, V11). L'ordre és el del menú:
// Edició, i després Vista.
//
// - A l'edició, des de la vora **dreta** cap a l'esquerra: a la vista.
// - A la vista, des de la vora **esquerra** cap a la dreta: a l'edició.
//
// Només des de la vora: el dit que llisca per dins de la pantalla mou blocs,
// pictogrames i panells, i no ha de canviar de pàgina.
import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

/** L'amplada de la vora on ha de començar el dit, en px */
export const EDGE_SWIPE_ZONE = 32;

/** Quant ha de lliscar el dit, en px, per canviar de pàgina */
export const EDGE_SWIPE_DISTANCE = 60;

/** Les capes on el dit és seu: un diàleg, un menú o un calaix obert */
const OWN_GESTURES = "[role='dialog'], .MuiModal-root";

type Target = "edit" | "view";

const useEdgeSwipeNavigation = (enabled: boolean): void => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { locale = "ca" } = useParams<{ locale: string }>();
  const isEditPage = pathname.includes("/create-sequence");
  const isViewPage = pathname.includes("/view-sequence");

  useEffect(() => {
    if (!enabled || (!isEditPage && !isViewPage)) return undefined;
    let start: { x: number; y: number; target: Target } | null = null;

    const handleStart = (event: TouchEvent) => {
      start = null;
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      const element = event.target as Element | null;
      if (element?.closest?.(OWN_GESTURES)) return;
      const fromRight = touch.clientX >= window.innerWidth - EDGE_SWIPE_ZONE;
      const fromLeft = touch.clientX <= EDGE_SWIPE_ZONE;
      if (isEditPage && fromRight)
        start = { x: touch.clientX, y: touch.clientY, target: "view" };
      else if (isViewPage && fromLeft)
        start = { x: touch.clientX, y: touch.clientY, target: "edit" };
    };

    const handleEnd = (event: TouchEvent) => {
      const begun = start;
      start = null;
      const touch = event.changedTouches[0];
      if (!begun || !touch) return;
      const dx = touch.clientX - begun.x;
      const dy = touch.clientY - begun.y;
      // Un lliscament horitzontal clar, cap a dins de la pantalla
      const inwards = begun.target === "view" ? -dx : dx;
      if (inwards < EDGE_SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5)
        return;
      navigate(
        `/${locale}/${begun.target === "view" ? "view-sequence" : "create-sequence"}`,
      );
    };

    const handleCancel = () => {
      start = null;
    };

    window.addEventListener("touchstart", handleStart, { passive: true });
    window.addEventListener("touchend", handleEnd, { passive: true });
    window.addEventListener("touchcancel", handleCancel, { passive: true });
    return () => {
      window.removeEventListener("touchstart", handleStart);
      window.removeEventListener("touchend", handleEnd);
      window.removeEventListener("touchcancel", handleCancel);
    };
  }, [enabled, isEditPage, isViewPage, locale, navigate]);
};

export default useEdgeSwipeNavigation;
