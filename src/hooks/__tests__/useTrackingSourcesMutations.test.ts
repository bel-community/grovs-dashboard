import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import { createTestQueryClient } from "./query-test-utils";
import {
  useCreateTrackingSourceMutation,
  useUpdateTrackingSourceMutation,
  useRemoveTrackingSourceMutation,
} from "../mutations/useTrackingSourcesMutations";
import { ApiError } from "@/lib/ApiError";

vi.mock("@/api/trackingSources/trackingSourcesService", () => ({
  createTrackingSourceAPICall: vi.fn(),
  updateTrackingSourceAPICall: vi.fn(),
  removeTrackingSourceAPICall: vi.fn(),
}));

import {
  createTrackingSourceAPICall,
  updateTrackingSourceAPICall,
  removeTrackingSourceAPICall,
} from "@/api/trackingSources/trackingSourcesService";

const mockedCreate = vi.mocked(createTrackingSourceAPICall);
const mockedUpdate = vi.mocked(updateTrackingSourceAPICall);
const mockedRemove = vi.mocked(removeTrackingSourceAPICall);

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(
      QueryClientProvider,
      { client: queryClient },
      children
    );
  };
}

function expectSourcesAndLinksInvalidated(
  invalidateSpy: ReturnType<typeof vi.spyOn>
) {
  expect(invalidateSpy).toHaveBeenCalledWith({
    queryKey: ["trackingSources"],
  });
  expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["projects"] });
}

describe("useTrackingSourcesMutations", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    vi.clearAllMocks();
  });

  describe("useCreateTrackingSourceMutation", () => {
    it("creates a source with a kind", async () => {
      mockedCreate.mockResolvedValueOnce({ data: {} } as never);

      const { result } = renderHook(() => useCreateTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await act(async () => {
        await result.current.mutateAsync({ name: "social", kind: "marketing" });
      });

      expect(mockedCreate).toHaveBeenCalledWith({
        name: "social",
        kind: "marketing",
      });
    });

    it("creates a source that is the same as another", async () => {
      mockedCreate.mockResolvedValueOnce({ data: {} } as never);

      const { result } = renderHook(() => useCreateTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await act(async () => {
        await result.current.mutateAsync({ name: "ig-bel", same_as_id: 1 });
      });

      expect(mockedCreate).toHaveBeenCalledWith({
        name: "ig-bel",
        same_as_id: 1,
      });
    });

    it("invalidates the sources list and the links on success", async () => {
      mockedCreate.mockResolvedValueOnce({ data: {} } as never);
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      const { result } = renderHook(() => useCreateTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await act(async () => {
        await result.current.mutateAsync({ name: "social", kind: "test" });
      });

      expectSourcesAndLinksInvalidated(invalidateSpy);
    });

    it("rejects with the backend error and invalidates nothing", async () => {
      const error = new ApiError("Forbidden", 403, undefined, {
        error: "Only admins can edit sources",
      });
      mockedCreate.mockRejectedValueOnce(error);
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      const { result } = renderHook(() => useCreateTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await expect(
        act(() =>
          result.current.mutateAsync({ name: "social", kind: "marketing" })
        )
      ).rejects.toBe(error);
      expect(invalidateSpy).not.toHaveBeenCalled();
    });
  });

  describe("useUpdateTrackingSourceMutation", () => {
    it("sends the id and the changes", async () => {
      mockedUpdate.mockResolvedValueOnce({ data: {} } as never);

      const { result } = renderHook(() => useUpdateTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await act(async () => {
        await result.current.mutateAsync({
          id: 2,
          data: { kind: "product", same_as_id: null },
        });
      });

      expect(mockedUpdate).toHaveBeenCalledWith(2, {
        kind: "product",
        same_as_id: null,
      });
    });

    it("invalidates the sources list and the links on success", async () => {
      mockedUpdate.mockResolvedValueOnce({ data: {} } as never);
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      const { result } = renderHook(() => useUpdateTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await act(async () => {
        await result.current.mutateAsync({ id: 2, data: { same_as_id: 1 } });
      });

      expectSourcesAndLinksInvalidated(invalidateSpy);
    });
  });

  describe("useRemoveTrackingSourceMutation", () => {
    it("deletes the source by id", async () => {
      mockedRemove.mockResolvedValueOnce({ data: undefined } as never);

      const { result } = renderHook(() => useRemoveTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await act(async () => {
        await result.current.mutateAsync(1);
      });

      expect(mockedRemove).toHaveBeenCalledWith(1);
    });

    it("invalidates the sources list and the links on success", async () => {
      mockedRemove.mockResolvedValueOnce({ data: undefined } as never);
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      const { result } = renderHook(() => useRemoveTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await act(async () => {
        await result.current.mutateAsync(1);
      });

      expectSourcesAndLinksInvalidated(invalidateSpy);
    });

    it("rejects when another source is the same as this one (422)", async () => {
      const error = new ApiError("Unprocessable", 422, undefined, {
        error: "ig-bel is the same as this source",
      });
      mockedRemove.mockRejectedValueOnce(error);

      const { result } = renderHook(() => useRemoveTrackingSourceMutation(), {
        wrapper: createWrapper(queryClient),
      });

      await expect(act(() => result.current.mutateAsync(1))).rejects.toBe(
        error
      );
    });
  });
});
