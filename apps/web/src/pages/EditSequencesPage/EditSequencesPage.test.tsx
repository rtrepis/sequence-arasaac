// L'interruptor de la pantalla d'edició a l'escriptori (pla dels estils, pas
// 10; D26 i Q4): la nova surt per defecte, es torna a la d'abans i se'n torna
// a passar a la nova, i la tria es recorda en aquest navegador. El botó de tornar a la d'abans és al menú
// lateral de la vista nova. (jsdom no és un mòbil: és l'escriptori.)
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  renderWithProviders,
  screen,
  userEvent,
  within,
} from "@/test/renderWithProviders";
import { resetEditLayoutForTests } from "@features/sequence/hooks/useEditLayout";
import LayoutShell from "@components/AppShell/LayoutShell";
import EditSequencesPage from "./EditSequencesPage";

// Les paraules clau d'ARASAAC no fan res aquí, i sense xarxa la crida falla
vi.mock("@features/pictogram/hooks/useArasaacKeywords", () => ({
  default: () => undefined,
}));

afterEach(() => {
  localStorage.removeItem("editLayout");
  resetEditLayoutForTests();
});

describe("EditSequencesPage a l'escriptori", () => {
  it("sense cap tria, surt l'edició nova", () => {
    renderWithProviders(<EditSequencesPage />);
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.getByTestId("edit-bottom-bar")).toBeInTheDocument();
  });

  it("passa a l'edició nova i en torna, i ho recorda", async () => {
    localStorage.setItem("editLayout", "classic");
    resetEditLayoutForTests();
    const { unmount } = renderWithProviders(<EditSequencesPage />);
    // La d'abans, amb les pestanyes de seqüències
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.queryByTestId("edit-bottom-bar")).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Try the new editor" }),
    );
    // La nova: sense pestanyes (les seqüències són al menú lateral), amb la
    // capçalera i la barra de baix
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.getByTestId("edit-bottom-bar")).toBeInTheDocument();
    expect(localStorage.getItem("editLayout")).toBe("new");

    // Es recorda en tornar a obrir l'edició, també després de recarregar
    unmount();
    resetEditLayoutForTests();
    renderWithProviders(
      <LayoutShell>
        <EditSequencesPage />
      </LayoutShell>,
    );
    expect(screen.getByTestId("edit-bottom-bar")).toBeInTheDocument();

    // El botó de tornar és al menú lateral, i no a la barra de baix
    expect(
      within(screen.getByTestId("edit-bottom-bar")).queryByRole("button", {
        name: "Back to the previous editor",
      }),
    ).not.toBeInTheDocument();
    // Als tests és la tauleta: a la tira d'icones no hi és (com les
    // seqüències), i surt amb el menú desplegat
    expect(
      screen.queryByRole("button", { name: "Back to the previous editor" }),
    ).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Expand menu" }));
    await userEvent.click(
      await screen.findByRole("button", {
        name: "Back to the previous editor",
      }),
    );
    // La d'abans: la barra de dalt amb el logotip, i sense barra de baix
    expect(
      screen.getByRole("button", { name: "Main menu" }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("edit-bottom-bar")).not.toBeInTheDocument();
    expect(localStorage.getItem("editLayout")).toBe("classic");
  });
});

describe("la barra de l'app segons l'edició", () => {
  const page = (
    <LayoutShell>
      <EditSequencesPage />
    </LayoutShell>
  );

  it("amb l'edició d'abans, el logotip obre el calaix i no hi ha menú lateral", () => {
    localStorage.setItem("editLayout", "classic");
    resetEditLayoutForTests();
    renderWithProviders(page);
    expect(
      screen.getByRole("button", { name: "Main menu" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Menu" }),
    ).not.toBeInTheDocument();
  });

  it("en triar la nova, surt el menú lateral amb les seqüències", async () => {
    localStorage.setItem("editLayout", "classic");
    resetEditLayoutForTests();
    renderWithProviders(page);
    await userEvent.click(
      screen.getByRole("button", { name: "Try the new editor" }),
    );
    // A jsdom cap mida no coincideix: és la tauleta, amb la tira d'icones, i
    // la pestanya obre el menú sencer, amb les seqüències
    expect(
      screen.queryByRole("button", { name: "Main menu" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getAllByRole("button", { name: "Expand menu" })[0],
    );
    expect(
      await screen.findByRole("list", { name: "Document sequences" }),
    ).toBeInTheDocument();
  });
});
