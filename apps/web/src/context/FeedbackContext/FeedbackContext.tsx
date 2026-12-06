import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  ReactNode,
  ReactElement,
} from "react";

// Tipus per al Snackbar
export type SnackbarSeverity = "success" | "error" | "warning" | "info";

export interface SnackbarOptions {
  message: string;
  severity?: SnackbarSeverity;
  duration?: number;
}

// Tipus per al Progress
export interface ProgressOptions {
  current: number;
  total: number;
  message?: string;
}

// Tipus per al Backdrop
export interface BackdropOptions {
  message?: string;
}

// Estat del context
interface FeedbackState {
  snackbar: {
    open: boolean;
    message: string;
    severity: SnackbarSeverity;
    duration: number;
  };
  progress: {
    open: boolean;
    current: number;
    total: number;
    message: string;
  };
  backdrop: {
    open: boolean;
    message: string;
  };
}

// Les accions del context. Van separades de l'estat: les fan servir una
// trentena de components (la pàgina de vista sencera, entre ells) i, si l'estat
// anés amb elles, obrir o tancar un avís els tornaria a pintar tots
interface FeedbackContextValue {
  showSnackbar: (options: SnackbarOptions) => void;
  hideSnackbar: () => void;
  showProgress: (options: ProgressOptions) => void;
  updateProgress: (current: number) => void;
  hideProgress: () => void;
  showBackdrop: (options?: BackdropOptions) => void;
  hideBackdrop: () => void;
}

// Estat inicial
const initialState: FeedbackState = {
  snackbar: {
    open: false,
    message: "",
    severity: "info",
    duration: 3000,
  },
  progress: {
    open: false,
    current: 0,
    total: 0,
    message: "",
  },
  backdrop: {
    open: false,
    message: "",
  },
};

// Crear els contextos: les accions (estables) i l'estat (canvia a cada avís)
const FeedbackContext = createContext<FeedbackContextValue | undefined>(
  undefined,
);
const FeedbackStateContext = createContext<FeedbackState | undefined>(
  undefined,
);

// Props del Provider
interface FeedbackProviderProps {
  children: ReactNode;
}

// Provider component
export const FeedbackProvider = ({
  children,
}: FeedbackProviderProps): ReactElement => {
  const [state, setState] = useState<FeedbackState>(initialState);

  // Snackbar handlers
  const showSnackbar = useCallback((options: SnackbarOptions) => {
    setState((prev) => ({
      ...prev,
      snackbar: {
        open: true,
        message: options.message,
        severity: options.severity ?? "info",
        duration: options.duration ?? 3000,
      },
    }));
  }, []);

  const hideSnackbar = useCallback(() => {
    setState((prev) => ({
      ...prev,
      snackbar: {
        ...prev.snackbar,
        open: false,
      },
    }));
  }, []);

  // Progress handlers
  const showProgress = useCallback((options: ProgressOptions) => {
    setState((prev) => ({
      ...prev,
      progress: {
        open: true,
        current: options.current,
        total: options.total,
        message: options.message ?? "",
      },
    }));
  }, []);

  const updateProgress = useCallback((current: number) => {
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        current,
      },
    }));
  }, []);

  const hideProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        open: false,
        current: 0,
        total: 0,
      },
    }));
  }, []);

  // Backdrop handlers
  const showBackdrop = useCallback((options?: BackdropOptions) => {
    setState((prev) => ({
      ...prev,
      backdrop: {
        open: true,
        message: options?.message ?? "",
      },
    }));
  }, []);

  const hideBackdrop = useCallback(() => {
    setState((prev) => ({
      ...prev,
      backdrop: {
        ...prev.backdrop,
        open: false,
      },
    }));
  }, []);

  // Totes les accions són `useCallback` sense dependències: l'objecte no
  // canvia mai, i els qui només criden accions no es tornen a pintar
  const value = useMemo<FeedbackContextValue>(
    () => ({
      showSnackbar,
      hideSnackbar,
      showProgress,
      updateProgress,
      hideProgress,
      showBackdrop,
      hideBackdrop,
    }),
    [
      showSnackbar,
      hideSnackbar,
      showProgress,
      updateProgress,
      hideProgress,
      showBackdrop,
      hideBackdrop,
    ],
  );

  return (
    <FeedbackContext.Provider value={value}>
      <FeedbackStateContext.Provider value={state}>
        {children}
      </FeedbackStateContext.Provider>
    </FeedbackContext.Provider>
  );
};

/**
 * L'estat de l'avís, el progrés i el backdrop: només per als qui els pinten o
 * hi reaccionen. Qui el llegeix es torna a pintar a cada avís.
 */
export const useFeedbackState = (): FeedbackState => {
  const context = useContext(FeedbackStateContext);
  if (context === undefined) {
    throw new Error("useFeedbackState ha de ser usat dins de FeedbackProvider");
  }
  return context;
};

// Hook per usar les accions del context
export const useFeedback = (): FeedbackContextValue => {
  const context = useContext(FeedbackContext);
  if (context === undefined) {
    throw new Error("useFeedback ha de ser usat dins de FeedbackProvider");
  }
  return context;
};

export default FeedbackContext;
