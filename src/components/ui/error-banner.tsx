import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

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
        "flex items-start gap-2 border border-red-200 bg-red-50 text-red-700",
        size === "sm" ? "rounded-lg p-3 text-xs" : "rounded-xl p-4 text-sm",
        className
      )}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
