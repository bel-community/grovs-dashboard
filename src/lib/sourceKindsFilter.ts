import {
  DEFAULT_LINK_SOURCE_KINDS,
  LINK_SOURCE_KINDS,
} from "@/constants/TrackingSourceOptions";
import type { LinkSourceKind } from "@/types";

// Canonical order, no duplicates, only known kinds.
export function normalizeSourceKinds(kinds: string[]): LinkSourceKind[] {
  return LINK_SOURCE_KINDS.filter((k) => kinds.includes(k));
}

// URL value ("marketing,unclassified") -> kinds. An empty or unknown value
// falls back to the default: the filter never selects nothing.
export function parseSourceKinds(raw: string): LinkSourceKind[] {
  const kinds = normalizeSourceKinds(raw.split(","));
  return kinds.length > 0 ? kinds : DEFAULT_LINK_SOURCE_KINDS;
}

export function serializeSourceKinds(kinds: LinkSourceKind[]): string {
  return normalizeSourceKinds(kinds).join(",");
}

export function isDefaultSourceKinds(kinds: LinkSourceKind[]): boolean {
  return (
    serializeSourceKinds(kinds) ===
    serializeSourceKinds(DEFAULT_LINK_SOURCE_KINDS)
  );
}

// What goes to the API: every kind selected = no filter (param absent).
export function sourceKindsParam(
  kinds: LinkSourceKind[]
): LinkSourceKind[] | undefined {
  const normalized = normalizeSourceKinds(kinds);
  return normalized.length === LINK_SOURCE_KINDS.length
    ? undefined
    : normalized;
}
