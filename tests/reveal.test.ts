import { describe, expect, it } from "vitest";
import { toArgument } from "../src/lib/centaur/reveal";
import type { ThesisRow } from "../src/lib/centaur/types";

const row: ThesisRow = {
  id: 7237,
  assetId: 822,
  kind: "standard",
  side: "long",
  title: "NVIDIA is cheap",
  statement: "The market is mispricing growth.",
  status: "active",
  importance: 355.6,
  backerCount: 38,
  horizon: "structural",
  category: "Valuation",
  end: null,
};

describe("toArgument", () => {
  it("keeps only what the reveal needs", () => {
    expect(toArgument(row)).toEqual({ id: 7237, side: "long", title: "NVIDIA is cheap", backers: 38, status: "active" });
  });
});
