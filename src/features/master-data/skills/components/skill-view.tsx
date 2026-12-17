"use client";

import { useCallback, useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Delete02Icon,
  PencilEdit02Icon,
  PlusSignIcon,
  Search01Icon,
  Tag01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { Pagination } from "@/components/ui/data-pagination";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { PermissionGuard } from "@/features/auth/components/permission-guard";
import { extractApiError } from "@/lib/api/axios";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { formatDateTime } from "@/lib/utils/format";
import type { MasterStatusFilter, SkillItem } from "../api/skill.api";
import { useDeleteSkill, useSkills } from "../hooks/use-skill";
import { SkillFormModal } from "./skill-form-modal";

const STATUS_OPTIONS: { label: string; value: MasterStatusFilter }[] = [
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
  { label: "Semua Status", value: "all" },
];

export function SkillsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<MasterStatusFilter>("active");

  const debouncedSearch = useDebounce(search, 350);
  const debouncedCategory = useDebounce(category, 350);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SkillItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<SkillItem | null>(null);

  const query = useSkills({
    page,
    limit: 10,
    search: debouncedSearch,
    category: debouncedCategory,
    status,
  });

  const deleteMutation = useDeleteSkill();
  const { reset: resetDelete } = deleteMutation;

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  const openCreateModal = useCallback(() => {
    setEditingItem(null);
    setFormOpen(true);
  }, []);

  const openEditModal = useCallback((item: SkillItem) => {
    setEditingItem(item);
    setFormOpen(true);
  }, []);

  const openDeleteModal = useCallback(
    (item: SkillItem) => {
      resetDelete();
      setDeletingItem(item);
    },
    [resetDelete]
  );

  function handleConfirmDelete() {
    if (!deletingItem) return;
    deleteMutation.mutate(deletingItem.id, {
      onSuccess: () => setDeletingItem(null),
    });
  }

  const columns = useMemo<ColumnDef<SkillItem>[]>(
    () => [
      {
        key: "name",
        header: "Nama Skill",
        cellClassName: "font-medium text-foreground",
        cell: (row) => row.name,
      },
      {
        key: "slug",
        header: "Slug",
        cellClassName: "font-mono text-xs text-muted-foreground",
        cell: (row) => row.slug,
      },
      {
        key: "category",
        header: "Kategori",
        cell: (row) =>
          row.category ? (
            <StatusBadge label={row.category} variant="info" />
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        key: "status",
        header: "Status",
        cell: (row) => (
          <StatusBadge
            label={row.is_active ? "Aktif" : "Nonaktif"}
            variant={row.is_active ? "success" : "neutral"}
            showDot={row.is_active}
          />
        ),
      },
      {
        key: "updated_at",
        header: "Terakhir Diubah",
        cellClassName: "text-xs text-muted-foreground whitespace-nowrap",
        cell: (row) => formatDateTime(row.updated_at),
      },
      {
        key: "actions",
        header: "Aksi",
        headerClassName: "text-right",
        cellClassName: "text-right whitespace-nowrap",
        cell: (row) => (
          <PermissionGuard permission="skills:write">
            <div className="inline-flex items-center justify-end gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Edit skill"
                onPress={() => openEditModal(row)}
                className="border-border bg-background text-muted-foreground hover:text-foreground"
              >
                <HugeiconsIcon
                  icon={PencilEdit02Icon}
                  strokeWidth={1.8}
                  className="size-3.5"
                />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Hapus skill"
                onPress={() => openDeleteModal(row)}
                className="border-border bg-background text-muted-foreground hover:border-red-500/40 hover:text-red-400"
              >
                <HugeiconsIcon
                  icon={Delete02Icon}
                  strokeWidth={1.8}
                  className="size-3.5"
                />
              </Button>
            </div>
          </PermissionGuard>
        ),
      },
    ],
    [openEditModal, openDeleteModal]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        sectionLabel="Master Data"
        currentLabel="Skills"
        title="Skills"
        description="Kelola katalog kompetensi yang dapat dipasang pada kualifikasi lowongan kerja."
        action={
          <PermissionGuard permission="skills:write">
            <Button type="button" onPress={openCreateModal}>
              <HugeiconsIcon
                icon={PlusSignIcon}
                strokeWidth={2}
                className="size-4"
              />
              Tambah Skill
            </Button>
          </PermissionGuard>
        }
      />

      {query.isError && (
        <ErrorBanner
          message={extractApiError(query.error, "Gagal memuat daftar skill")}
        />
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <HugeiconsIcon
              icon={Search01Icon}
              strokeWidth={1.8}
              className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari berdasarkan nama atau slug skill..."
              className="pl-9"
            />
          </div>

          <div className="relative sm:w-52">
            <HugeiconsIcon
              icon={Tag01Icon}
              strokeWidth={1.8}
              className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
            />
            <Input
              type="text"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              placeholder="Filter kategori..."
              className="pl-9"
            />
          </div>

          <Select
            aria-label="Filter status skill"
            selectedKey={status}
            onSelectionChange={(key) => {
              if (key) {
                setStatus(String(key) as MasterStatusFilter);
                setPage(1);
              }
            }}
          >
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} id={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DataTable
          embedded
          columns={columns}
          data={items}
          rowKey={(row) => row.id}
          isLoading={query.isLoading}
          emptyMessage={
            debouncedSearch || debouncedCategory
              ? "Tidak ada skill yang sesuai dengan filter."
              : "Belum ada data skill."
          }
        />

        {meta && (
          <Pagination
            page={meta.page}
            limit={meta.limit}
            total={meta.total_items}
            totalPages={meta.total_pages}
            isFetching={query.isFetching}
            onPageChange={setPage}
          />
        )}
      </div>

      <SkillFormModal
        isOpen={formOpen}
        initialData={editingItem}
        onClose={() => setFormOpen(false)}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Skill"
        entityLabel="skill"
        itemName={deletingItem?.name}
        isPending={deleteMutation.isPending}
        errorMessage={
          deleteMutation.isError
            ? extractApiError(deleteMutation.error, "Gagal menghapus skill")
            : null
        }
      />
    </div>
  );
}
