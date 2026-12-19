import { afterEach, describe, expect, it, vi } from "vitest";
import { trackEvent, yesNo } from "./analytics";
import { captureInPostHog } from "./posthog";

vi.mock("./posthog", () => ({ captureInPostHog: vi.fn() }));

describe("trackEvent", () => {
  afterEach(() => {
    delete window.gtag;
    vi.mocked(captureInPostHog).mockClear();
  });

  it("envia l'esdeveniment amb el nom i els paràmetres", () => {
    const gtag = vi.fn();
    window.gtag = gtag;

    trackEvent("file_save", { kind: "style" });

    expect(gtag).toHaveBeenCalledWith("event", "file_save", { kind: "style" });
  });

  it("els esdeveniments sense paràmetres se n'envien sense", () => {
    const gtag = vi.fn();
    window.gtag = gtag;

    trackEvent("fullscreen_enter");

    expect(gtag).toHaveBeenCalledWith("event", "fullscreen_enter", undefined);
  });

  it("sense GA carregat no fa res ni falla", () => {
    expect(() => trackEvent("text_block_add")).not.toThrow();
  });

  it("els sí o no van com a text", () => {
    expect(yesNo(true)).toBe("yes");
    expect(yesNo(false)).toBe("no");
  });

  it("també l'envia a PostHog, amb els mateixos paràmetres", () => {
    trackEvent("file_save", { kind: "style" });

    expect(captureInPostHog).toHaveBeenCalledWith("file_save", {
      kind: "style",
    });
  });

  it("a PostHog, la vista de pàgina va com a $pageview amb l'adreça del router i la pantalla", () => {
    trackEvent("page_view", {
      page_path: "/ca",
      page_location: "https://example.com/ca",
      page_title: "SequenciAAC",
      edit_layout: "classic",
    });

    expect(captureInPostHog).toHaveBeenCalledWith("$pageview", {
      $current_url: "https://example.com/ca",
      $pathname: "/ca",
      edit_layout: "classic",
    });
  });
});
