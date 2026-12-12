// La visita guiada (`docs/estandards/capes-flotants.md`, «Visita guiada»): una
// targeta que va d'un tros de la pantalla a l'altre, amb la resta enfosquida.
// És genèric: no sap res de l'edició ni de la vista. Qui el munta li passa els
// passos, ja traduïts, i els selectors del que ha d'il·luminar cada pas.
import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Box,
  Paper,
  Popper,
  Portal,
  Stack,
  Typography,
  type PopperProps,
} from "@mui/material";
import FocusTrap from "@mui/material/Unstable_TrapFocus";
import StyledButton from "@/style/StyledButton";
import { APP_CORNER_RADIUS } from "@/style/appShape";
import { tourScrim } from "@/style/palette";

export interface GuidedTourStep {
  id: string;
  /**
   * Selectors CSS del que il·lumina el pas: el primer que es vegi. Sense cap,
   * la targeta va al mig de la pantalla. Si en té i no se'n veu cap (al mòbil,
   * per exemple), el pas no surt.
   */
  targets?: string[];
  title: string;
  body: string;
}

export interface GuidedTourLabels {
  /** «Visita guiada», per al nom accessible de la targeta */
  name: string;
  next: string;
  back: string;
  finish: string;
  skip: string;
  /** «2 de 6» */
  progress: (current: number, total: number) => string;
}

interface GuidedTourProps {
  open: boolean;
  steps: GuidedTourStep[];
  labels: GuidedTourLabels;
  /** `finished`: s'ha arribat al final; si no, s'ha saltat o tancat amb Esc */
  onClose: (finished: boolean) => void;
}

/** El marge entre el tros il·luminat i la vora de la llum */
const SPOTLIGHT_PADDING = 6;

/** Es veu: té mida i no està amagat */
const isVisible = (element: Element): boolean => {
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  const style = window.getComputedStyle(element);
  return style.visibility !== "hidden" && style.display !== "none";
};

/** El primer element visible d'una llista de selectors */
const findTarget = (targets: string[]): Element | null => {
  for (const selector of targets) {
    const match = Array.from(document.querySelectorAll(selector)).find(
      isVisible,
    );
    if (match) return match;
  }
  return null;
};

/** El rectangle de la llum, retallat a la finestra */
const spotlightRect = (element: Element): DOMRect => {
  const rect = element.getBoundingClientRect();
  const left = Math.max(rect.left - SPOTLIGHT_PADDING, 0);
  const top = Math.max(rect.top - SPOTLIGHT_PADDING, 0);
  const right = Math.min(rect.right + SPOTLIGHT_PADDING, window.innerWidth);
  const bottom = Math.min(rect.bottom + SPOTLIGHT_PADDING, window.innerHeight);
  return new DOMRect(left, top, right - left, bottom - top);
};

const GuidedTour = ({
  open,
  steps,
  labels,
  onClose,
}: GuidedTourProps): React.ReactElement | null => {
  const titleId = useId();
  const bodyId = useId();
  const primaryRef = useRef<HTMLButtonElement>(null);

  // Els passos que es poden fer ara: els del mig i els que tenen on anar. Es
  // decideix en obrir, perquè el recompte («2 de 6») no salti a mig camí
  const [available, setAvailable] = useState<GuidedTourStep[]>([]);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    setAvailable(
      steps.filter((step) => !step.targets || findTarget(step.targets)),
    );
    setIndex(0);
  }, [open, steps]);

  const step: GuidedTourStep | undefined = available[index];
  const isLast = index === available.length - 1;

  // On és el tros il·luminat: es torna a mirar si la finestra canvia o la
  // pàgina es desplaça
  const measure = useCallback(() => {
    if (!step?.targets) {
      setRect(null);
      return;
    }
    const target = findTarget(step.targets);
    setRect(target ? spotlightRect(target) : null);
  }, [step]);

  useLayoutEffect(() => {
    if (!open || !step) return;
    const target = step.targets ? findTarget(step.targets) : null;
    target?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    measure();
  }, [open, step, measure]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, measure]);

  // El focus, al botó principal de cada pas: Intro avança. Al tomb següent,
  // perquè el portal ja hagi penjat la targeta del document
  useEffect(() => {
    if (!open || !step) return;
    const timer = window.setTimeout(() => primaryRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [open, step]);

  // L'àncora de la targeta: el rectangle de la llum
  const anchor = useMemo<PopperProps["anchorEl"]>(
    () => (rect ? { getBoundingClientRect: () => rect } : null),
    [rect],
  );

  if (!open || !step) return null;

  const close = (finished: boolean) => onClose(finished);

  const card = (
    <Paper
      role="dialog"
      aria-modal="true"
      aria-label={labels.name}
      aria-describedby={`${titleId} ${bodyId}`}
      elevation={8}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          close(false);
        }
      }}
      sx={{
        width: 340,
        maxWidth: "calc(100vw - 32px)",
        p: 2,
        m: 1.5,
        borderRadius: `${APP_CORNER_RADIUS}px`,
      }}
    >
      <Typography variant="caption" color="text.secondary">
        {labels.progress(index + 1, available.length)}
      </Typography>
      <Typography id={titleId} component="h2" variant="h6" sx={{ mb: 1 }}>
        {step.title}
      </Typography>
      <Typography id={bodyId} variant="body2" sx={{ mb: 2 }}>
        {step.body}
      </Typography>
      <Stack direction="row" alignItems="center" gap={1}>
        {!isLast && (
          <StyledButton color="inherit" onClick={() => close(false)}>
            {labels.skip}
          </StyledButton>
        )}
        <Box sx={{ flexGrow: 1 }} />
        {index > 0 && (
          <StyledButton
            color="inherit"
            onClick={() => setIndex((previous) => previous - 1)}
          >
            {labels.back}
          </StyledButton>
        )}
        <StyledButton
          ref={primaryRef}
          variant="contained"
          onClick={() =>
            isLast ? close(true) : setIndex((previous) => previous + 1)
          }
        >
          {isLast ? labels.finish : labels.next}
        </StyledButton>
      </Stack>
    </Paper>
  );

  return (
    <Portal>
      <Box
        data-testid="guided-tour"
        sx={(theme) => ({
          position: "fixed",
          inset: 0,
          zIndex: theme.zIndex.modal + 1,
          // Sense res il·luminat, el vel ho cobreix tot
          bgcolor: rect ? "transparent" : tourScrim,
          "@media print": { display: "none" },
        })}
      >
        {rect && (
          <Box
            aria-hidden
            sx={{
              position: "fixed",
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              borderRadius: `${APP_CORNER_RADIUS}px`,
              // La llum: tot el que hi ha fora, enfosquit
              boxShadow: `0 0 0 9999px ${tourScrim}`,
              outline: 3,
              outlineColor: "primary.main",
              pointerEvents: "none",
            }}
          />
        )}
        {/* El focus el posa la visita al botó principal de cada pas */}
        <FocusTrap open disableAutoFocus>
          {rect ? (
            <Popper
              open
              anchorEl={anchor}
              placement="bottom"
              disablePortal
              // A sota del tros il·luminat; si no hi cap (el menú lateral fa
              // tota l'alçada), a sobre, al costat o a l'altre costat. I si no
              // hi cap enlloc (al mòbil, el full de la vista ocupa gairebé tota
              // la pantalla), la targeta es queda dins de la pantalla, per
              // damunt del tros il·luminat: és millor tapar-ne un tros que
              // deixar «Següent» fora de l'abast del dit (B50)
              modifiers={[
                {
                  name: "flip",
                  options: {
                    padding: 8,
                    fallbackPlacements: ["top", "right", "left"],
                  },
                },
                {
                  name: "preventOverflow",
                  options: { padding: 8, altAxis: true, tether: false },
                },
              ]}
            >
              {card}
            </Popper>
          ) : (
            <Box
              sx={{
                position: "fixed",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {card}
            </Box>
          )}
        </FocusTrap>
      </Box>
    </Portal>
  );
};

export default GuidedTour;
