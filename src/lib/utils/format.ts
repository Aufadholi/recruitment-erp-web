export function formatDateTime(iso?: string | null): string {
    if (!iso) return "-";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

export function formatSalaryRange(
    min?: number,
    max?: number,
    currency: string = "IDR"
): string {
    if (min == null && max == null) return "Undisclosed";

    const formatter = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    });

    if (min != null && max != null) {
        return `${formatter.format(min)} – ${formatter.format(max)}`;
    }
    if (min != null) return `Mulai ${formatter.format(min)}`;
    return `Hingga ${formatter.format(max!)}`;
}


export function toDateTimeLocalValue(iso?: string): string {
    if (!iso) return "";
    const date = new Date(iso);
    if(Number.isNaN(date.getTime())) return "";

    const offsetMs = date.getTimezoneOffset() * 60 * 1000;
    return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function fromDateTimeLocalValue(value: string): string | undefined {
    if (!value.trim()) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}