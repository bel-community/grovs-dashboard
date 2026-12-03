import { describe, it, expect } from "vitest";
import {
  isDefaultSourceKinds,
  normalizeSourceKinds,
  parseSourceKinds,
  serializeSourceKinds,
  sourceKindsParam,
} from "../sourceKindsFilter";

describe("sourceKindsFilter", () => {
  it("normalizes to the canonical order without duplicates or unknowns", () => {
    expect(
      normalizeSourceKinds(["unclassified", "test", "bogus", "test"])
    ).toEqual(["test", "unclassified"]);
  });

  it("parses the URL value", () => {
    expect(parseSourceKinds("product,marketing")).toEqual([
      "marketing",
      "product",
    ]);
  });

  it("falls back to the default when the URL value has no known kind", () => {
    expect(parseSourceKinds("")).toEqual(["marketing", "unclassified"]);
    expect(parseSourceKinds("nope")).toEqual(["marketing", "unclassified"]);
  });

  it("serializes in canonical order", () => {
    expect(serializeSourceKinds(["unclassified", "marketing"])).toBe(
      "marketing,unclassified"
    );
  });

  it("detects the default selection regardless of order", () => {
    expect(isDefaultSourceKinds(["unclassified", "marketing"])).toBe(true);
    expect(isDefaultSourceKinds(["marketing"])).toBe(false);
  });

  it("omits the API param when every kind is selected", () => {
    expect(
      sourceKindsParam(["marketing", "product", "test", "unclassified"])
    ).toBeUndefined();
    expect(sourceKindsParam(["unclassified", "marketing"])).toEqual([
      "marketing",
      "unclassified",
    ]);
  });
});
