// Proves unitàries del motor: els casos que l'estudi diu que ha de cobrir
import { describe, expect, it } from "vitest";
import { carregaLexic, enclitic, proclitic, proposaText, type Lexic } from "../src";
import lexicJson from "../src/catala/lexic-ca.json";

const lexic: Lexic = carregaLexic(lexicJson);
const text = (clau: string, opcions: Parameters<typeof proposaText>[1]): string =>
  proposaText(clau, opcions, lexic).text;

describe("pronoms febles", () => {
  it("elideix davant de vocal i de hac", () => {
    expect(proclitic("se", "1s", "rento")).toBe("em rento");
    expect(proclitic("se", "1s", "he rentat")).toBe("m'he rentat");
    expect(proclitic("se", "2s", "aixeques")).toBe("t'aixeques");
    expect(proclitic("se", "3s", "asseu")).toBe("s'asseu");
  });

  it("combina el reflexiu amb «en»", () => {
    expect(proclitic("se'n", "1s", "vaig")).toBe("me'n vaig");
    expect(proclitic("se'n", "1s", "he anat")).toBe("me n'he anat");
    expect(enclitic("se'n", "2s", "vés")).toBe("vés-te'n");
  });

  it("posa la forma reduïda darrere de vocal i la plena darrere de consonant o diftong", () => {
    expect(enclitic("se", "2s", "renta")).toBe("renta't");
    expect(enclitic("se", "2s", "vesteix")).toBe("vesteix-te");
    expect(enclitic("se", "2s", "treu")).toBe("treu-te");
  });
});

describe("nivells", () => {
  const clau = "rentar-se les mans";

  it("genera la taula de l'estudi", () => {
    expect(text(clau, { nivell: "N0" })).toBe("");
    expect(text(clau, { nivell: "N1" })).toBe("rentar");
    expect(text(clau, { nivell: "N2" })).toBe("rentar mans");
    expect(text(clau, { nivell: "N3" })).toBe("Em rento les mans");
    expect(text(clau, { nivell: "N3", persona: "2s" })).toBe("Renta't les mans");
    expect(text(clau, { nivell: "N3", persona: "3s" })).toBe("Es renta les mans");
    expect(text(clau, { nivell: "N4" })).toBe("M'he rentat les mans");
    expect(text(clau, { nivell: "N4", temps: "perifrastic" })).toBe("Em vaig rentar les mans");
    expect(text(clau, { nivell: "N4", temps: "futur" })).toBe("Em rentaré les mans");
  });

  it("fa el futur sintètic, mai «anar a + infinitiu»", () => {
    const futur = text("anar a l'escola", { nivell: "N4", temps: "futur" });
    expect(futur).toBe("Aniré a l'escola");
    expect(futur).not.toMatch(/vaig a anar/);
  });

  it("conjuga les varietats", () => {
    expect(text(clau, { nivell: "N3", varietat: "valencia" })).toBe("Em rente les mans");
    expect(text(clau, { nivell: "N3", varietat: "balear" })).toBe("Em rent les mans");
  });

  it("no toca les majúscules del complement", () => {
    expect(text("anar a Barcelona", { nivell: "N3" })).toBe("Vaig a Barcelona");
  });
});

describe("quan no n'està segur, baixa i avisa", () => {
  it("un nom no fa frase", () => {
    const proposta = proposaText("suc de taronja", { nivell: "N3", tipus: "nom" }, lexic);
    expect(proposta).toMatchObject({ text: "suc taronja", nivell: "N2", demanat: "N3", avisos: ["no-es-verb"] });
  });

  it("un infinitiu que també és nom necessita el tipus d'ARASAAC", () => {
    expect(proposaText("esmorzar", { nivell: "N3" }, lexic)).toMatchObject({ nivell: "N2", avisos: ["ambigu"] });
    expect(text("esmorzar", { nivell: "N3", tipus: "verb" })).toBe("Esmorzo");
  });

  it("un verb que no és al lèxic", () => {
    expect(proposaText("teletransportar-se", { nivell: "N3", tipus: "verb" }, lexic)).toMatchObject({
      nivell: "N2",
      avisos: ["verb-desconegut"],
    });
  });

  it("un pronom que no sap col·locar", () => {
    expect(proposaText("anar-hi", { nivell: "N3", tipus: "verb" }, lexic)).toMatchObject({
      text: "anar",
      nivell: "N2",
      avisos: ["clitic-no-suportat"],
    });
  });

  it("N5 no es genera", () => {
    expect(proposaText("rentar-se les mans", { nivell: "N5" }, lexic)).toMatchObject({ nivell: "N3", avisos: ["n5-no-es-genera"] });
  });

  it("no confon una paraula clau amb el prototip de l'objecte", () => {
    expect(proposaText("constructor", { nivell: "N3" }, lexic).nivell).toBe("N2");
  });
});
