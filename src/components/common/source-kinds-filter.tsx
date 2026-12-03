"use client";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  LINK_SOURCE_KINDS,
  TRACKING_SOURCE_KIND_LABELS,
} from "@/constants/TrackingSourceOptions";
import {
  isDefaultSourceKinds,
  normalizeSourceKinds,
} from "@/lib/sourceKindsFilter";
import { cn } from "@/lib/utils";
import type { LinkSourceKind } from "@/types";

const triggerLabel = (selected: LinkSourceKind[]) => {
  if (selected.length === LINK_SOURCE_KINDS.length) return "All sources";
  if (selected.length <= 2) {
    return selected.map((k) => TRACKING_SOURCE_KIND_LABELS[k]).join(", ");
  }
  return `${selected.length} source types`;
};

// Multi-select of the link's source kind. At least one kind stays selected.
const SourceKindsFilter = ({
  selected,
  setSelected,
}: {
  selected: LinkSourceKind[];
  setSelected: (kinds: LinkSourceKind[]) => void;
}) => {
  const toggle = (kind: LinkSourceKind, checked: boolean) => {
    const next = checked
      ? [...selected, kind]
      : selected.filter((k) => k !== kind);
    if (next.length === 0) return;
    setSelected(normalizeSourceKinds(next));
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          role="combobox"
          aria-label="Source type"
          className={cn(
            "cursor-pointer border-dashed whitespace-nowrap",
            !isDefaultSourceKinds(selected) &&
              "bg-foreground text-background dark:bg-foreground border-none"
          )}
          variant="outline"
        >
          {triggerLabel(selected)}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-2 space-y-2">
        <div>
          <label className="text-sm text-muted-foreground">Source type</label>
        </div>
        {LINK_SOURCE_KINDS.map((kind) => {
          const checked = selected.includes(kind);
          return (
            <label
              key={kind}
              className="flex items-center gap-2 text-sm cursor-pointer"
            >
              <Checkbox
                checked={checked}
                // The last checked kind can't be cleared.
                disabled={checked && selected.length === 1}
                onCheckedChange={(value) => toggle(kind, value === true)}
                id={`source-kind-${kind}`}
              />
              <span>{TRACKING_SOURCE_KIND_LABELS[kind]}</span>
            </label>
          );
        })}
      </PopoverContent>
    </Popover>
  );
};

export default SourceKindsFilter;
