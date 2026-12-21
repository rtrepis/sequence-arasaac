import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parseSaacFile } from "@features/sequence/style/saacFile";
import type { DocumentSAAC, SequenceStyle } from "@/types/document";
import type { Border, Font, PictSequence } from "@/types/sequence";
import {
  diffStyle,
  mergeDeep,
  resolveCardStyle,
  resolveStyle,
} from "./cascade";
import { sameColor } from "./fitzgerald";
import { ParseContext, ParsedSaac, parseSaac } from "./parse";
import {
  SerializeContext,
  buildStyleFileV3,
  documentToV3,
  serializeSaac,
} from "./serialize";
import { documentFromV3 } from "./toRedux";
import { saacBlob, saacFileName } from "./download";
import type { ResolvedCardStyle, V3Style } from "./types";

// Proves del model v3: migració, anada i tornada, cascada i detecció del
// format. Les fixtures de `test/fixtures/saac/` no es toquen mai (vegeu-ne el
// README); les 11–15 són les del format v3.

const FIXTURES = path.resolve(__dirname, "../../../../test/fixtures/saac");
const readText = (name: string): string =>
  fs.readFileSync(path.join(FIXTURES, name), "utf8");

/** Estil per defecte d'un usuari qualsevol, diferent del de totes les fixtures. */
const USER_DEFAULT: SequenceStyle = {
  pictSequence: {
    numbered: false,
    textPosition: "bottom",
    font: { family: "Lato", color: "#111111", size: 1.1 },
    numberFont: { family: "Lato", color: "#111111", size: 1.1 },
    borderIn: { color: "fitzgerald", radius: 10, size: 3 },
    borderOut: { color: "#123456", radius: 5, size: 1 },
  },
  pictApiAra: {
    skin: "black",
    hair: "red",
    fitzgerald: "#666666",
    color: true,
  },
  view: {
    sizePict: 1.3,
    pictSpaceBetween: 2.5,
    alignmentH: "right",
    alignmentV: "bottom",
    sequenceSpaceBetween: 4,
  },
};

const USER_PAGE = {
  size: "A3",
  orientation: "portrait",
  direction: "column",
} as const;

const NOW = "2026-09-29T10:00:00.000Z";

let counter = 0;
const context: ParseContext = {
  userDefault: USER_DEFAULT,
  userPage: USER_PAGE,
  newDocumentId: () => "doc-nou",
  now: NOW,
};
const serializeContext: SerializeContext = {
  userDefault: USER_DEFAULT,
  userPage: USER_PAGE,
  newId: (prefix) => `${prefix}_${(counter += 1)}`,
  now: NOW,
};

const parseDocument = (name: string) => {
  const parsed = parseSaac(readText(name), context);
  if (parsed.kind !== "document")
    throw new Error(`${name}: esperava un document, ha sortit ${parsed.kind}`);
  return parsed;
};

// --- Com es pintava una targeta abans del v3 ---

/**
 * L'estil que pintava `PictogramCard` fins ara, a partir del document que en
 * treia el lector d'abans. És la referència de la invariant de la migració.
 */
const legacyCardStyle = (
  pict: PictSequence,
  document: DocumentSAAC,
  key: number,
) => {
  const style = document.defaultSettings!;
  const card = style.pictSequence;
  return {
    skin: pict.img.settings.skin,
    hair: pict.img.settings.hair,
    color: pict.img.settings.color,
    fitzgerald: pict.img.settings.fitzgerald,
    numbered: card.numbered,
    // Sense posició no es pintava el text, que és el que fa «none»
    textPosition: pict.settings.textPosition ?? "none",
    font: pict.settings.font ?? card.font,
    numberFont: pict.settings.numberFont ?? card.numberFont ?? card.font,
    borderIn: pict.settings.borderIn ?? card.borderIn,
    borderOut: pict.settings.borderOut ?? card.borderOut,
    view: document.viewSettings[key],
  };
};

const sortedPicts = (sequence: PictSequence[]) =>
  [...sequence].sort((a, b) => a.indexSequence - b.indexSequence);

const LEGACY_FIXTURES = [
  "01-una-pestanya.saac",
  "02-diverses-pestanyes.saac",
  "03-fonts-personalitzades.saac",
  "04-molts-pictogrames.saac",
  "06-format-antic-sense-viewsettings.saac",
  "07-format-primitiu-sequence.saac",
  "08-esquema-2-sequencia.saac",
  "10-estil-parcial.saac",
  "11-una-pestanya.saac.txt",
  "12-imatge-repetida.saac",
];

describe("migració dels formats antics", () => {
  it.each(LEGACY_FIXTURES)(
    "%s: cada targeta es veu igual abans i després",
    (name) => {
      const legacy = parseSaacFile(JSON.parse(readText(name)), {
        userDefault: USER_DEFAULT,
        newId: () => "doc-nou",
      });
      if (legacy.kind !== "document") throw new Error("no és un document");
      const { file, document } = parseDocument(name);

      const keys = Object.keys(legacy.document.content)
        .map(Number)
        .sort((a, b) => a - b)
        .filter((key) => legacy.document.content[key].length > 0);
      expect(file.sequences).toHaveLength(keys.length);

      keys.forEach((key, s) => {
        const sequence = file.sequences[s];
        const before = sortedPicts(legacy.document.content[key]);
        expect(sequence.pictograms).toHaveLength(before.length);

        before.forEach((pict, p) => {
          const old = legacyCardStyle(pict, legacy.document, key);
          const now = resolveStyle(
            file,
            sequence.id,
            sequence.pictograms[p].id,
          ) as ResolvedCardStyle;

          expect(now.card.numbered).toBe(old.numbered);
          expect(now.card.textPosition).toBe(old.textPosition);
          expect(now.card.font).toEqual(old.font);
          expect(now.card.numberFont).toEqual(old.numberFont);
          expect(now.card.borderIn).toEqual(old.borderIn);
          expect(now.card.borderOut).toEqual(old.borderOut);
          expect(now.view).toEqual(old.view);
          // El Fitzgerald: el mateix color (la forma curta i les majúscules
          // no compten)
          expect(sameColor(now.pictogram.fitzgerald, old.fitzgerald!)).toBe(
            true,
          );
          // Pell, cabell i color: només es pinten en un pictograma d'ARASAAC,
          // i només els que el pictograma admet (i per tant portava)
          if (sequence.pictograms[p].image.source === "arasaac") {
            if (old.skin !== undefined)
              expect(now.pictogram.skin).toBe(old.skin);
            if (old.hair !== undefined)
              expect(now.pictogram.hair).toBe(old.hair);
            if (old.color !== undefined)
              expect(now.pictogram.color).toBe(old.color);
            // I Redux continua sabent quines opcions admet (abans ho deia que
            // en portés el valor; ara, `variants`)
            const loaded = sortedPicts(document.content[s])[p];
            expect([...(loaded.img.variants ?? [])].sort()).toEqual(
              (["skin", "hair", "color"] as const)
                .filter((k) => pict.img.settings[k] !== undefined)
                .sort(),
            );
          }
        });
      });
    },
  );

  it("les seqüències buides desapareixen, i l'ordre es conserva", () => {
    const { file, document } = parseDocument("02-diverses-pestanyes.saac");
    // 02: quatre pestanyes (3, 5, 4 i 0 pictogrames)
    expect(file.sequences.map((s) => s.pictograms.length)).toEqual([3, 5, 4]);
    expect(Object.keys(document.content)).toEqual(["0", "1", "2"]);
    // La pestanya activa (la 2) continua sent la mateixa
    expect(file.ui?.activeSequence).toBe(file.sequences[2].id);
    expect(document.activeSAAC).toBe(2);
  });

  it("els pictogrames s'ordenen per `indexSequence`", () => {
    const raw = JSON.parse(readText("01-una-pestanya.saac"));
    raw.documentState.content["0"].reverse();
    const parsed = parseSaac(JSON.stringify(raw), context);
    if (parsed.kind !== "document") throw new Error();
    const words = parsed.file.sequences[0].pictograms.map((p) => p.word);
    const original = parseDocument("01-una-pestanya.saac").file.sequences[0]
      .pictograms;
    expect(words).toEqual(original.map((p) => p.word));
  });

  it("les imatges pròpies repetides es guarden un sol cop", () => {
    const { file } = parseDocument("12-imatge-repetida.saac");
    const assets = Object.values(file.assets ?? {});
    // Una data URL tres cops i una URL del núvol dues vegades
    expect(assets).toHaveLength(2);
    expect(assets.filter((a) => a.data)).toHaveLength(1);
    expect(assets.filter((a) => a.url)).toHaveLength(1);
    const refs = file.sequences
      .flatMap((s) => s.pictograms)
      .map((p) => (p.image.source === "own" ? p.image.asset : null))
      .filter(Boolean);
    expect(refs).toHaveLength(5);
    expect(new Set(refs).size).toBe(2);
    // El fitxer desat també
    expect(serializeSaac(file).split("base64,").length - 1).toBe(1);
  });

  it("la categoria es dedueix del color, i la resta de colors queden com a retoc", () => {
    const { file } = parseDocument("04-molts-pictogrames.saac");
    const picts = file.sequences.flatMap((s) => s.pictograms);
    expect(
      picts.every((p) => p.style?.pictogram?.fitzgerald === undefined),
    ).toBe(true);
    expect(new Set(picts.map((p) => p.category))).toEqual(
      new Set(["verb", "noun", "descriptive", "socialContent"]),
    );
  });

  it("un color que no és de cap categoria es conserva com a retoc", () => {
    const raw = JSON.parse(readText("07-format-primitiu-sequence.saac"));
    raw.sequence[0].img.settings.fitzgerald = "#FFCD94";
    const parsed = parseSaac(JSON.stringify(raw), context);
    if (parsed.kind !== "document") throw new Error();
    const pict = parsed.file.sequences[0].pictograms[0];
    expect(pict.category).toBeUndefined();
    expect(pict.style?.pictogram?.fitzgerald).toBe("#FFCD94");
  });

  it("un pictograma sense cap Fitzgerald pren el color `none` (C11)", () => {
    const raw = JSON.parse(readText("07-format-primitiu-sequence.saac"));
    delete raw.sequence[0].img.settings.fitzgerald;
    const parsed = parseSaac(JSON.stringify(raw), context);
    if (parsed.kind !== "document") throw new Error();
    const { sequences } = parsed.file;
    const resolved = resolveStyle(
      parsed.file,
      sequences[0].id,
      sequences[0].pictograms[0].id,
    );
    expect(resolved?.pictogram.fitzgerald).toBe("#666666");
  });

  it("la pàgina dels documents antics és la de qui obre", () => {
    const { file, document } = parseDocument("01-una-pestanya.saac");
    expect(file.page).toEqual({
      size: "A3",
      orientation: "portrait",
      direction: "column",
      sequenceGap: 4,
      layout: "flow",
    });
    expect(document.layout).toEqual({
      pageSize: "A3",
      orientation: "portrait",
      direction: "column",
    });
  });

  it("`settings.fontSize` s'ignora: la mida ve de l'estil", () => {
    const { file } = parseDocument("10-estil-parcial.saac");
    // 10 porta fontSize: 1 a cada pictograma i una lletra de 1,3 a l'estil
    const resolved = resolveStyle(
      file,
      file.sequences[0].id,
      file.sequences[0].pictograms[0].id,
    );
    expect(resolved?.card.font.size).toBe(1.3);
    expect(serializeSaac(file)).not.toContain("fontSize");
  });

  it("avisa que és antic, i si no portava estil", () => {
    expect(parseDocument("01-una-pestanya.saac").notices).toEqual({
      legacy: true,
      withoutStyle: true,
      newerVersion: false,
    });
    expect(parseDocument("02-diverses-pestanyes.saac").notices).toEqual({
      legacy: true,
      withoutStyle: false,
      newerVersion: false,
    });
  });
});

describe("detecció del format", () => {
  it("un `.saac.txt` s'obre igual que un `.saac`", () => {
    const txt = parseDocument("11-una-pestanya.saac.txt");
    const saac = parseDocument("01-una-pestanya.saac");
    expect(txt.document.content).toEqual(saac.document.content);
  });

  it("un fitxer malmès no s'obre", () => {
    expect(parseSaac(readText("13-malmes.saac"), context)).toEqual({
      kind: "invalid",
    });
    expect(parseSaac("{}", context).kind).toBe("invalid");
    expect(parseSaac("[1,2]", context).kind).toBe("invalid");
    expect(
      parseSaac(
        '{"format":"sequenciaac","kind":"document","schemaVersion":3}',
        context,
      ).kind,
    ).toBe("invalid");
  });

  it("una versió més nova s'obre, avisa i conserva el que no coneix", () => {
    const parsed = parseDocument("14-versio-99.saac");
    expect(parsed.notices.newerVersion).toBe(true);
    const again = documentToV3(parsed.document, serializeContext);
    const raw = JSON.parse(readText("14-versio-99.saac"));
    expect(again.camp_del_futur).toEqual(raw.camp_del_futur);
    expect((again.page as unknown as Record<string, unknown>).marges_nous).toBe(
      3,
    );
    expect((again.style as unknown as Record<string, unknown>).ombres).toBe(
      true,
    );
    expect(again.sequences[0].title).toBe("Matí");
    expect(again.sequences[0].pictograms[0].animacio).toBe("bota");
    expect(again.meta.createdAt).toBe("2031-01-01T00:00:00.000Z");
    // Es desa amb la versió que coneix l'app
    expect(again.schemaVersion).toBe(3);
  });

  it("un document en paper Carta s'obre en Carta i es torna a desar igual", () => {
    const { file, document } = parseDocument("15-paper-carta.saac");
    expect(file.page.size).toBe("LETTER");
    expect(document.layout?.pageSize).toBe("LETTER");
    expect(JSON.parse(serializeSaac(file))).toEqual(
      JSON.parse(readText("15-paper-carta.saac")),
    );
    expect(documentToV3(document, serializeContext).page.size).toBe("LETTER");
  });

  // És el que fa una versió de l'app anterior al paper Carta amb el 15: el
  // document s'obre igualment, amb la pàgina de qui l'obre. Per això afegir
  // una mida no demana una versió nova de l'esquema
  it("una mida de pàgina que l'app no coneix cau a la de qui obre", () => {
    const unknown = readText("15-paper-carta.saac").replace(
      '"size":"LETTER"',
      '"size":"B5"',
    );
    const parsed = parseSaac(unknown, context);
    if (parsed.kind !== "document") throw new Error();
    expect(parsed.file.page.size).toBe(USER_PAGE.size);
  });

  it("el tipus es decideix pel contingut: un estil és un estil", () => {
    const style = parseSaac(readText("09-esquema-2-estil.saacstyle"), context);
    expect(style.kind).toBe("style");
    const onlySettings = parseSaac(
      readText("05-nomes-configuracio.saac"),
      context,
    );
    expect(onlySettings.kind).toBe("style");

    const v3Style = serializeSaac(buildStyleFileV3(USER_DEFAULT, "El meu"));
    const parsed = parseSaac(v3Style, context) as Extract<
      ParsedSaac,
      { kind: "style" }
    >;
    expect(parsed.kind).toBe("style");
    expect(parsed.title).toBe("El meu");
    expect(parsed.style.pictSequence).toEqual(USER_DEFAULT.pictSequence);
    expect(parsed.style.pictApiAra).toEqual(USER_DEFAULT.pictApiAra);
  });

  it("un fitxer d'estil no porta pàgina ni res més", () => {
    const file = buildStyleFileV3(USER_DEFAULT);
    expect(Object.keys(file).sort()).toEqual(
      ["format", "kind", "schemaVersion", "style"].sort(),
    );
  });
});

describe("anada i tornada", () => {
  it.each(LEGACY_FIXTURES)("%s: parse(serialize(doc)) és el mateix", (name) => {
    const { file } = parseDocument(name);
    const text = serializeSaac(file);
    const again = parseSaac(text, context);
    if (again.kind !== "document") throw new Error();
    expect(JSON.parse(serializeSaac(again.file))).toEqual(JSON.parse(text));
  });

  it.each(LEGACY_FIXTURES)(
    "%s: Redux → v3 → Redux → v3 dona el mateix fitxer",
    (name) => {
      const { file, document } = parseDocument(name);
      const again = documentToV3(document, serializeContext);
      expect(again).toEqual({
        ...file,
        meta: { ...file.meta, updatedAt: NOW },
      });
      expect(documentFromV3(again)).toEqual(document);
    },
  );

  it("els identificadors del fitxer es conserven, i els repetits se'n generen de nous", () => {
    const { document, file } = parseDocument("01-una-pestanya.saac");
    const [first, second, ...rest] = document.content[0];
    const pasted: DocumentSAAC = {
      ...document,
      sequenceIds: undefined,
      content: { 0: [first, { ...second, id: first.id }, ...rest] },
    };
    const again = documentToV3(pasted, serializeContext);
    const ids = again.sequences[0].pictograms.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[0]).toBe(file.sequences[0].pictograms[0].id);
    // Sense identificador, la seqüència en rep un que depèn de la posició
    expect(again.sequences[0].id).toBe("seq_1");
    expect(documentToV3(pasted, serializeContext).sequences[0].id).toBe(
      "seq_1",
    );
  });
});

describe("cascada", () => {
  const style: V3Style = {
    pictogram: {
      skin: "white",
      hair: "brown",
      color: true,
      fitzgerald: {
        properNoun: "#FFEB3B",
        noun: "#FF9800",
        verb: "#4CAF50",
        descriptive: "#2196F3",
        socialContent: "#9C27B0",
        miscellaneous: "#FFFFFF",
        none: "#666666",
      },
    },
    card: {
      numbered: true,
      textPosition: "top",
      font: { family: "Roboto", color: "#000000", size: 1 },
      numberFont: { family: "Roboto", color: "#000000", size: 1 },
      borderIn: { color: "fitzgerald", radius: 20, size: 2 },
      borderOut: { color: "#1565c0", radius: 8, size: 4 },
    },
    view: {
      sizePict: 1,
      pictSpaceBetween: 1,
      alignmentH: "center",
      alignmentV: "top",
    },
  };

  it("combina propietat a propietat: guanya el nivell més proper", () => {
    const resolved = resolveCardStyle(
      style,
      { sizePict: 1.5 },
      { style: { card: { font: { color: "#b71c1c" } } } },
    );
    expect(resolved.card.font).toEqual({
      family: "Roboto",
      color: "#b71c1c",
      size: 1,
    } satisfies Font);
    expect(resolved.view.sizePict).toBe(1.5);
    expect(resolved.view.alignmentH).toBe("center");
  });

  it("la mida de la lletra és `font.size` del pictograma si en porta", () => {
    const resolved = resolveCardStyle(style, undefined, {
      style: { card: { font: { size: 2 } } },
    });
    expect(resolved.card.font.size).toBe(2);
  });

  it("el Fitzgerald: retoc, categoria o `none`", () => {
    expect(
      resolveCardStyle(style, undefined, { category: "verb" }).pictogram
        .fitzgerald,
    ).toBe("#4CAF50");
    expect(resolveCardStyle(style, undefined, {}).pictogram.fitzgerald).toBe(
      "#666666",
    );
    expect(
      resolveCardStyle(style, undefined, {
        category: "verb",
        style: { pictogram: { fitzgerald: "#000000" } },
      }).pictogram.fitzgerald,
    ).toBe("#000000");
  });

  it("`diffStyle` guarda només les diferències", () => {
    const full = mergeDeep(style.card, {
      borderOut: { color: "#999999" } as Partial<Border>,
    });
    expect(diffStyle(style.card, full)).toEqual({
      borderOut: { color: "#999999" },
    });
    expect(diffStyle(style.card, style.card)).toBeUndefined();
  });
});

describe("aïllament", () => {
  it("obrir un document no toca l'estil ni la pàgina de l'usuari", () => {
    const before = JSON.stringify({ USER_DEFAULT, USER_PAGE });
    LEGACY_FIXTURES.forEach((name) => parseDocument(name));
    parseDocument("14-versio-99.saac");
    expect(JSON.stringify({ USER_DEFAULT, USER_PAGE })).toBe(before);
  });
});

describe("descàrrega", () => {
  it("el Blob és `application/octet-stream`", () => {
    expect(saacBlob("{}").type).toBe("application/octet-stream");
  });

  it("el nom acaba en `.saac` o `.saacstyle`, sense repetir-la", () => {
    const date = new Date("2026-09-29T10:00:00.000Z");
    expect(saacFileName("Rutina", ".saac", date)).toBe("Rutina.saac");
    expect(saacFileName("Rutina.saac", ".saac", date)).toBe("Rutina.saac");
    expect(saacFileName("Rutina.saac.txt", ".saac", date)).toBe("Rutina.saac");
    expect(saacFileName("Blau", ".saacstyle", date)).toBe("Blau.saacstyle");
    expect(saacFileName("", ".saac", date)).toBe(
      "SequenciAAC_2026-09-29T10:00:00.saac",
    );
  });
});

// Les pàgines i els blocs (`docs/decisions/ADR-005-disposicio-lliure.md`).
// La 16 és un fitxer de les fases 1–3 del mode lliure (`layout: "free"`,
// `placements`); la 17, el model d'ara: una pàgina amb plantilla, una
// d'automàtica, una de retocada, blocs de text, un estil amb nom, un bloc d'un
// tipus que l'app no coneix i una seqüència sense col·locar.
describe("pàgines i blocs", () => {
  const LEGACY = "16-mode-lliure.saac";
  const PAGES = "17-pagines-i-blocs.saac";

  /** Un fitxer amb el JSON canviat: per provar fitxers que no són a disc. */
  const withRaw = (
    name: string,
    change: (raw: Record<string, unknown>) => void,
  ) => {
    const raw = JSON.parse(readText(name));
    change(raw);
    const parsed = parseSaac(JSON.stringify(raw), context);
    if (parsed.kind !== "document") throw new Error();
    return parsed;
  };
  const pageOf = (raw: Record<string, unknown>) =>
    raw.page as Record<string, unknown>;

  it("un document sense pàgines és una sola pàgina automàtica, i no se n'escriu cap", () => {
    const { document, file } = parseDocument("15-paper-carta.saac");
    expect(document.pages).toBeUndefined();
    const page = documentToV3(document, serializeContext).page;
    expect(page.sheets).toBeUndefined();
    expect(page.common).toBeUndefined();
    // `layout` és obsolet, però s'escriu: el fitxer queda igual que el d'abans
    expect(page.layout).toBe("flow");
    expect(file.page.layout).toBe("flow");
  });

  describe("fases 1–3 (16)", () => {
    it("cada full és una pàgina amb caixes i cada col·locació, un bloc de seqüència", () => {
      const { document } = parseDocument(LEGACY);
      const pages = document.pages!;
      expect(pages.sheets.map(({ id, mode }) => [id, mode])).toEqual([
        ["sh_1", "template"],
        ["sh_2", "template"],
      ]);
      // No portaven plantilla: no se'n inventa cap
      expect(pages.sheets.every(({ template }) => !template)).toBe(true);
      expect(pages.common).toEqual([
        {
          kind: "sequence",
          id: "pl_9",
          sequenceKey: 0,
          x: 5,
          y: 5,
          w: 190,
          h: 35,
          columns: "auto",
        },
      ]);
      const keys = pages.sheets.map((sheet) =>
        sheet.placements.map((p) =>
          p.kind === "sequence" ? p.sequenceKey : -1,
        ),
      );
      expect(keys).toEqual([[1], [2, 1]]);
    });

    it("els camps que l'app no coneix es conserven", () => {
      const { document } = parseDocument(LEGACY);
      const [first, second] = document.pages!.sheets;
      expect(first.extra).toEqual({ nom: "Matí" });
      expect(second.placements[0]).toMatchObject({
        columns: 4,
        extra: { rotacio: 0 },
      });
      expect(document.saacExtra?.page).toBeUndefined();
    });

    it("es desa amb el model d'ara, amb les mateixes caixes", () => {
      const { document } = parseDocument(LEGACY);
      const page = documentToV3(document, serializeContext).page;
      expect(page.layout).toBe("flow");
      expect(page.sheets![1]).toEqual({
        id: "sh_2",
        mode: "template",
        blocks: [
          {
            id: "pl_2",
            x: 5,
            y: 45,
            w: 190,
            h: 110,
            kind: "sequence",
            sequence: "seq_tarda",
            columns: 4,
            rotacio: 0,
          },
          {
            id: "pl_3",
            x: 5,
            y: 165,
            w: 95,
            h: 60,
            kind: "sequence",
            sequence: "seq_mati",
            columns: "auto",
          },
        ],
      });
      // I tornar-lo a obrir dona el mateix document
      const again = parseSaac(
        serializeSaac(documentToV3(document, serializeContext)),
        context,
      );
      if (again.kind !== "document") throw new Error();
      expect(again.document.pages).toEqual(document.pages);
    });

    it("en flux, les pàgines que no es van escriure no hi són", () => {
      const { document } = withRaw(LEGACY, (raw) => {
        const page = pageOf(raw);
        page.layout = "flow";
        delete page.sheets;
        delete page.common;
      });
      expect(document.pages).toBeUndefined();
    });
  });

  describe("el model d'ara (17)", () => {
    it("llegeix l'espai d'una pàgina automàtica i el peu només a l'última", () => {
      const { document } = parseDocument(PAGES);
      const pages = document.pages!;
      expect(pages.sheets[1].sequenceGap).toBe(2);
      expect(pages.licenceOn).toBe("last");
      // A totes les pàgines és el de sempre: no s'escriu
      const page = documentToV3(
        { ...document, pages: { ...pages, licenceOn: undefined } },
        serializeContext,
      ).page;
      expect(page).not.toHaveProperty("licenceOn");
    });

    it("s'obre amb les pàgines, els modes, la plantilla i els blocs", () => {
      const { document } = parseDocument(PAGES);
      const [first, second, third] = document.pages!.sheets;
      expect(first).toMatchObject({ mode: "template", template: "rows-2" });
      expect(second).toMatchObject({
        mode: "auto",
        direction: "column",
        template: "rows-3",
        extra: { nom: "Tarda" },
      });
      expect(third.template).toBeUndefined();
      expect(first.placements[0]).toEqual({
        kind: "text",
        id: "pl_1",
        x: 0,
        y: 42.5,
        w: 200,
        h: 105,
        slot: 0,
        text: "Avui és dilluns",
        textStyle: { bold: true, font: { size: 1.6 } },
      });
      expect(first.placements[1]).toMatchObject({
        kind: "sequence",
        sequenceKey: 1,
        styleId: "st_gran",
        view: { alignmentH: "left" },
      });
      // Una pàgina automàtica no porta caixes
      expect(second.placements[1]).toMatchObject({
        kind: "sequence",
        sequenceKey: 2,
        x: 0,
        w: 0,
        slot: 1,
        columns: 4,
      });
    });

    it("conserva el bloc que no entén, al seu lloc", () => {
      const { document } = parseDocument(PAGES);
      const blocks = document.pages!.sheets[1].placements;
      expect(blocks[2]).toEqual({
        kind: "unknown",
        id: "pl_5",
        raw: {
          id: "pl_5",
          kind: "imatge",
          src: "sol.png",
          x: 10,
          y: 10,
          w: 20,
          h: 20,
        },
      });
    });

    it("llegeix els estils amb nom amb la forma de Redux", () => {
      const { document } = parseDocument(PAGES);
      expect(document.styles).toEqual([
        {
          id: "st_gran",
          name: "Agenda gran",
          pictSequence: { font: { size: 1.2 } },
          view: { sizePict: 1.5 },
          extra: { color: "verd" },
        },
      ]);
    });

    it("es torna a desar igual", () => {
      const { file, document } = parseDocument(PAGES);
      const again = documentToV3(document, serializeContext);
      expect(again).toEqual({
        ...JSON.parse(readText(PAGES)),
        savedWith: again.savedWith,
        meta: { ...file.meta, updatedAt: NOW },
      });
      expect(documentFromV3(again)).toEqual(document);
    });

    it("un retoc del bloc igual al de sobre deixa de ser un retoc", () => {
      const { document } = parseDocument(PAGES);
      const pages = document.pages!;
      const [first] = pages.sheets;
      const block = first.placements[1];
      if (block.kind !== "sequence") throw new Error();
      // La mida de l'estil amb nom i l'alineació de la seqüència
      const same = {
        ...block,
        view: { sizePict: 1.5, alignmentH: "center" as const },
      };
      const page = documentToV3(
        {
          ...document,
          pages: {
            ...pages,
            sheets: [{ ...first, placements: [first.placements[0], same] }],
          },
        },
        serializeContext,
      ).page;
      expect(page.sheets![0].blocks[1]).not.toHaveProperty("view");
    });

    it("un bloc d'una seqüència esborrada no s'escriu; el de text, sí", () => {
      const { document } = parseDocument(PAGES);
      const content = { ...document.content };
      delete content[2];
      const page = documentToV3(
        { ...document, content },
        serializeContext,
      ).page;
      expect(
        page.sheets![1].blocks.map((block) => ("id" in block ? block.id : "")),
      ).toEqual(["pl_3", "pl_5"]);
      expect(page.sheets![2].blocks).toEqual([]);
    });

    it("una versió anterior que el torna a desar no en perd les pàgines", () => {
      // La 2.4.2 hi escriu `layout: "flow"` i conserva la resta com a camps
      // desconeguts: les pàgines es llegeixen igualment
      const { document } = withRaw(PAGES, (raw) => {
        pageOf(raw).layout = "flow";
      });
      expect(document.pages).toEqual(parseDocument(PAGES).document.pages);
    });
  });

  it("descarta els blocs trencats i arregla la resta", () => {
    const { file } = withRaw(PAGES, (raw) => {
      const sheets = pageOf(raw).sheets as Record<string, unknown>[];
      sheets[0].blocks = [
        // D'una seqüència que no hi és
        {
          id: "a",
          kind: "sequence",
          sequence: "seq_cap",
          x: 0,
          y: 0,
          w: 10,
          h: 10,
        },
        // A una pàgina amb plantilla, sense alçada
        {
          id: "b",
          kind: "sequence",
          sequence: "seq_mati",
          x: 0,
          y: 0,
          w: 10,
          h: 0,
        },
        // Sense posició
        { id: "c", kind: "text", text: "Hola", y: 0, w: 10, h: 10 },
        // Columnes que no s'entenen, un id repetit i un estil que no hi és
        {
          id: "pl_9",
          kind: "sequence",
          sequence: "seq_mati",
          x: 1,
          y: 2,
          w: 3,
          h: 4,
          columns: 0,
          namedStyle: "st_cap",
        },
        // Un text que no és text, i un retoc que no es pot pintar
        {
          id: "d",
          kind: "text",
          text: 7,
          textStyle: { bold: "sí", alignmentH: "dalt" },
          x: 1,
          y: 2,
          w: 3,
          h: 4,
        },
        // Sense tipus i sense seqüència: no l'entén, i el conserva
        { id: "e", forma: "estrella" },
      ];
      (pageOf(raw).sheets as unknown[]).push("no és una pàgina");
    });
    const [first] = file.page.sheets!;
    expect(file.page.sheets).toHaveLength(3);
    const [kept, text, foreign] = first.blocks;
    expect(kept).toMatchObject({ kind: "sequence", columns: "auto" });
    expect(kept).not.toHaveProperty("namedStyle");
    // Els id no es repeteixen: el comú que portava el mateix en rep un de nou
    const ids = [
      ...first.blocks.map((block) => ("id" in block ? block.id : "")),
      ...file.page.common!.map((block) => ("id" in block ? block.id : "")),
    ];
    expect(new Set(ids).size).toBe(ids.length);
    expect(text).toEqual({
      id: "d",
      x: 1,
      y: 2,
      w: 3,
      h: 4,
      kind: "text",
      text: "",
    });
    expect(foreign).toEqual({
      kind: "foreign",
      raw: { id: "e", forma: "estrella" },
    });
  });

  it("el mode que falta o no s'entén es dedueix de les caixes", () => {
    const { document } = withRaw(PAGES, (raw) => {
      const sheets = pageOf(raw).sheets as Record<string, unknown>[];
      delete sheets[0].mode;
      sheets[1].mode = "espiral";
    });
    const [first, second] = document.pages!.sheets;
    expect(first.mode).toBe("template");
    // La 2 no té cap bloc que l'app entengui amb caixa: el desconegut no compta
    expect(second.mode).toBe("auto");
  });

  it("les pàgines d'un esborrany antic entre els desconeguts no manen", () => {
    const { document } = parseDocument("15-paper-carta.saac");
    const page = documentToV3(
      { ...document, saacExtra: { page: { layout: "free", sheets: [] } } },
      serializeContext,
    ).page;
    expect(page.layout).toBe("flow");
    expect(page.sheets).toBeUndefined();
  });
});

// La pantalla sencera amb blocs (`docs/plans/fets/PLA-mode-lliure.md`, §13): el full és
// la pantalla on es va encendre, desada a `page.screen`.
describe("la pantalla sencera (18)", () => {
  const SCREEN = "18-pantalla-sencera.saac";
  const withPage = (change: (page: Record<string, unknown>) => void) => {
    const raw = JSON.parse(readText(SCREEN));
    change(raw.page);
    const parsed = parseSaac(JSON.stringify(raw), context);
    if (parsed.kind !== "document") throw new Error();
    return parsed;
  };

  it("la pantalla desada és la del full, i les pàgines en blocs s'hi llegeixen", () => {
    const { document } = parseDocument(SCREEN);
    expect(document.layout).toMatchObject({
      pageSize: "FULLSCREEN",
      screen: { width: 1280, height: 720 },
    });
    expect(document.pages?.sheets).toHaveLength(2);
    expect(document.pages?.sheets[0].mode).toBe("template");
  });

  it("anada i tornada idèntica", () => {
    const { file, document } = parseDocument(SCREEN);
    expect(JSON.parse(serializeSaac(file))).toEqual(
      JSON.parse(readText(SCREEN)),
    );
    // La pàgina es torna a escriure tal com era, amb la pantalla i els blocs
    const again = documentToV3(document, serializeContext);
    expect(again.page).toEqual(file.page);
    expect(documentFromV3(again).layout).toEqual(document.layout);
    expect(documentFromV3(again).pages).toEqual(document.pages);
  });

  it("una pantalla dreta es desa apaïsada; una de mal formada no hi és", () => {
    expect(
      withPage((page) => {
        page.screen = { width: 720, height: 1280 };
      }).document.layout?.screen,
    ).toEqual({ width: 1280, height: 720 });
    expect(
      withPage((page) => {
        page.screen = { width: 0, height: "gran" };
      }).document.layout,
    ).not.toHaveProperty("screen");
  });

  it("amb un paper, la pantalla no s'hi llegeix ni s'hi escriu", () => {
    const { document } = withPage((page) => {
      page.size = "A4";
    });
    expect(document.layout).not.toHaveProperty("screen");
    expect(documentToV3(document, serializeContext).page).not.toHaveProperty(
      "screen",
    );
  });
});

// El document de demostració de les notícies (`docs/plans/PLA-noticies.md`, D4): el
// fan servir els specs de les captures, i si deixés d'obrir-se igual, les
// captures canviarien sense que ningú ho hagués demanat.
describe("el document de demostració (19)", () => {
  const DEMO = "19-demostracio-noticies.saac";

  it("tres pàgines: una de simple, una en columnes i una de lliure amb un rètol", () => {
    const { document } = parseDocument(DEMO);
    const sheets = document.pages?.sheets ?? [];
    expect(sheets.map((sheet) => [sheet.mode, sheet.template])).toEqual([
      ["auto", undefined],
      ["template", "columns-2"],
      ["template", "free"],
    ]);
    expect(sheets[2].placements.map((block) => block.kind)).toEqual([
      "text",
      "sequence",
      "sequence",
    ]);
    expect(Object.keys(document.content)).toHaveLength(3);
  });

  it("anada i tornada idèntica de les pàgines", () => {
    const { file, document } = parseDocument(DEMO);
    expect(documentToV3(document, serializeContext).page).toEqual(file.page);
  });
});

// L'estil de la seqüència i el bloc reassignat (`docs/plans/PLA-estils.md`,
// pas 4): document → estil de la seqüència, o el reassignat del bloc →
// pictograma.
describe("l'estil de la seqüència (20)", () => {
  const SEQUENCE_STYLE = "20-estil-de-sequencia.saac";
  const withRaw = (change: (raw: Record<string, unknown>) => void) => {
    const raw = JSON.parse(readText(SEQUENCE_STYLE));
    change(raw);
    const parsed = parseSaac(JSON.stringify(raw), context);
    if (parsed.kind !== "document") throw new Error();
    return parsed;
  };

  it("anada i tornada idèntica", () => {
    const { file, document } = parseDocument(SEQUENCE_STYLE);
    expect(JSON.parse(serializeSaac(file))).toEqual(
      JSON.parse(readText(SEQUENCE_STYLE)),
    );
    const again = documentToV3(document, serializeContext);
    // `savedWith` és la versió de l'app que desa: canvia a cada release
    expect(again).toEqual({
      ...file,
      savedWith: again.savedWith,
      meta: { ...file.meta, updatedAt: NOW },
    });
    expect(documentFromV3(again)).toEqual(document);
  });

  it("el nom i l'estil de cada seqüència es llegeixen", () => {
    const { document } = parseDocument(SEQUENCE_STYLE);
    expect(document.sequenceNames).toEqual({ 0: "Matí", 2: "Nit" });
    expect(document.sequenceStyleIds).toEqual({ 0: "st_vores", 2: "st_gran" });
    expect(document.styleName).toBe("El meu estil");
    // Ja no són camps desconeguts
    expect(document.saacExtra?.sequences).toBeUndefined();
  });

  it("una seqüència es pinta amb el seu estil, i un bloc reassignat amb el seu", () => {
    const { file } = parseDocument(SEQUENCE_STYLE);
    const plain = resolveStyle(file, "seq_mati", "p_1")!;
    expect(plain.card.borderIn.size).toBe(0);
    expect(plain.card.borderOut.size).toBe(0);
    expect(plain.card.textPosition).toBe("bottom");

    // El reassignat substitueix el de la seqüència: les vores tornen a ser
    // les del document
    const reassigned = resolveStyle(file, "seq_mati", "p_1", "pl_1")!;
    expect(reassigned.card.borderIn.size).toBe(2);
    expect(reassigned.card.textPosition).toBe("top");
    expect(reassigned.card.font).toEqual({
      family: "Roboto",
      color: "#000000",
      size: 1.4,
    });
    expect(resolveStyle(file, "seq_mati", "p_1", "pl_2")).toEqual(plain);

    // El retoc del pictograma, a sobre de l'estil de la seqüència
    const retouched = resolveStyle(file, "seq_mati", "p_2")!;
    expect(retouched.card.borderOut).toEqual({
      color: "#b71c1c",
      radius: 20,
      size: 0,
    });
  });

  it("l'estil de la seqüència porta la pell, la lletra i el Fitzgerald", () => {
    const { file } = parseDocument(SEQUENCE_STYLE);
    const plain = resolveStyle(file, "seq_nit", "p_5")!;
    expect(plain.pictogram.skin).toBe("black");
    expect(plain.pictogram.fitzgerald).toBe("#00796B");
    const retouched = resolveStyle(file, "seq_nit", "p_6")!;
    expect(retouched.card.font).toEqual({
      family: "Roboto",
      color: "#b71c1c",
      size: 1.4,
    });
    // Sense estil, la del document
    expect(resolveStyle(file, "seq_tarda", "p_3")?.pictogram.skin).toBe(
      "white",
    );
  });

  it("un estil de seqüència que no hi és no es fa servir", () => {
    const { document, file } = withRaw((raw) => {
      (raw.sequences as Record<string, unknown>[])[0].namedStyle = "st_res";
    });
    expect(file.sequences[0]).not.toHaveProperty("namedStyle");
    expect(document.sequenceStyleIds).toEqual({ 2: "st_gran" });
  });

  it("en desar, `styles` només porta els estils que es fan servir (E13)", () => {
    const { document } = parseDocument(SEQUENCE_STYLE);
    const orphan = { id: "st_orfe", name: "Ningú" };
    const withOrphan = documentToV3(
      { ...document, styles: [...(document.styles ?? []), orphan] },
      serializeContext,
    );
    expect(withOrphan.styles?.map(({ id }) => id)).toEqual([
      "st_vores",
      "st_gran",
    ]);

    // Sense la seqüència «Matí», «Sense vores» ja no el fa servir ningú
    const { 0: _mati, ...sequenceStyleIds } = document.sequenceStyleIds ?? {};
    const withoutMati = documentToV3(
      { ...document, sequenceStyleIds },
      serializeContext,
    );
    expect(withoutMati.styles?.map(({ id }) => id)).toEqual(["st_gran"]);
    expect(withoutMati.sequences[0]).not.toHaveProperty("namedStyle");

    // Un bloc que l'app no entén es torna a escriure tal com era, i el seu
    // estil hi ha de continuar
    const foreign = documentToV3(
      {
        ...document,
        styles: [...(document.styles ?? []), orphan],
        pages: {
          ...document.pages!,
          common: [
            {
              kind: "unknown",
              id: "pl_x",
              raw: { id: "pl_x", kind: "imatge", namedStyle: "st_orfe" },
            },
          ],
        },
      },
      serializeContext,
    );
    expect(foreign.styles?.map(({ id }) => id)).toContain("st_orfe");

    // Si no en queda cap, `styles` no s'escriu
    const none = documentToV3(
      { ...document, sequenceStyleIds: undefined, pages: undefined },
      serializeContext,
    );
    expect(none).not.toHaveProperty("styles");
  });

  it("els retocs es desen respecte de l'estil de la seqüència", () => {
    const { document } = parseDocument(SEQUENCE_STYLE);
    // Sense l'estil, el retoc de la lletra de «dormir» es manté sencer: la
    // mida 1,4 era de l'estil i ara és un retoc
    const again = documentToV3(
      { ...document, sequenceStyleIds: { 0: "st_vores" } },
      serializeContext,
    );
    expect(again.sequences[2].pictograms[1].style).toEqual({
      card: { font: { color: "#b71c1c", size: 1.4 } },
    });
  });

  it("un document d'abans (17) no té estils de seqüència i es pinta igual", () => {
    const { document, file } = parseDocument("17-pagines-i-blocs.saac");
    expect(document.sequenceStyleIds).toBeUndefined();
    expect(document.sequenceNames).toEqual({
      0: "Avui és",
      1: "Matí",
      2: "Tarda",
      3: "Nit",
    });
    const plain = resolveStyle(file, "seq_mati", file.sequences[1].pictograms[0].id);
    expect(plain?.card).toEqual(
      resolveCardStyle(file.style, undefined, file.sequences[1].pictograms[0])
        .card,
    );
  });
});

// El nivell del text de cada seqüència (docs/estudis/ESTUDI-nivells-linguistics.md):
// va al fitxer i torna igual; el text no s'hi desa, es genera de la paraula
describe("el nivell del text (21)", () => {
  const TEXT_LEVEL = "21-nivell-del-text.saac";

  it("anada i tornada idèntica", () => {
    const { file, document } = parseDocument(TEXT_LEVEL);
    expect(JSON.parse(serializeSaac(file))).toEqual(
      JSON.parse(readText(TEXT_LEVEL)),
    );
    const again = documentToV3(document, serializeContext);
    expect(again).toEqual({
      ...file,
      savedWith: again.savedWith,
      meta: { ...file.meta, updatedAt: NOW },
    });
    expect(documentFromV3(again)).toEqual(document);
  });

  it("el nivell de cada seqüència es llegeix, i la que no en té no en porta", () => {
    const { document } = parseDocument(TEXT_LEVEL);
    expect(document.sequenceTextLevels).toEqual({
      0: { level: "N3" },
      1: { level: "N4", person: "3s", tense: "perifrastic", variety: "valencia" },
    });
    expect(document.saacExtra?.sequences).toBeUndefined();
  });

  it("un nivell que no s'entén es descarta, i la seqüència ensenya la paraula", () => {
    const raw = JSON.parse(readText(TEXT_LEVEL));
    raw.sequences[0].textLevel = { level: "N9" };
    raw.sequences[1].textLevel = "N3";
    const parsed = parseSaac(JSON.stringify(raw), context);
    if (parsed.kind !== "document") throw new Error();
    expect(parsed.document.sequenceTextLevels).toBeUndefined();
  });
});

