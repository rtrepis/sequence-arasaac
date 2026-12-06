// La visita de la vista nova: surt sola la primera vegada, no torna a sortir
// un cop vista, i es torna a fer des del menú
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  renderWithProviders,
  screen,
  userEvent,
} from "@/test/renderWithProviders";
import NewViewTour from "./NewViewTour";
import {
  hasSeenTour,
  requestTour,
} from "@features/guided-tour/hooks/tourStore";

beforeEach(() => {
  localStorage.removeItem("guidedTourSeen");
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => vi.useRealTimers());

describe("NewViewTour", () => {
  it("la primera vegada surt sola, i saltar-la la dona per vista", async () => {
    renderWithProviders(<NewViewTour kind="edit" />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(
      screen.getByRole("dialog", { name: "Guided tour" }),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Skip the tour" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(hasSeenTour("edit")).toBe(true);
    expect(hasSeenTour("view")).toBe(false);
  });

  it("ja vista, no surt sola, però es pot demanar des del menú", async () => {
    localStorage.setItem("guidedTourSeen", JSON.stringify(["view"]));
    renderWithProviders(<NewViewTour kind="view" />);
    await act(async () => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    act(() => requestTour("view"));
    expect(
      screen.getByRole("dialog", { name: "Guided tour" }),
    ).toHaveTextContent("The View");
  });
});
