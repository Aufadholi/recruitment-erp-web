import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  "success" | "neutral" | "warning" | "danger" | "info";

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  showDot?: boolean;
  className?: string;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  success: "border-emerald-500/25 bg-emerald-500/15 text-emerald-400",
  neutral: "border-border bg-secondary/60 text-muted-foreground",
  warning: "border-amber-500/25 bg-amber-500/15 text-amber-300",
  danger: "border-red-500/25 bg-red-500/15 text-red-400",
  info: "border-indigo-400/20 bg-indigo-500/20 text-indigo-300",
};

const DOT_STYLES: Record<BadgeVariant, string> = {
  success: "bg-emerald-400",
  neutral: "bg-muted-foreground",
  warning: "bg-amber-300",
  danger: "bg-red-400",
  info: "bg-indigo-300",
};

export function StatusBadge({
  label,
  variant = "neutral",
  showDot = false,
  className,
}: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        VARIANT_STYLES[variant],
        className
      )}
    >
      {showDot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", DOT_STYLES[variant])} />
      )}
      {label}
    </Badge>
  );
}
