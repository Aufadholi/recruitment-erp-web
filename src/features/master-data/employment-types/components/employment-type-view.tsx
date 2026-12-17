"use client";

import { useCallback, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { PermissionGuard } from "@/features/auth/components/permission-guard";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { ErrorBanner } from "@/components/ui/error-banner";
import { formatDateTime } from "@/lib/utils/format";
import { extractApiError } from "@/lib/api/axios";
import { useDebounce } from "@/lib/hooks/use-debounce";
import type {
  EmploymentTypeItem,
  MasterStatusFilter,
} from "../api/employment-type.api";
import {
  useDeleteEmploymentType,
  useEmploymentTypes,
} from "../hooks/use-employment-types";
import { EmploymentTypeFormModal } from "./employment-type-form-modal";

const STATUS_OPTIONS: { label: string; value: MasterStatusFilter }[] = [
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
  { label: "Semua Status", value: "all" },
];

export function EmploymentTypesView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<MasterStatusFilter>("active");
  const debouncedSearch = useDebounce(search, 350);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EmploymentTypeItem | null>(
    null
  );
  const [deletingItem, setDeletingItem] = useState<EmploymentTypeItem | null>(
    null
  );

  const query = useEmploymentTypes({
    page,
    limit: 10,
    search: debouncedSearch,
    status,
  });

  const deleteMutation = useDeleteEmploymentType();

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  const openCreateModal = useCallback(() => {
    setEditingItem(null);
    setFormOpen(true);
  }, []);

  const openEditModal = useCallback((item: EmploymentTypeItem) => {
    setEditingItem(item);
    setFormOpen(true);
  }, []);

  const openDeleteModal = useCallback(
    (item: EmploymentTypeItem) => {
      deleteMutation.reset();
      setDeletingItem(item);
    },
    [deleteMutation]
  );

  function handleConfirmDelete() {
    if (!deletingItem) return;
    deleteMutation.mutate(deletingItem.id, {
      onSuccess: () => setDeletingItem(null),
    });
  }

  const columns = useMemo<ColumnDef<EmploymentTypeItem>[]>(
    () => [
      {
        key: "code",
        header: "Kode",
        cellClassName: "font-mono text-xs font-semibold text-slate-900",
        cell: (row) => row.code,
      },
      {
        key: "name",
        header: "Nama Tipe Pekerjaan",
        cellClassName: "font-medium text-slate-900",
        cell: (row) => row.name,
      },
      {
        key: "status",
        header: "Status",
        cell: (row) => (
          <StatusBadge
            label={row.is_active ? "Aktif" : "Nonaktif"}
            variant={row.is_active ? "success" : "neutral"}
          />
        ),
      },
      {
        key: "updated_at",
        header: "Terakhir Diubah",
        cellClassName: "text-xs text-slate-500 whitespace-nowrap",
        cell: (row) => formatDateTime(row.updated_at),
      },
      {
        key: "actions",
        header: "Aksi",
        headerClassName: "text-right",
        cellClassName: "text-right whitespace-nowrap",
        cell: (row) => (
          <PermissionGuard permission="employment_types:write">
            <div className="inline-flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() => openEditModal(row)}
                title="Edit tipe pekerjaan"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openDeleteModal(row)}
                title="Hapus tipe pekerjaan"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </PermissionGuard>
        ),
      },
    ],
    [openEditModal, openDeleteModal]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Employment Types
          </h1>
          <p className="text-sm text-slate-500">
            Kelola master data status hubungan kerja untuk lowongan pekerjaan.
          </p>
        </div>

        <PermissionGuard permission="employment_types:write">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Tambah Tipe Pekerjaan
          </button>
        </PermissionGuard>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari berdasarkan kode atau nama tipe pekerjaan..."
            className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter status tipe pekerjaan"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as MasterStatusFilter);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {query.isError && (
        <ErrorBanner
          message={extractApiError(
            query.error,
            "Gagal memuat daftar tipe pekerjaan"
          )}
        />
      )}

      <div>
        <DataTable
          columns={columns}
          data={items}
          rowKey={(row) => row.id}
          isLoading={query.isLoading}
          emptyMessage={
            debouncedSearch
              ? `Tidak ada tipe pekerjaan yang cocok dengan "${debouncedSearch}".`
              : "Belum ada data tipe pekerjaan."
          }
        />

        {meta && (
          <div className="-mt-px rounded-b-xl border border-t-0 border-slate-200">
            <Pagination
              page={meta.page}
              limit={meta.limit}
              total={meta.total_items}
              totalPages={meta.total_pages}
              isFetching={query.isFetching}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      <EmploymentTypeFormModal
        isOpen={formOpen}
        initialData={editingItem}
        onClose={() => setFormOpen(false)}
      />

      <ConfirmDeleteModal
        isOpen={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Tipe Pekerjaan"
        entityLabel="tipe pekerjaan"
        itemName={
          deletingItem
            ? `${deletingItem.name} (${deletingItem.code})`
            : undefined
        }
        isPending={deleteMutation.isPending}
        errorMessage={
          deleteMutation.isError
            ? extractApiError(
                deleteMutation.error,
                "Gagal menghapus tipe pekerjaan"
              )
            : null
        }
      />
    </div>
  );
}
