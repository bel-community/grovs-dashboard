import { Badge } from "@/components/ui/badge";
import { TRACKING_SOURCE_KIND_LABELS } from "@/constants/TrackingSourceOptions";
import type { LinkSourceKind } from "@/types";

const VARIANTS = {
  marketing: "default",
  product: "secondary",
  test: "outline",
  unclassified: "outline",
} as const;

const SourceKindBadge = ({ kind }: { kind: LinkSourceKind }) => (
  <Badge
    variant={VARIANTS[kind]}
    className={kind === "unclassified" ? "border-dashed" : undefined}
  >
    {TRACKING_SOURCE_KIND_LABELS[kind]}
  </Badge>
);

export default SourceKindBadge;
