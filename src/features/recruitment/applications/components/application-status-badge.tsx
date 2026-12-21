import { Badge } from "@/components/ui/badge";
import type {
  AdminTargetedStatus,
  ApplicationStatus,
} from "../api/application.api";

export const PIPELINE_STAGES = [
  { key: "APPLIED", label: "Applied" },
  { key: "PSIKOTEST", label: "Psikotest" },
  { key: "DISC", label: "DISC" },
  { key: "KRAEPELIN", label: "Kraepelin" },
  { key: "ACCEPTED", label: "Accepted" },
] as const;

export const NEXT_STAGE_MAP: Partial<
  Record<ApplicationStatus, { status: AdminTargetedStatus; label: string }>
> = {
  APPLIED: { status: "PSIKOTEST", label: "Lanjut ke Psikotest" },
  PSIKOTEST: { status: "DISC", label: "Lanjut ke Tes DISC" },
  DISC: { status: "KRAEPELIN", label: "Lanjut ke Tes Kraepelin" },
  KRAEPELIN: { status: "ACCEPTED", label: "Terima Pelamar (Accepted)" },
};

const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  APPLIED: {
    label: "Applied",
    className: "border-sky-400/25 bg-sky-500/15 text-sky-300",
  },
  PSIKOTEST: {
    label: "Psikotest",
    className: "border-indigo-400/25 bg-indigo-500/15 text-indigo-300",
  },
  DISC: {
    label: "DISC",
    className: "border-violet-400/25 bg-violet-500/15 text-violet-300",
  },
  KRAEPELIN: {
    label: "Kraepelin",
    className: "border-amber-400/25 bg-amber-500/15 text-amber-300",
  },
  ACCEPTED: {
    label: "Accepted",
    className: "border-emerald-400/25 bg-emerald-500/15 text-emerald-300",
  },
  REJECTED: {
    label: "Rejected",
    className: "border-red-400/25 bg-red-500/15 text-red-300",
  },
  WITHDRAW: {
    label: "Withdraw",
    className: "border-border bg-secondary text-muted-foreground",
  },
};

export function getApplicationStatusLabel(status: string): string {
  return STATUS_STYLE[status]?.label ?? status;
}

export function isTerminalApplicationStatus(status: string): boolean {
  return (
    status === "ACCEPTED" || status === "REJECTED" || status === "WITHDRAW"
  );
}

export function ApplicationStatusBadge({
  status,
  statusLast,
}: {
  status: string;
  statusLast?: string | null;
}) {
  const style = STATUS_STYLE[status] ?? {
    label: status,
    className: "border-border bg-secondary text-muted-foreground",
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <Badge variant="outline" className={style.className}>
        {style.label}
      </Badge>
      {statusLast && (
        <span className="text-[11px] text-muted-foreground">
          Last: {getApplicationStatusLabel(statusLast)}
        </span>
      )}
    </div>
  );
}

export function formatDateID(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTimeID(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

export function formatFileSizeKB(bytes?: number): string {
  if (!bytes || bytes <= 0) return "0 KB";
  return `${(bytes / 1024).toFixed(1)} KB`;
}
