import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

interface ErrorBannerProps {
  message?: string | null;
  size?: "sm" | "md";
  className?: string;
}

export function ErrorBanner({
  message,
  size = "md",
  className,
}: ErrorBannerProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2 border border-red-500/30 bg-red-500/10 text-red-400",
        size === "sm" ? "rounded-lg p-3 text-xs" : "rounded-xl p-4 text-sm",
        className
      )}
    >
      <HugeiconsIcon
        icon={AlertCircleIcon}
        strokeWidth={1.8}
        className="mt-0.5 size-4 shrink-0"
      />
      <span>{message}</span>
    </div>
  );
}
