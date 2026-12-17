"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Trash2,
  XCircle,
} from "lucide-react";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { Pagination } from "@/components/ui/pagination";
import { PermissionGuard } from "@/features/auth/components/permission-guard";
import { useDepartments } from "@/features/master-data/departments/hooks/use-departmen";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { ErrorBanner } from "@/components/ui/error-banner";
import { extractApiError } from "@/lib/api/axios";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { formatSalaryRange } from "@/lib/utils/format";
import type {
  AdminJobPostingItem,
  JobPostingStatus,
  WorkMode,
} from "../api/job-posting.api";
import {
  useChangeJobPostingStatus,
  useDeleteJobPosting,
  useJobPostings,
} from "../hooks/use-job-posting";
import { JobStatusBadge, WORK_MODE_LABELS } from "./job-status-badge";

const STATUS_FILTER_OPTIONS: { label: string; value: JobPostingStatus | "" }[] =
  [
    { label: "Semua Status", value: "" },
    { label: "Draft", value: "DRAFT" },
    { label: "Published", value: "PUBLISHED" },
    { label: "Closed", value: "CLOSED" },
    { label: "Archived", value: "ARCHIVED" },
  ];

const WORK_MODE_FILTER_OPTIONS: { label: string; value: WorkMode | "" }[] = [
  { label: "Semua Mode Kerja", value: "" },
  { label: "On-site", value: "ONSITE" },
  { label: "Hybrid", value: "HYBRID" },
  { label: "Remote", value: "REMOTE" },
];

export function JobPostingsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<JobPostingStatus | "">("");
  const [workMode, setWorkMode] = useState<WorkMode | "">("");
  const [departmentId, setDepartmentId] = useState("");

  const debouncedSearch = useDebounce(search, 350);
  const [deletingItem, setDeletingItem] = useState<AdminJobPostingItem | null>(
    null
  );

  const departmentsQuery = useDepartments({ status: "all", limit: 100 });
  const departments = departmentsQuery.data?.data ?? [];

  const query = useJobPostings({
    page,
    limit: 10,
    search: debouncedSearch,
    status,
    work_mode: workMode,
    department_id: departmentId,
  });

  const statusMutation = useChangeJobPostingStatus();
  const deleteMutation = useDeleteJobPosting();

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  const handleStatusChange = useCallback(
    (id: string, nextStatus: JobPostingStatus) => {
      statusMutation.mutate({ id, payload: { status: nextStatus } });
    },
    [statusMutation]
  );

  const openDeleteModal = useCallback(
    (item: AdminJobPostingItem) => {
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

  const columns = useMemo<ColumnDef<AdminJobPostingItem>[]>(
    () => [
      {
        key: "title",
        header: "Lowongan",
        cell: (row) => (
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-indigo-600">
                {row.code}
              </span>
              <span className="text-xs text-slate-400">
                • {row.headcount} posisi
              </span>
            </div>
            <p className="font-medium text-slate-900">{row.title}</p>
          </div>
        ),
      },
      {
        key: "org",
        header: "Departemen & Lokasi",
        cell: (row) => (
          <div className="text-xs">
            <p className="font-medium text-slate-800">{row.department.name}</p>
            <p className="text-slate-500">
              {row.job_location.name} ({row.job_location.city})
            </p>
          </div>
        ),
      },
      {
        key: "type",
        header: "Tipe & Level",
        cell: (row) => (
          <div className="text-xs">
            <p className="font-medium text-slate-800">
              {row.job_level.name} • {row.employment_type.name}
            </p>
            <p className="text-slate-500">
              {WORK_MODE_LABELS[row.work_mode as WorkMode] ?? row.work_mode}
            </p>
          </div>
        ),
      },
      {
        key: "salary",
        header: "Rentang Gaji",
        cell: (row) => (
          <div className="text-xs">
            <p className="font-medium text-slate-800">
              {formatSalaryRange(
                row.salary_min,
                row.salary_max,
                row.salary_currency
              )}
            </p>
            <span className="mt-0.5 inline-flex items-center gap-1 text-slate-500">
              {row.is_salary_visible ? (
                <>
                  <Eye className="h-3 w-3 text-emerald-600" />
                  Tampil ke pelamar
                </>
              ) : (
                <>
                  <EyeOff className="h-3 w-3 text-slate-400" />
                  Disembunyikan
                </>
              )}
            </span>
          </div>
        ),
      },
      {
        key: "status",
        header: "Status",
        cell: (row) => <JobStatusBadge status={row.status} />,
      },
      {
        key: "actions",
        header: "Aksi & Publikasi",
        headerClassName: "text-right",
        cellClassName: "text-right whitespace-nowrap",
        cell: (row) => {
          const isUpdatingThis =
            statusMutation.isPending && statusMutation.variables?.id === row.id;

          return (
            <div className="inline-flex items-center justify-end gap-1.5">
              {/* Kontrol State Machine Status */}
              <PermissionGuard permission="job_postings:publish">
                {row.status === "DRAFT" && (
                  <button
                    type="button"
                    disabled={isUpdatingThis}
                    onClick={() => handleStatusChange(row.id, "PUBLISHED")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100 disabled:opacity-50"
                  >
                    <Send className="h-3 w-3" />
                    Publish
                  </button>
                )}

                {row.status === "PUBLISHED" && (
                  <button
                    type="button"
                    disabled={isUpdatingThis}
                    onClick={() => handleStatusChange(row.id, "CLOSED")}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-600/20 hover:bg-amber-100 disabled:opacity-50"
                  >
                    <XCircle className="h-3 w-3" />
                    Tutup
                  </button>
                )}

                {row.status === "CLOSED" && (
                  <>
                    <button
                      type="button"
                      disabled={isUpdatingThis}
                      onClick={() => handleStatusChange(row.id, "PUBLISHED")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Buka Lagi
                    </button>
                    <button
                      type="button"
                      disabled={isUpdatingThis}
                      onClick={() => handleStatusChange(row.id, "ARCHIVED")}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                    >
                      <Archive className="h-3 w-3" />
                      Arsipkan
                    </button>
                  </>
                )}

                {row.status === "ARCHIVED" && (
                  <button
                    type="button"
                    disabled={isUpdatingThis}
                    onClick={() => handleStatusChange(row.id, "DRAFT")}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Ke Draft
                  </button>
                )}
              </PermissionGuard>

              {/* Edit & Hapus */}
              <PermissionGuard permission="job_postings:write">
                <Link
                  href={`/recruitment/job-postings/${row.id}`}
                  title="Edit lowongan"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => openDeleteModal(row)}
                  title="Hapus lowongan"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </PermissionGuard>
            </div>
          );
        },
      },
    ],
    [
      handleStatusChange,
      openDeleteModal,
      statusMutation.isPending,
      statusMutation.variables,
    ]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Job Postings</h1>
          <p className="text-sm text-slate-500">
            Kelola lowongan pekerjaan, kualifikasi skill, dan siklus publikasi
            ke portal karier.
          </p>
        </div>

        <PermissionGuard permission="job_postings:write">
          <Link
            href="/recruitment/job-postings/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Buat Lowongan
          </Link>
        </PermissionGuard>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari kode atau judul posisi..."
            className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter departemen"
          value={departmentId}
          onChange={(e) => {
            setDepartmentId(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        >
          <option value="">Semua Departemen</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter mode kerja"
          value={workMode}
          onChange={(e) => {
            setWorkMode(e.target.value as WorkMode | "");
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        >
          {WORK_MODE_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter status lowongan"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as JobPostingStatus | "");
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        >
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {(query.isError || statusMutation.isError) && (
        <ErrorBanner
          message={extractApiError(
            query.error ?? statusMutation.error,
            "Gagal memuat daftar lowongan"
          )}
        />
      )}

      <div>
        <DataTable
          columns={columns}
          data={items}
          rowKey={(row) => row.id}
          isLoading={query.isLoading}
          emptyMessage="Belum ada lowongan pekerjaan yang sesuai filter."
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

      {/* Modal Konfirmasi Hapus */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Job Level"
        entityLabel="job level"
        itemName={
          deletingItem
            ? `${deletingItem.title} (${deletingItem.code})`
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
