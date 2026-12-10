import { describe, expect, it } from "vitest";
import { orderBySchematic } from "./arasaacClient";

// Resultats com els d'ARASAAC, en l'ordre en què arriben: esquemàtics i no
// esquemàtics barrejats, i un sense el camp
const results = [
  { _id: 1, schematic: false },
  { _id: 2, schematic: true },
  { _id: 3 },
  { _id: 4, schematic: true },
  { _id: 5, schematic: false },
];

const ids = (list: { _id: number }[]): number[] => list.map(({ _id }) => _id);

describe("orderBySchematic", () => {
  it("hauria de deixar la llista tal com arriba amb l'ordre d'ARASAAC", () => {
    expect(ids(orderBySchematic(results, "arasaac"))).toEqual([1, 2, 3, 4, 5]);
  });

  it("hauria de posar primer els esquemàtics i conservar l'ordre dins de cada grup", () => {
    expect(ids(orderBySchematic(results, "schematic-first"))).toEqual([
      2, 4, 1, 3, 5,
    ]);
  });

  it("hauria de posar primer els no esquemàtics i conservar l'ordre dins de cada grup", () => {
    expect(ids(orderBySchematic(results, "schematic-last"))).toEqual([
      1, 3, 5, 2, 4,
    ]);
  });

  it("hauria de comptar com a no esquemàtic el resultat que no porta el camp", () => {
    expect(ids(orderBySchematic([{ _id: 3 }], "schematic-last"))).toEqual([3]);
    expect(
      ids(
        orderBySchematic(
          [{ _id: 3 }, { _id: 2, schematic: true }],
          "schematic-first",
        ),
      ),
    ).toEqual([2, 3]);
  });

  it("no hauria de canviar res si tots són del mateix grup", () => {
    const allSchematic = [
      { _id: 7, schematic: true },
      { _id: 8, schematic: true },
    ];
    expect(ids(orderBySchematic(allSchematic, "schematic-last"))).toEqual([
      7, 8,
    ]);
  });
});
