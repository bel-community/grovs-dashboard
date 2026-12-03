import { describe, it, expect } from "vitest";
import { linkSourceOptions } from "../trackingSources";
import type { TrackingSource } from "@/types";

const source = (
  overrides: Partial<TrackingSource> & Pick<TrackingSource, "id" | "name">
): TrackingSource => ({
  kind: "marketing",
  same_as_id: null,
  same_as_name: null,
  effective_kind: "marketing",
  links_count: 0,
  ...overrides,
});

const sources = [
  source({ id: 1, name: "social" }),
  source({
    id: 2,
    name: "ig-bel",
    kind: null,
    same_as_id: 1,
    same_as_name: "social",
  }),
  source({ id: 3, name: "app", kind: "product", effective_kind: "product" }),
  source({ id: 4, name: "qa", kind: "test", effective_kind: "test" }),
  source({ id: 5, name: "newsletter" }),
];

describe("linkSourceOptions", () => {
  it("offers only marketing sources with their own type", () => {
    expect(linkSourceOptions(sources, "")).toEqual(["social", "newsletter"]);
  });

  it("keeps the current value when it isn't an option", () => {
    expect(linkSourceOptions(sources, "ig-bel")).toEqual([
      "social",
      "newsletter",
      "ig-bel",
    ]);
    expect(linkSourceOptions(sources, "legacy")).toEqual([
      "social",
      "newsletter",
      "legacy",
    ]);
  });

  it("doesn't duplicate a current value that is already an option", () => {
    expect(linkSourceOptions(sources, "social")).toEqual([
      "social",
      "newsletter",
    ]);
  });
});
