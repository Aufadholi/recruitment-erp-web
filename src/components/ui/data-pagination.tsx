"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import {
  Pagination as ShadcnPagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";

interface DataPaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  isFetching?: boolean;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({
  page,
  limit,
  total,
  totalPages,
  isFetching = false,
  onPageChange,
}: DataPaginationProps) {
  const safeTotalPages = Math.max(totalPages, 1);
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-card px-5 py-3.5 text-xs text-muted-foreground sm:flex-row">
      <div>
        Menampilkan{" "}
        <span className="font-medium text-foreground">
          {startItem}–{endItem}
        </span>{" "}
        dari <span className="font-medium text-foreground">{total}</span> data
      </div>

      <ShadcnPagination className="mx-0 w-auto justify-end">
        <PaginationContent className="gap-2">
          <PaginationItem>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-border bg-background text-xs text-muted-foreground hover:text-foreground"
              isDisabled={page <= 1 || isFetching}
              onPress={() => onPageChange(page - 1)}
            >
              <HugeiconsIcon
                icon={ArrowLeft01Icon}
                strokeWidth={1.8}
                className="size-3.5"
              />
              Sebelumnya
            </Button>
          </PaginationItem>

          <PaginationItem>
            <span className="px-2 text-xs font-medium text-foreground">
              Hal. {page} / {safeTotalPages}
            </span>
          </PaginationItem>

          <PaginationItem>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-border bg-background text-xs text-muted-foreground hover:text-foreground"
              isDisabled={page >= safeTotalPages || isFetching}
              onPress={() => onPageChange(page + 1)}
            >
              Berikutnya
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                strokeWidth={1.8}
                className="size-3.5"
              />
            </Button>
          </PaginationItem>
        </PaginationContent>
      </ShadcnPagination>
    </div>
  );
}
