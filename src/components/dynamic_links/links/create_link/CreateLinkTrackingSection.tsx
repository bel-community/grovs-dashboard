import { useMemo } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SuggestionCombobox from "@/components/common/suggestion-combobox";
import { useProjectSelection } from "@/context/useProjectSelection";
import {
  useTrackingSourcesQuery,
  useTrackingValuesQuery,
} from "@/hooks/queries/useTrackingSourcesQueries";
import { linkSourceOptions } from "@/lib/trackingSources";

// Radix Select can't hold "" as an item value.
const NO_SOURCE = "__none__";

const CreateLinkTrackingSection = ({
  source,
  setSource,
  medium,
  setMedium,
  campaignName,
  setCampaignName,
  disabledActions,
}: {
  source: string;
  medium: string;
  campaignName: string;
  setSource: (value: string) => void;
  setMedium: (value: string) => void;
  setCampaignName: (value: string) => void;
  disabledActions?: boolean;
}) => {
  const { selectedProject } = useProjectSelection();
  const sourcesQuery = useTrackingSourcesQuery(!disabledActions);
  const valuesQuery = useTrackingValuesQuery(
    disabledActions ? undefined : selectedProject?.id,
    source
  );

  const sourceOptions = useMemo(
    () => linkSourceOptions(sourcesQuery.data?.tracking_sources ?? [], source),
    [sourcesQuery.data, source]
  );

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-2 overflow-auto">
        <div className="flex flex-col gap-6 px-6 py-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Source</label>
            {disabledActions ? (
              <Input aria-label="Source" value={source} readOnly />
            ) : (
              <Select
                value={source === "" ? NO_SOURCE : source}
                onValueChange={(value) =>
                  setSource(value === NO_SOURCE ? "" : value)
                }
              >
                <SelectTrigger className="w-full" aria-label="Source">
                  <SelectValue placeholder="Choose a source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_SOURCE}>
                    <span className="text-muted-foreground">No source</span>
                  </SelectItem>
                  {sourceOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <span className="text-xs text-muted-foreground">
              Identifies where the traffic is coming from. The options are the
              marketing sources in Links Behaviour, Sources.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Medium</label>
            <SuggestionCombobox
              ariaLabel="Medium"
              placeholder="e.g. cpc, email, social"
              value={medium}
              onChange={setMedium}
              suggestions={valuesQuery.data?.mediums ?? []}
              readOnly={disabledActions}
            />
            <span className="text-xs text-muted-foreground">
              Identifies the marketing channel or type of link.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Campaign</label>
            <SuggestionCombobox
              ariaLabel="Campaign"
              placeholder="e.g. spring_sale, product_launch"
              value={campaignName}
              onChange={setCampaignName}
              suggestions={valuesQuery.data?.campaigns ?? []}
              readOnly={disabledActions}
            />
            <span className="text-xs text-muted-foreground">
              Identifies the specific campaign or promotion.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateLinkTrackingSection;
