// La visita guiada genèrica: va d'un pas a l'altre, salta els passos que no
// tenen on anar i diu com s'ha tancat
import { describe, expect, it, vi } from "vitest";
import React from "react";
import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from "@/test/renderWithProviders";
import GuidedTour, { type GuidedTourStep } from "./GuidedTour";

const labels = {
  name: "Visita guiada",
  next: "Següent",
  back: "Anterior",
  finish: "Fet",
  skip: "Salta la visita",
  progress: (current: number, total: number) => `${current} de ${total}`,
};

const steps: GuidedTourStep[] = [
  { id: "a", title: "Primer", body: "El primer pas" },
  // No hi és a la pàgina: no surt, i el recompte no el compta
  { id: "b", targets: ['[data-tour="no-hi-es"]'], title: "Fantasma", body: "" },
  { id: "c", title: "Darrer", body: "El darrer pas" },
];

describe("GuidedTour", () => {
  it("va endavant i enrere, i en acabar diu que s'ha acabat", async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <GuidedTour open steps={steps} labels={labels} onClose={onClose} />,
    );
    const card = screen.getByRole("dialog", { name: "Visita guiada" });
    expect(card).toHaveTextContent("1 de 2");
    expect(card).toHaveTextContent("Primer");
    // El focus, al botó principal
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Següent" })).toHaveFocus(),
    );

    await userEvent.click(screen.getByRole("button", { name: "Següent" }));
    expect(card).toHaveTextContent("2 de 2");
    expect(card).toHaveTextContent("Darrer");
    expect(screen.queryByText("Fantasma")).not.toBeInTheDocument();
    // A l'últim pas ja no es pot saltar: s'acaba
    expect(
      screen.queryByRole("button", { name: "Salta la visita" }),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(card).toHaveTextContent("Primer");
    await userEvent.click(screen.getByRole("button", { name: "Següent" }));
    await userEvent.click(screen.getByRole("button", { name: "Fet" }));
    expect(onClose).toHaveBeenCalledWith(true);
  });

  it("saltar-la o prémer Esc la tanca sense acabar", async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <GuidedTour open steps={steps} labels={labels} onClose={onClose} />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Salta la visita" }),
    );
    expect(onClose).toHaveBeenLastCalledWith(false);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(onClose).toHaveBeenLastCalledWith(false);
  });

  it("tancada, no pinta res", () => {
    renderWithProviders(
      <GuidedTour
        open={false}
        steps={steps}
        labels={labels}
        onClose={vi.fn()}
      />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
