import { StatusBadge, type BadgeVariant } from "@/components/ui/status-badge";
import type { JobPostingStatus, WorkMode } from "../api/job-posting.api";

const STATUS_META: Record<
  JobPostingStatus,
  { label: string; variant: BadgeVariant }
> = {
  DRAFT: { label: "Draft", variant: "neutral" },
  PUBLISHED: { label: "Published", variant: "success" },
  CLOSED: { label: "Closed", variant: "warning" },
  ARCHIVED: { label: "Archived", variant: "danger" },
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  ONSITE: "On-site",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

export function JobStatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status as JobPostingStatus] ?? {
    label: status,
    variant: "neutral" as BadgeVariant,
  };

  return <StatusBadge label={meta.label} variant={meta.variant} showDot />;
}
