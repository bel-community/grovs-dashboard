import type { LinkSourceKind, TrackingSourceKind } from "@/types";

export const TRACKING_SOURCE_KIND_LABELS: Record<LinkSourceKind, string> = {
  marketing: "Marketing",
  product: "Product",
  test: "Test",
  unclassified: "Unclassified",
};

export const TRACKING_SOURCE_KINDS: TrackingSourceKind[] = [
  "marketing",
  "product",
  "test",
];

export const LINK_SOURCE_KINDS: LinkSourceKind[] = [
  ...TRACKING_SOURCE_KINDS,
  "unclassified",
];

// What the links list shows when the "Source type" filter is untouched.
export const DEFAULT_LINK_SOURCE_KINDS: LinkSourceKind[] = [
  "marketing",
  "unclassified",
];
