import { describe, expect, it, vi } from "vitest";
import { captureInPostHog, initPostHog } from "./posthog";

const init = vi.fn();
vi.mock("posthog-js", () => ({ default: { init, capture: vi.fn() } }));

describe("initPostHog", () => {
  it("fora de la web publicada no carrega PostHog ni falla", async () => {
    initPostHog();
    captureInPostHog("text_block_add");
    await Promise.resolve();

    expect(init).not.toHaveBeenCalled();
  });
});
