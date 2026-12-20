import { describe, expect, it } from "vitest";
import {
  MAX_SEQUENCE_LINK_STEPS,
  MAX_SEQUENCE_LINK_STEP_LENGTH,
  hasSequenceLink,
  parseSequenceLink,
  withoutSequenceLink,
} from "./sequenceLink";

const parse = (query: string) => parseSequenceLink(new URLSearchParams(query));

describe("parseSequenceLink", () => {
  it("llegeix els passos separats per |", () => {
    expect(parse("steps=Rentar-se les mans|Eixugar-se")).toEqual({
      steps: [{ text: "Rentar-se les mans" }, { text: "Eixugar-se" }],
      truncated: false,
    });
  });

  it("descodifica l'UTF-8 i els +", () => {
    const link = parse(
      "steps=Esmorzar%20amb%20la%20fam%C3%ADlia|Anar+a+l'escola",
    );
    expect(link?.steps.map((step) => step.text)).toEqual([
      "Esmorzar amb la família",
      "Anar a l'escola",
    ]);
  });

  it("sense passos ni pictogrames, no hi ha enllaç", () => {
    expect(parse("")).toBeNull();
    expect(parse("steps=")).toBeNull();
    expect(parse("steps=||%20|")).toBeNull();
    expect(parse("title=Matí")).toBeNull();
  });

  it("treu els passos buits i els espais de sobres", () => {
    expect(parse("steps=%20a%20%20b%20||c")?.steps).toEqual([
      { text: "a b" },
      { text: "c" },
    ]);
  });

  it("talla els passos massa llargs i els que passen del màxim", () => {
    const long = "x".repeat(MAX_SEQUENCE_LINK_STEP_LENGTH + 10);
    const many = Array.from(
      { length: MAX_SEQUENCE_LINK_STEPS + 5 },
      (_, index) => `p${index}`,
    ).join("|");

    expect(parse(`steps=${long}`)?.steps[0].text).toHaveLength(
      MAX_SEQUENCE_LINK_STEP_LENGTH,
    );
    const link = parse(`steps=${many}`);
    expect(link?.steps).toHaveLength(MAX_SEQUENCE_LINK_STEPS);
    expect(link?.truncated).toBe(true);
  });

  it("els identificadors van amb el pas de la mateixa posició", () => {
    expect(parse("steps=a|b|c&pictos=123,,abc")?.steps).toEqual([
      { text: "a", pictogramId: 123 },
      { text: "b" },
      { text: "c" },
    ]);
  });

  it("accepta només identificadors, sense text", () => {
    expect(parse("pictos=2349,0,-4,38")?.steps).toEqual([
      { text: "", pictogramId: 2349 },
      { text: "", pictogramId: 38 },
    ]);
  });

  it("el nom i l'idioma són opcionals i es validen", () => {
    expect(parse("steps=a&title=%20El%20mat%C3%AD%20&lang=CA")).toMatchObject({
      title: "El matí",
      lang: "ca",
    });
    expect(parse("steps=a&lang=../../x")?.lang).toBeUndefined();
  });
});

describe("withoutSequenceLink", () => {
  it("treu els paràmetres de l'enllaç i deixa la resta", () => {
    const search = new URLSearchParams("steps=a&pictos=1&title=t&lang=ca&x=1");
    expect(hasSequenceLink(search)).toBe(true);
    expect(withoutSequenceLink(search)).toBe("?x=1");
    expect(withoutSequenceLink(new URLSearchParams("steps=a"))).toBe("");
  });
});
