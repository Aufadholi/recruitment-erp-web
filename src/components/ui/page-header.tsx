import type { ReactNode } from "react";

interface PageHeaderProps {
  sectionLabel?: string;
  currentLabel?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function PageHeader({
  sectionLabel,
  currentLabel,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {sectionLabel && (
          <p className="mb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {sectionLabel}
            {currentLabel && (
              <>
                <span className="mx-1.5">&gt;</span>
                <span className="normal-case text-foreground">
                  {currentLabel}
                </span>
              </>
            )}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
