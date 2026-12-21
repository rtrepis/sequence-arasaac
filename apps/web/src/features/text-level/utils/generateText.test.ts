import { describe, expect, it } from "vitest";
import { carregaLexic } from "@sequence-arasaac/linguistics";
import lexicData from "@sequence-arasaac/linguistics/src/catala/lexic-ca.json";
import { proposalFor, tipusOf } from "./generateText";

const lexic = carregaLexic(lexicData);

describe("el text que proposa el nivell", () => {
  it("hauria de traduir la categoria de Fitzgerald al tipus del motor", () => {
    expect(tipusOf("verb")).toBe("verb");
    expect(tipusOf("noun")).toBe("nom");
    expect(tipusOf("properNoun")).toBe("nom");
    expect(tipusOf("socialContent")).toBe("altre");
    expect(tipusOf("none")).toBeUndefined();
    expect(tipusOf(undefined)).toBeUndefined();
  });

  it("hauria de fer la frase de cada nivell a partir de la paraula", () => {
    const word = "rentar-se les mans";
    expect(proposalFor(word, "verb", { level: "N1" }, lexic).text).toBe(
      "rentar",
    );
    expect(proposalFor(word, "verb", { level: "N2" }, lexic).text).toBe(
      "rentar mans",
    );
    expect(proposalFor(word, "verb", { level: "N3" }, lexic).text).toBe(
      "Em rento les mans",
    );
    expect(
      proposalFor(word, "verb", { level: "N3", person: "2s" }, lexic).text,
    ).toBe("Renta't les mans");
    expect(
      proposalFor(word, "verb", { level: "N4", tense: "perfet" }, lexic).text,
    ).toBe("M'he rentat les mans");
    expect(proposalFor(word, "verb", { level: "N0" }, lexic).text).toBe("");
  });

  it("hauria de baixar de nivell amb un nom, i dir-ho", () => {
    const proposal = proposalFor("poma", "noun", { level: "N3" }, lexic);
    expect(proposal.text).toBe("poma");
    expect(proposal.nivell).not.toBe("N3");
  });
});
