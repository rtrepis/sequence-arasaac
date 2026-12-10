import { describe, expect, it } from "vitest";
import {
  renderWithProviders,
  screen,
  userEvent,
} from "@/test/renderWithProviders";
import SettingCardSearchOrder from "./SettingCardSearchOrder";

describe("SettingCardSearchOrder", () => {
  it("hauria de partir de l'ordre d'ARASAAC", () => {
    renderWithProviders(<SettingCardSearchOrder />);

    expect(screen.getByRole("button", { name: "ARASAAC" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByText("Pictograms appear in the order ARASAAC gives them."),
    ).toBeInTheDocument();
  });

  it("hauria de desar a l'estat l'opció triada i explicar-la", async () => {
    const { store } = renderWithProviders(<SettingCardSearchOrder />);

    await userEvent.click(screen.getByRole("button", { name: "Schematic" }));
    expect(store.getState().ui.searchOrder).toBe("schematic-first");
    expect(
      screen.getByText(
        "Schematic ones first, simpler and more abstract. Within each group, the ARASAAC order.",
      ),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Descriptive" }));
    expect(store.getState().ui.searchOrder).toBe("schematic-last");
  });
});
