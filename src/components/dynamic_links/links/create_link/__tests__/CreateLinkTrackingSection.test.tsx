import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { TrackingSource } from "@/types";

const useTrackingSourcesQuery = vi.fn();
const useTrackingValuesQuery = vi.fn();

vi.mock("@/hooks/queries/useTrackingSourcesQueries", () => ({
  useTrackingSourcesQuery: (...args: unknown[]) =>
    useTrackingSourcesQuery(...args),
  useTrackingValuesQuery: (...args: unknown[]) =>
    useTrackingValuesQuery(...args),
}));

vi.mock("@/context/useProjectSelection", () => ({
  useProjectSelection: () => ({ selectedProject: { id: "proj-1" } }),
}));

import CreateLinkTrackingSection from "../CreateLinkTrackingSection";

const social: TrackingSource = {
  id: 1,
  name: "social",
  kind: "marketing",
  same_as_id: null,
  same_as_name: null,
  effective_kind: "marketing",
  links_count: 4,
};

const renderSection = (
  props: Partial<Parameters<typeof CreateLinkTrackingSection>[0]> = {}
) => {
  const handlers = {
    setSource: vi.fn(),
    setMedium: vi.fn(),
    setCampaignName: vi.fn(),
  };
  render(
    <CreateLinkTrackingSection
      source=""
      medium=""
      campaignName=""
      {...handlers}
      {...props}
    />
  );
  return handlers;
};

// cmdk uses ResizeObserver and scrollIntoView, which jsdom doesn't ship.
beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    class ResizeObserverStub {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    (
      globalThis as unknown as { ResizeObserver: typeof ResizeObserverStub }
    ).ResizeObserver = ResizeObserverStub;
  }
  Element.prototype.scrollIntoView ??= () => {};
});

describe("CreateLinkTrackingSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useTrackingSourcesQuery.mockReturnValue({
      data: { tracking_sources: [social], unclassified: [] },
    });
    useTrackingValuesQuery.mockReturnValue({
      data: { mediums: ["cpc", "email"], campaigns: ["spring"] },
    });
  });

  it("asks for the values used with the chosen source in the project", () => {
    renderSection({ source: "social" });
    expect(useTrackingValuesQuery).toHaveBeenCalledWith("proj-1", "social");
  });

  it("shows a source that isn't an option so saving keeps it", () => {
    renderSection({ source: "legacy" });
    expect(screen.getByRole("combobox", { name: "Source" })).toHaveTextContent(
      "legacy"
    );
  });

  it("picks a suggested medium", async () => {
    const { setMedium } = renderSection({ source: "social" });

    await userEvent.click(screen.getByRole("combobox", { name: "Medium" }));
    await userEvent.click(await screen.findByText("email"));

    expect(setMedium).toHaveBeenCalledWith("email");
  });

  it("accepts a new campaign value", async () => {
    const { setCampaignName } = renderSection({ source: "social" });

    await userEvent.click(screen.getByRole("combobox", { name: "Campaign" }));
    await userEvent.type(
      screen.getByPlaceholderText("Search or type a new value…"),
      "black_friday{Enter}"
    );

    expect(setCampaignName).toHaveBeenCalledWith("black_friday");
  });

  it("is read-only and fetches nothing when actions are disabled", () => {
    renderSection({
      source: "social",
      medium: "cpc",
      campaignName: "spring",
      disabledActions: true,
    });

    expect(screen.getByLabelText("Source")).toHaveAttribute("readonly");
    expect(screen.getByLabelText("Medium")).toHaveValue("cpc");
    expect(screen.getByLabelText("Medium")).toHaveAttribute("readonly");
    expect(screen.getByLabelText("Campaign")).toHaveAttribute("readonly");
    expect(useTrackingSourcesQuery).toHaveBeenCalledWith(false);
    expect(useTrackingValuesQuery).toHaveBeenCalledWith(undefined, "social");
  });
});
