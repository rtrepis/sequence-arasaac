import { act, render } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { trackEvent, type EditLayoutName } from "./analytics";
import { usePageTracking } from "./usePageTracking";

vi.mock("./analytics", () => ({ trackEvent: vi.fn() }));

type SentPageView = { page_path: string; edit_layout: EditLayoutName };

// Una pàgina que redirigeix de seguida, com `/create-sequence` → `/ca/...`
const Tracker = ({
  redirectTo,
  editLayout = "new",
}: {
  redirectTo?: string;
  editLayout?: EditLayoutName;
}) => {
  usePageTracking(editLayout);
  const navigate = useNavigate();
  useEffect(() => {
    if (redirectTo) navigate(redirectTo, { replace: true });
  }, [navigate, redirectTo]);
  return null;
};

const sentPaths = (): string[] =>
  vi
    .mocked(trackEvent)
    .mock.calls.map(
      (call) => (call[1] as SentPageView | undefined)?.page_path ?? "",
    );

describe("usePageTracking", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.mocked(trackEvent).mockClear();
  });

  it("compta la pàgina quan l'adreça s'ha estabilitzat", () => {
    render(
      <MemoryRouter initialEntries={["/ca/view-sequence"]}>
        <Tracker />
      </MemoryRouter>,
    );
    expect(trackEvent).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(300));

    expect(sentPaths()).toEqual(["/ca/view-sequence"]);
  });

  it("no compta l'adreça de pas d'una redirecció", () => {
    render(
      <MemoryRouter initialEntries={["/create-sequence"]}>
        <Tracker redirectTo="/ca/create-sequence" />
      </MemoryRouter>,
    );

    act(() => vi.advanceTimersByTime(300));

    expect(sentPaths()).toEqual(["/ca/create-sequence"]);
  });

  it("porta quina pantalla d'edició es veu, i canviar-la no compta una pàgina", () => {
    const { rerender } = render(
      <MemoryRouter initialEntries={["/ca/create-sequence"]}>
        <Tracker editLayout="new" />
      </MemoryRouter>,
    );
    rerender(
      <MemoryRouter initialEntries={["/ca/create-sequence"]}>
        <Tracker editLayout="classic" />
      </MemoryRouter>,
    );

    act(() => vi.advanceTimersByTime(300));

    const sent = vi
      .mocked(trackEvent)
      .mock.calls.map((call) => call[1] as SentPageView);
    expect(sent).toHaveLength(1);
    expect(sent[0].edit_layout).toBe("classic");
  });

  it("no envia mai el text de l'enllaç de passos", () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/ca/create-sequence?steps=Nom%20d'un%20infant|b&title=x&lang=ca&y=1",
        ]}
      >
        <Tracker />
      </MemoryRouter>,
    );
    act(() => vi.advanceTimersByTime(300));

    expect(sentPaths()).toEqual(["/ca/create-sequence?y=1"]);
  });
});
