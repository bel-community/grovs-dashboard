import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import { createTestQueryClient } from "./query-test-utils";
import {
  useTrackingSourcesQuery,
  useTrackingValuesQuery,
} from "../queries/useTrackingSourcesQueries";
import type { TrackingSourcesList } from "@/types";

vi.mock("@/api/trackingSources/trackingSourcesService", () => ({
  getTrackingSourcesAPICall: vi.fn(),
}));

vi.mock("@/api/links/linksService", () => ({
  getTrackingValuesAPICall: vi.fn(),
}));

import { getTrackingSourcesAPICall } from "@/api/trackingSources/trackingSourcesService";
import { getTrackingValuesAPICall } from "@/api/links/linksService";

const mockedGetSources = vi.mocked(getTrackingSourcesAPICall);
const mockedGetValues = vi.mocked(getTrackingValuesAPICall);

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(
      QueryClientProvider,
      { client: queryClient },
      children
    );
  };
}

const sourcesList: TrackingSourcesList = {
  tracking_sources: [
    {
      id: 1,
      name: "social",
      kind: "marketing",
      same_as_id: null,
      same_as_name: null,
      effective_kind: "marketing",
      links_count: 4,
    },
    {
      id: 2,
      name: "ig-bel",
      kind: null,
      same_as_id: 1,
      same_as_name: "social",
      effective_kind: "marketing",
      links_count: 2,
    },
  ],
  unclassified: [{ name: "newsletter", links_count: 3 }],
};

describe("useTrackingSourcesQueries", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    vi.clearAllMocks();
  });

  describe("useTrackingSourcesQuery", () => {
    it("returns the sources and the unclassified names", async () => {
      mockedGetSources.mockResolvedValueOnce({ data: sourcesList } as never);

      const { result } = renderHook(() => useTrackingSourcesQuery(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(mockedGetSources).toHaveBeenCalledTimes(1);
      expect(result.current.data).toEqual(sourcesList);
    });

    it("is disabled when enabled is false", () => {
      const { result } = renderHook(() => useTrackingSourcesQuery(false), {
        wrapper: createWrapper(queryClient),
      });
      expect(result.current.fetchStatus).toBe("idle");
      expect(mockedGetSources).not.toHaveBeenCalled();
    });

    it("surfaces API errors", async () => {
      mockedGetSources.mockRejectedValueOnce(new Error("boom"));

      const { result } = renderHook(() => useTrackingSourcesQuery(), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error).toEqual(new Error("boom"));
    });
  });

  describe("useTrackingValuesQuery", () => {
    it("fetches the values used with the source in the project", async () => {
      const values = { mediums: ["cpc", "email"], campaigns: ["spring"] };
      mockedGetValues.mockResolvedValueOnce({ data: values } as never);

      const { result } = renderHook(
        () => useTrackingValuesQuery("proj-1", "social"),
        { wrapper: createWrapper(queryClient) }
      );

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(mockedGetValues).toHaveBeenCalledWith("proj-1", "social");
      expect(result.current.data).toEqual(values);
    });

    it("is disabled without a project", () => {
      const { result } = renderHook(
        () => useTrackingValuesQuery(undefined, "social"),
        { wrapper: createWrapper(queryClient) }
      );
      expect(result.current.fetchStatus).toBe("idle");
      expect(mockedGetValues).not.toHaveBeenCalled();
    });

    it("is disabled when no source is chosen", () => {
      const { result } = renderHook(
        () => useTrackingValuesQuery("proj-1", ""),
        { wrapper: createWrapper(queryClient) }
      );
      expect(result.current.fetchStatus).toBe("idle");
      expect(mockedGetValues).not.toHaveBeenCalled();
    });
  });
});
