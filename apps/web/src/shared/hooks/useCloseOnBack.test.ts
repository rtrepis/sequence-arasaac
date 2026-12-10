import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import useCloseOnBack from "./useCloseOnBack";

// Un dispositiu tàctil: el gest d'enrere només hi és al mòbil i la tauleta
const touchMatchMedia = (query: string): MediaQueryList =>
  ({
    matches: query === "(pointer: coarse)",
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;

describe("useCloseOnBack", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    window.matchMedia = touchMatchMedia;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("hauria de tancar la capa amb el gest d'enrere sense sortir de la pàgina", async () => {
    const onClose = vi.fn();
    const before = window.history.length;
    renderHook(() => useCloseOnBack(true, onClose));
    expect(window.history.length).toBe(before + 1);

    window.history.back();

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("hauria de treure la seva entrada si la capa es tanca d'una altra manera", async () => {
    const onClose = vi.fn();
    const { rerender } = renderHook(
      ({ open }: { open: boolean }) => useCloseOnBack(open, onClose),
      { initialProps: { open: true } },
    );
    expect(window.history.state).toMatchObject({
      appLayer: expect.any(String),
    });

    rerender({ open: false });

    await waitFor(() => expect(window.history.state?.appLayer).toBeUndefined());
    expect(onClose).not.toHaveBeenCalled();
  });

  it("no hauria de tocar l'historial fora dels dispositius tàctils", () => {
    window.matchMedia = originalMatchMedia;
    const before = window.history.length;
    renderHook(() => useCloseOnBack(true, vi.fn()));
    expect(window.history.length).toBe(before);
  });
});
