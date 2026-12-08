import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from "@/test/renderWithProviders";
import { createAppStore } from "@app/store";
import { updateKeywordsActionCreator } from "@features/user-settings/store/uiSlice";
import MagicSearch from "./MagicSearch";

// La cerca real va a l'API d'ARASAAC: aquí només volem saber què s'hi envia
const getSearchPictogram = vi.fn();
vi.mock("@features/pictogram/hooks/useSearchPictogram", () => ({
  default: () => ({ getSearchPictogram }),
}));

// Keywords de prova, com les que carrega ARASAAC (sempre en minúscules)
const KEYWORDS = ["cinturó", "cinema", "nen", "posar"];

// Munta el cercador amb les keywords ja carregades a l'store de debò
const renderMagicSearch = () => {
  const store = createAppStore();
  store.dispatch(updateKeywordsActionCreator(KEYWORDS));
  renderWithProviders(<MagicSearch showHelperText={false} />, { store });
  return screen.getByRole("combobox", { name: "Magic search" });
};

beforeEach(() => {
  getSearchPictogram.mockClear();
});

describe("MagicSearch", () => {
  describe("suggeriments", () => {
    it("no hauria de suggerir res amb menys de tres lletres", async () => {
      const input = renderMagicSearch();

      await userEvent.type(input, "ci");

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("hauria de suggerir les keywords que comencen per la paraula escrita", async () => {
      const input = renderMagicSearch();

      await userEvent.type(input, "cin");

      const options = screen.getAllByRole("option").map((o) => o.textContent);
      expect(options).toEqual(["cinturó", "cinema"]);
    });
  });

  describe("tecla Tab", () => {
    it("hauria de completar amb el primer suggeriment i afegir-hi la coma", async () => {
      const input = renderMagicSearch();

      await userEvent.type(input, "cin");
      await userEvent.keyboard("{Tab}");

      expect(input).toHaveValue(" cinturó, ");
      expect(input).toHaveFocus();
    });

    it("hauria de mantenir la inicial majúscula escrita", async () => {
      const input = renderMagicSearch();

      await userEvent.type(input, "Cin");
      await userEvent.keyboard("{Tab}");

      expect(input).toHaveValue(" Cinturó, ");
    });

    it("hauria de mantenir les majúscules si tota la paraula hi és", async () => {
      const input = renderMagicSearch();

      await userEvent.type(input, "CIN");
      await userEvent.keyboard("{Tab}");

      expect(input).toHaveValue(" CINTURÓ, ");
    });

    it("hauria de completar només la paraula actual, no les d'abans", async () => {
      const input = renderMagicSearch();

      await userEvent.type(input, "nen, CIN");
      await userEvent.keyboard("{Tab}");

      expect(input).toHaveValue("nen, CINTURÓ, ");
    });

    it("hauria de completar el suggeriment triat amb les fletxes", async () => {
      const input = renderMagicSearch();

      await userEvent.type(input, "Cin");
      await userEvent.keyboard("{ArrowDown}{Tab}");

      expect(input).toHaveValue(" Cinema, ");
    });

    it("sense cap suggeriment, hauria d'afegir només la coma", async () => {
      const input = renderMagicSearch();

      await userEvent.type(input, "Xyz");
      await userEvent.keyboard("{Tab}");

      expect(input).toHaveValue("Xyz, ");
    });
  });

  it("en triar un suggeriment amb el ratolí, hauria de mantenir les majúscules", async () => {
    const input = renderMagicSearch();

    await userEvent.type(input, "CIN");
    await userEvent.click(screen.getByRole("option", { name: "cinema" }));

    expect(input).toHaveValue(" CINEMA, ");
  });

  it("en cercar, hauria d'enviar cada paraula amb la seva posició i buidar el camp", async () => {
    const input = renderMagicSearch();

    await userEvent.type(input, "Nen, posar");
    await userEvent.click(screen.getByRole("button", { name: "To search" }));

    await waitFor(() => expect(getSearchPictogram).toHaveBeenCalledTimes(2));
    expect(getSearchPictogram).toHaveBeenNthCalledWith(1, "Nen", 0, false);
    expect(getSearchPictogram).toHaveBeenNthCalledWith(2, "posar", 1, false);
    await waitFor(() => expect(input).toHaveValue(""));
  });
});
