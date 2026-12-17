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
  JobLocationItem,
  MasterStatusFilter,
} from "../api/job-location.api";
import {
  useDeleteJobLocation,
  useJobLocation,
} from "../hooks/use-job-location";
import { JobLocationFormModal } from "./job-location-form-modal";

const STATUS_OPTIONS: { label: string; value: MasterStatusFilter }[] = [
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
  { label: "Semua Status", value: "all" },
];

function formatRegion(row: JobLocationItem): string {
  return [row.city, row.province, row.country].filter(Boolean).join(", ");
}

export function JobLocationsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<MasterStatusFilter>("active");
  const debouncedSearch = useDebounce(search, 350);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<JobLocationItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<JobLocationItem | null>(
    null
  );

  const query = useJobLocation({
    page,
    limit: 10,
    search: debouncedSearch,
    status,
  });

  const deleteMutation = useDeleteJobLocation();

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  const openCreateModal = useCallback(() => {
    setEditingItem(null);
    setFormOpen(true);
  }, []);

  const openEditModal = useCallback((item: JobLocationItem) => {
    setEditingItem(item);
    setFormOpen(true);
  }, []);

  const openDeleteModal = useCallback(
    (item: JobLocationItem) => {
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

  const columns = useMemo<ColumnDef<JobLocationItem>[]>(
    () => [
      {
        key: "code",
        header: "Kode",
        cellClassName: "font-mono text-xs font-semibold text-slate-900",
        cell: (row) => row.code,
      },
      {
        key: "name",
        header: "Nama Lokasi",
        cellClassName: "font-medium text-slate-900",
        cell: (row) => row.name,
      },
      {
        key: "region",
        header: "Kota / Wilayah",
        cellClassName: "text-slate-600",
        cell: (row) => formatRegion(row),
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
          <PermissionGuard permission="job_locations:write">
            <div className="inline-flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() => openEditModal(row)}
                title="Edit lokasi"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openDeleteModal(row)}
                title="Hapus lokasi"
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
            Job Locations
          </h1>
          <p className="text-sm text-slate-500">
            Kelola daftar kantor cabang, kota, dan area penempatan kandidat.
          </p>
        </div>

        <PermissionGuard permission="job_locations:write">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Tambah Lokasi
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
            placeholder="Cari berdasarkan kode, nama kantor, atau kota..."
            className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter status lokasi"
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
          message={extractApiError(query.error, "Terjadi kesalahan")}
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
              ? `Tidak ada lokasi yang cocok dengan "${debouncedSearch}".`
              : "Belum ada data lokasi kerja."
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

      <JobLocationFormModal
        isOpen={formOpen}
        initialData={editingItem}
        onClose={() => setFormOpen(false)}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Job Location"
        entityLabel="job location"
        itemName={
          deletingItem
            ? `${deletingItem.name} (${deletingItem.code})`
            : undefined
        }
        isPending={deleteMutation.isPending}
        errorMessage={
          deleteMutation.isError
            ? extractApiError(deleteMutation.error, "Gagal menghapus job level")
            : null
        }
      />
    </div>
  );
}
