import { act, render } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { trackEvent } from "./analytics";
import { usePageTracking } from "./usePageTracking";

vi.mock("./analytics", () => ({ trackEvent: vi.fn() }));

// Una pàgina que redirigeix de seguida, com `/create-sequence` → `/ca/...`
const Tracker = ({ redirectTo }: { redirectTo?: string }) => {
  usePageTracking();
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
      (call) => (call[1] as { page_path: string } | undefined)?.page_path ?? "",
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
});
