import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { TrackingSource } from "@/types";

const createMutateAsync = vi.fn();
const updateMutateAsync = vi.fn();

vi.mock("@/hooks/mutations/useTrackingSourcesMutations", () => ({
  useCreateTrackingSourceMutation: () => ({
    mutateAsync: createMutateAsync,
    isPending: false,
  }),
  useUpdateTrackingSourceMutation: () => ({
    mutateAsync: updateMutateAsync,
    isPending: false,
  }),
}));

vi.mock("@/lib/Notifications", () => ({
  showErrorNotification: vi.fn(),
  showSuccessNotification: vi.fn(),
}));

import TrackingSourceDialog from "../TrackingSourceDialog";
import { showErrorNotification } from "@/lib/Notifications";
import { ApiError } from "@/lib/ApiError";

const social: TrackingSource = {
  id: 1,
  name: "social",
  kind: "marketing",
  same_as_id: null,
  same_as_name: null,
  effective_kind: "marketing",
  links_count: 4,
};

const igBel: TrackingSource = {
  id: 2,
  name: "ig-bel",
  kind: null,
  same_as_id: 1,
  same_as_name: "social",
  effective_kind: "marketing",
  links_count: 2,
};

describe("TrackingSourceDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("keeps Save disabled until the source has a name and a type", async () => {
    render(
      <TrackingSourceDialog
        mode={{ type: "create" }}
        onOpenChange={vi.fn()}
        sources={[social]}
      />
    );

    await userEvent.type(screen.getByLabelText("Source"), "newsletter");
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("turns an alias into a source with its own type", async () => {
    updateMutateAsync.mockResolvedValueOnce({});
    const onOpenChange = vi.fn();
    render(
      <TrackingSourceDialog
        mode={{ type: "edit", source: igBel }}
        onOpenChange={onOpenChange}
        sources={[social, igBel]}
      />
    );

    await userEvent.click(screen.getByRole("tab", { name: "Type" }));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(updateMutateAsync).toHaveBeenCalledWith({
      id: 2,
      data: { kind: "marketing", same_as_id: null },
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not let a source others point to become an alias", () => {
    render(
      <TrackingSourceDialog
        mode={{ type: "edit", source: social }}
        onOpenChange={vi.fn()}
        sources={[social, igBel]}
      />
    );

    expect(screen.getByRole("tab", { name: "Same as" })).toBeDisabled();
  });

  it("shows the backend error and stays open when saving fails", async () => {
    updateMutateAsync.mockRejectedValueOnce(
      new ApiError("Forbidden", 403, undefined, {
        error: "Only admins can edit sources",
      })
    );
    const onOpenChange = vi.fn();
    render(
      <TrackingSourceDialog
        mode={{ type: "edit", source: social }}
        onOpenChange={onOpenChange}
        sources={[social]}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(showErrorNotification).toHaveBeenCalledWith(
      "Only admins can edit sources"
    );
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
