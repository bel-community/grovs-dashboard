// A source's own kind. "unclassified" is never stored: it's what a link gets
// when its tracking_source isn't in the list (or is empty).
export type TrackingSourceKind = "marketing" | "product" | "test";

export type LinkSourceKind = TrackingSourceKind | "unclassified";

export interface TrackingSource {
  id: number;
  name: string;
  // null when the source is "same as" another one (it takes that one's kind).
  kind: TrackingSourceKind | null;
  same_as_id: number | null;
  same_as_name: string | null;
  effective_kind: TrackingSourceKind;
  links_count: number;
}

export interface UnclassifiedTrackingSource {
  name: string;
  links_count: number;
}

export interface TrackingSourcesList {
  tracking_sources: TrackingSource[];
  unclassified: UnclassifiedTrackingSource[];
}

export type CreateTrackingSourcePayload =
  | { name: string; kind: TrackingSourceKind }
  | { name: string; same_as_id: number };

// same_as_id: null drops the alias; send kind too to give it its own type.
export interface UpdateTrackingSourcePayload {
  kind?: TrackingSourceKind | null;
  same_as_id?: number | null;
}

export interface TrackingValues {
  mediums: string[];
  campaigns: string[];
}
