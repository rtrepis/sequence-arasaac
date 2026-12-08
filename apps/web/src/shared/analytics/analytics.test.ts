import { afterEach, describe, expect, it, vi } from "vitest";
import { trackEvent, yesNo } from "./analytics";

describe("trackEvent", () => {
  afterEach(() => {
    delete window.gtag;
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
});
