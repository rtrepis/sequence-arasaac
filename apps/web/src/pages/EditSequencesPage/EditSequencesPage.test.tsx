// L'interruptor de la pantalla d'edició a l'escriptori (pla dels estils, pas
// 10; D26 i Q4): es passa a la nova i es torna a la d'abans, i la tria es
// recorda en aquest navegador. El botó de tornar a la d'abans és a la barra de
// baix, al costat de la cerca. (jsdom no és un mòbil: és l'escriptori.)
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  renderWithProviders,
  screen,
  userEvent,
  within,
} from "@/test/renderWithProviders";
import EditSequencesPage from "./EditSequencesPage";

// Les paraules clau d'ARASAAC no fan res aquí, i sense xarxa la crida falla
vi.mock("@features/pictogram/hooks/useArasaacKeywords", () => ({
  default: () => undefined,
}));

afterEach(() => localStorage.removeItem("editLayout"));

describe("EditSequencesPage a l'escriptori", () => {
  it("passa a l'edició nova i en torna, i ho recorda", async () => {
    const { unmount } = renderWithProviders(<EditSequencesPage />);
    // La d'abans: sense barra de baix, i ja sense pestanyes de seqüències
    // (es trien al menú lateral)
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.queryByTestId("edit-bottom-bar")).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Try the new editor" }),
    );
    // La nova: amb la capçalera i la barra de baix
    expect(screen.getByTestId("edit-bottom-bar")).toBeInTheDocument();
    expect(localStorage.getItem("editLayout")).toBe("new");

    // Es recorda en tornar a obrir l'edició
    unmount();
    renderWithProviders(<EditSequencesPage />);
    expect(screen.getByTestId("edit-bottom-bar")).toBeInTheDocument();

    // El botó de tornar és a la barra de baix, al costat de la cerca
    await userEvent.click(
      within(screen.getByTestId("edit-bottom-bar")).getByRole("button", {
        name: "Back to the previous editor",
      }),
    );
    expect(screen.queryByTestId("edit-bottom-bar")).not.toBeInTheDocument();
    expect(localStorage.getItem("editLayout")).toBe("classic");
  });
});
