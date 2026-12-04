import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { getTrackingSourcesAPICall } from "@/api/trackingSources/trackingSourcesService";
import { getTrackingValuesAPICall } from "@/api/links/linksService";
import type { TrackingSourcesList, TrackingValues } from "@/types";

export function useTrackingSourcesQuery(enabled: boolean = true) {
  return useQuery<TrackingSourcesList>({
    queryKey: queryKeys.trackingSources.all,
    queryFn: async () => {
      const response = await getTrackingSourcesAPICall();
      return response.data;
    },
    enabled,
  });
}

// Mediums and campaigns already used with `source` in the project, to suggest
// them in the link form.
export function useTrackingValuesQuery(
  projectId: string | undefined,
  source: string | undefined
) {
  return useQuery<TrackingValues>({
    queryKey: queryKeys.projects.trackingValues(projectId!, source!),
    queryFn: async () => {
      const response = await getTrackingValuesAPICall(projectId!, source!);
      return response.data;
    },
    enabled: !!projectId && !!source && source.length > 0,
  });
}
