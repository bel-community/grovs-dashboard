import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import {
  createTrackingSourceAPICall,
  updateTrackingSourceAPICall,
  removeTrackingSourceAPICall,
} from "@/api/trackingSources/trackingSourcesService";
import type {
  CreateTrackingSourcePayload,
  UpdateTrackingSourcePayload,
} from "@/types";

// A source change re-classifies links in every project (their source_kind and
// source_label), so it invalidates the sources list and all project queries,
// which hold the links lists.
function useInvalidateTrackingSources() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.trackingSources.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
  };
}

export function useCreateTrackingSourceMutation() {
  const invalidate = useInvalidateTrackingSources();

  return useMutation({
    mutationFn: (data: CreateTrackingSourcePayload) =>
      createTrackingSourceAPICall(data),
    onSuccess: invalidate,
  });
}

export function useUpdateTrackingSourceMutation() {
  const invalidate = useInvalidateTrackingSources();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateTrackingSourcePayload;
    }) => updateTrackingSourceAPICall(id, data),
    onSuccess: invalidate,
  });
}

export function useRemoveTrackingSourceMutation() {
  const invalidate = useInvalidateTrackingSources();

  return useMutation({
    mutationFn: (id: number) => removeTrackingSourceAPICall(id),
    onSuccess: invalidate,
  });
}
