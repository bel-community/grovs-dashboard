"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TRACKING_SOURCE_KINDS,
  TRACKING_SOURCE_KIND_LABELS,
} from "@/constants/TrackingSourceOptions";
import {
  useCreateTrackingSourceMutation,
  useUpdateTrackingSourceMutation,
} from "@/hooks/mutations/useTrackingSourcesMutations";
import { getApiErrorMessage } from "@/lib/apiErrorHelpers";
import {
  showErrorNotification,
  showSuccessNotification,
} from "@/lib/Notifications";
import type { TrackingSource, TrackingSourceKind } from "@/types";

type Relation = "kind" | "same_as";

// create: a brand-new name. classify: a name that's already on links but not
// in the list. edit: change the type or "same as" of a listed source.
export type TrackingSourceDialogMode =
  | { type: "create" }
  | { type: "classify"; name: string; relation: Relation }
  | { type: "edit"; source: TrackingSource };

const TITLES: Record<TrackingSourceDialogMode["type"], string> = {
  create: "Add source",
  classify: "Classify source",
  edit: "Edit source",
};

const TrackingSourceForm = ({
  mode,
  sources,
  onDone,
}: {
  mode: TrackingSourceDialogMode;
  sources: TrackingSource[];
  onDone: () => void;
}) => {
  const editing = mode.type === "edit" ? mode.source : null;

  const [name, setName] = useState(
    mode.type === "edit"
      ? mode.source.name
      : mode.type === "classify"
        ? mode.name
        : ""
  );
  const [relation, setRelation] = useState<Relation>(
    mode.type === "classify"
      ? mode.relation
      : editing?.same_as_id
        ? "same_as"
        : "kind"
  );
  const [kind, setKind] = useState<TrackingSourceKind | "">(
    editing?.kind ?? (editing ? editing.effective_kind : "")
  );
  const [sameAsId, setSameAsId] = useState<string>(
    editing?.same_as_id ? String(editing.same_as_id) : ""
  );

  const createMutation = useCreateTrackingSourceMutation();
  const updateMutation = useUpdateTrackingSourceMutation();
  const saving = createMutation.isPending || updateMutation.isPending;

  // Only a source with its own type can be the target of "same as" (no
  // chains), and never the source itself.
  const sameAsOptions = sources.filter(
    (s) => s.same_as_id === null && s.id !== editing?.id
  );
  // A source others point to can't become an alias itself.
  const hasAliases =
    !!editing && sources.some((s) => s.same_as_id === editing.id);

  // A name that comes from links is kept as is: it has to match them exactly.
  const newName = mode.type === "classify" ? mode.name : name.trim();
  const valid =
    name.trim().length > 0 &&
    (relation === "kind" ? kind !== "" : sameAsId !== "");

  const handleSave = async () => {
    if (!valid) return;
    try {
      if (editing) {
        await updateMutation.mutateAsync({
          id: editing.id,
          data:
            relation === "kind"
              ? { kind: kind as TrackingSourceKind, same_as_id: null }
              : { same_as_id: Number(sameAsId) },
        });
        showSuccessNotification("Source updated");
      } else {
        await createMutation.mutateAsync(
          relation === "kind"
            ? { name: newName, kind: kind as TrackingSourceKind }
            : { name: newName, same_as_id: Number(sameAsId) }
        );
        showSuccessNotification("Source added");
      }
      onDone();
    } catch (error) {
      showErrorNotification(
        getApiErrorMessage(error, "Something went wrong, please try again")
      );
    }
  };

  return (
    <>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium" htmlFor="tracking-source-name">
            Source
          </label>
          <Input
            id="tracking-source-name"
            placeholder="e.g. instagram, newsletter"
            value={name}
            readOnly={mode.type !== "create"}
            onChange={(e) => setName(e.currentTarget.value)}
          />
          <span className="text-xs text-muted-foreground">
            The exact tracking source value used on links.
          </span>
        </div>

        <Tabs
          value={relation}
          onValueChange={(value) => setRelation(value as Relation)}
        >
          <TabsList>
            <TabsTrigger value="kind">Type</TabsTrigger>
            <TabsTrigger
              value="same_as"
              disabled={hasAliases || sameAsOptions.length === 0}
            >
              Same as
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {relation === "kind" ? (
          <div className="flex flex-col gap-1.5">
            <Select
              value={kind}
              onValueChange={(value) => setKind(value as TrackingSourceKind)}
            >
              <SelectTrigger className="w-full" aria-label="Source type">
                <SelectValue placeholder="Choose a type" />
              </SelectTrigger>
              <SelectContent>
                {TRACKING_SOURCE_KINDS.map((k) => (
                  <SelectItem key={k} value={k}>
                    {TRACKING_SOURCE_KIND_LABELS[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">
              Marketing sources are the ones offered when creating a link.
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Select value={sameAsId} onValueChange={setSameAsId}>
              <SelectTrigger className="w-full" aria-label="Same as source">
                <SelectValue placeholder="Choose a source" />
              </SelectTrigger>
              <SelectContent>
                {sameAsOptions.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {s.name} ({TRACKING_SOURCE_KIND_LABELS[s.effective_kind]})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">
              Links with this source count as the chosen one, with its name and
              type.
            </span>
          </div>
        )}
        {hasAliases && (
          <span className="text-xs text-muted-foreground">
            Other sources are the same as this one, so it needs its own type.
          </span>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!valid || saving}>
          {saving ? "Saving..." : "Save"}
        </Button>
      </DialogFooter>
    </>
  );
};

const TrackingSourceDialog = ({
  mode,
  onOpenChange,
  sources,
}: {
  // null = closed.
  mode: TrackingSourceDialogMode | null;
  onOpenChange: (open: boolean) => void;
  sources: TrackingSource[];
}) => {
  return (
    <Dialog open={mode !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{mode ? TITLES[mode.type] : ""}</DialogTitle>
          <DialogDescription>
            Choose its type, or make it the same as another source.
          </DialogDescription>
        </DialogHeader>
        {/* Mounted per open so the form starts from the chosen mode. */}
        {mode && (
          <TrackingSourceForm
            mode={mode}
            sources={sources}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TrackingSourceDialog;
