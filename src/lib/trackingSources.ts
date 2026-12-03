import type { TrackingSource } from "@/types";

// Sources offered when creating or editing a link: marketing ones with their
// own type ("same as" aliases are left out, their target is offered instead).
// A current value that isn't among them (a link saved before the list, or
// with a non-marketing source) is kept as an extra option, so saving the link
// doesn't drop it.
export function linkSourceOptions(
  sources: TrackingSource[],
  current: string
): string[] {
  const options = sources
    .filter((s) => s.effective_kind === "marketing" && s.same_as_id === null)
    .map((s) => s.name);
  if (current !== "" && !options.includes(current)) options.push(current);
  return options;
}
