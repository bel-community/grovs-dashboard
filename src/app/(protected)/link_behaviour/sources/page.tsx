"use client";

import { useState } from "react";
import { Link2, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import AppHeader from "@/components/layout/app-header";
import ActionConfirm from "@/components/common/action-confirm";
import SourceKindBadge from "@/components/tracking_sources/SourceKindBadge";
import TrackingSourceDialog, {
  type TrackingSourceDialogMode,
} from "@/components/tracking_sources/TrackingSourceDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTrackingSourcesQuery } from "@/hooks/queries/useTrackingSourcesQueries";
import { useRemoveTrackingSourceMutation } from "@/hooks/mutations/useTrackingSourcesMutations";
import { getApiErrorMessage } from "@/lib/apiErrorHelpers";
import {
  showErrorNotification,
  showSuccessNotification,
} from "@/lib/Notifications";
import type { TrackingSource } from "@/types";

const LoadingRows = ({ columns }: { columns: number }) => (
  <>
    {Array.from({ length: 3 }).map((_, row) => (
      <TableRow key={row}>
        {Array.from({ length: columns }).map((__, col) => (
          <TableCell key={col}>
            <Skeleton className="h-5 w-full max-w-[120px]" />
          </TableCell>
        ))}
      </TableRow>
    ))}
  </>
);

const EmptyRow = ({ columns, text }: { columns: number; text: string }) => (
  <TableRow>
    <TableCell
      colSpan={columns}
      className="py-6 text-center text-sm text-muted-foreground"
    >
      {text}
    </TableCell>
  </TableRow>
);

const SourcesPage = () => {
  const sourcesQuery = useTrackingSourcesQuery();
  const sources = sourcesQuery.data?.tracking_sources ?? [];
  const unclassified = sourcesQuery.data?.unclassified ?? [];
  const loading = sourcesQuery.isPending;

  const removeMutation = useRemoveTrackingSourceMutation();

  const [dialogMode, setDialogMode] = useState<TrackingSourceDialogMode | null>(
    null
  );
  const [toDelete, setToDelete] = useState<TrackingSource | null>(null);

  // Unclassified names can be pointed at any source with its own type.
  const canAlias = sources.some((s) => s.same_as_id === null);

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await removeMutation.mutateAsync(toDelete.id);
      showSuccessNotification("Source deleted");
      setToDelete(null);
    } catch (error) {
      showErrorNotification(
        getApiErrorMessage(error, "Something went wrong, please try again")
      );
    }
  };

  return (
    <div className="flex flex-col relative overflow-hidden h-dvh">
      <div className="border-b border-sidebar-border">
        <AppHeader />
      </div>
      <div className="flex-1 overflow-auto">
        <div className="flex flex-col gap-10 px-6 pt-6 pb-16 max-w-[900px]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[18px] font-semibold tracking-tight">
                Sources
              </h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Classify the tracking source of your links. This list applies to
                every app and brand in this installation.
              </p>
            </div>
            <Button
              size="sm"
              className="pl-3 pr-4 shrink-0"
              onClick={() => setDialogMode({ type: "create" })}
            >
              <Plus className="size-3.5" />
              Add source
            </Button>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Links</TableHead>
                  <TableHead className="w-[52px]">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <LoadingRows columns={4} />
                ) : sourcesQuery.isError ? (
                  <EmptyRow
                    columns={4}
                    text="Couldn't load the sources. Please try again."
                  />
                ) : sources.length === 0 ? (
                  <EmptyRow columns={4} text="No sources in the list yet." />
                ) : (
                  sources.map((source) => (
                    <TableRow key={source.id}>
                      <TableCell className="font-medium">
                        {source.name}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <SourceKindBadge kind={source.effective_kind} />
                          {source.same_as_id !== null && (
                            <span className="text-xs text-muted-foreground">
                              same as {source.same_as_name}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {source.links_count}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              aria-label={`Actions for ${source.name}`}
                            >
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onSelect={() =>
                                setDialogMode({ type: "edit", source })
                              }
                            >
                              <Pencil className="size-3.5" />
                              Change type
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={() => setToDelete(source)}
                            >
                              <Trash2 className="size-3.5" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <h3 className="text-sm font-semibold">Unclassified</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Sources used on links that aren&apos;t in the list yet.
              </p>
            </div>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Source</TableHead>
                    <TableHead className="text-right">Links</TableHead>
                    <TableHead className="text-right">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <LoadingRows columns={3} />
                  ) : sourcesQuery.isError ? (
                    <EmptyRow columns={3} text="Couldn't load the sources." />
                  ) : unclassified.length === 0 ? (
                    <EmptyRow
                      columns={3}
                      text="Every source used on links is classified."
                    />
                  ) : (
                    unclassified.map((item) => (
                      <TableRow key={item.name || "__empty__"}>
                        <TableCell className="font-medium">
                          {item.name || (
                            <span className="text-muted-foreground font-normal">
                              No source
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {item.links_count}
                        </TableCell>
                        <TableCell>
                          {item.name && (
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setDialogMode({
                                    type: "classify",
                                    name: item.name,
                                    relation: "kind",
                                  })
                                }
                              >
                                <Plus className="size-3.5" />
                                Add to list
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={!canAlias}
                                onClick={() =>
                                  setDialogMode({
                                    type: "classify",
                                    name: item.name,
                                    relation: "same_as",
                                  })
                                }
                              >
                                <Link2 className="size-3.5" />
                                Same as…
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      <TrackingSourceDialog
        mode={dialogMode}
        onOpenChange={(open) => {
          if (!open) setDialogMode(null);
        }}
        sources={sources}
      />

      <ActionConfirm
        open={toDelete !== null}
        setOpen={(open) => {
          if (!open) setToDelete(null);
        }}
        onConfirm={handleDelete}
        title={`Delete ${toDelete?.name ?? "source"}?`}
        description="Links with this source will show as unclassified. The links themselves don't change."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default SourcesPage;
