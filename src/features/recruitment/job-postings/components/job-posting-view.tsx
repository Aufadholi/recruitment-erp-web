"use client";

import { useCallback, useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Archive02Icon,
  CancelCircleIcon,
  Delete02Icon,
  PencilEdit02Icon,
  PlusSignIcon,
  RefreshIcon,
  Search01Icon,
  SentIcon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { Button, LinkButton } from "@/components/ui/button";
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
import { PermissionGuard } from "@/features/auth/components/permission-guard";
import { useDepartments } from "@/features/master-data/departments/hooks/use-departmen";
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

const ALL_KEY = "__all__";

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
  const { mutate: mutateStatus } = statusMutation;
  const { reset: resetDelete } = deleteMutation;

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  const handleStatusChange = useCallback(
    (id: string, nextStatus: JobPostingStatus) => {
      mutateStatus({ id, payload: { status: nextStatus } });
    },
    [mutateStatus]
  );

  const openDeleteModal = useCallback(
    (item: AdminJobPostingItem) => {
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

  const columns = useMemo<ColumnDef<AdminJobPostingItem>[]>(
    () => [
      {
        key: "title",
        header: "Lowongan",
        cell: (row) => (
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-primary">
                {row.code}
              </span>
              <span className="text-xs text-muted-foreground">
                • {row.headcount} posisi
              </span>
            </div>
            <p className="font-medium text-foreground">{row.title}</p>
          </div>
        ),
      },
      {
        key: "org",
        header: "Departemen & Lokasi",
        cell: (row) => (
          <div className="text-xs">
            <p className="font-medium text-foreground">{row.department.name}</p>
            <p className="text-muted-foreground">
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
            <p className="font-medium text-foreground">
              {row.job_level.name} • {row.employment_type.name}
            </p>
            <p className="text-muted-foreground">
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
            <p className="font-medium text-foreground">
              {formatSalaryRange(
                row.salary_min,
                row.salary_max,
                row.salary_currency
              )}
            </p>
            <span className="mt-0.5 inline-flex items-center gap-1 text-muted-foreground">
              {row.is_salary_visible ? (
                <>
                  <HugeiconsIcon
                    icon={ViewIcon}
                    strokeWidth={1.8}
                    className="size-3.5 text-emerald-400"
                  />
                  Tampil ke pelamar
                </>
              ) : (
                <>
                  <HugeiconsIcon
                    icon={ViewOffSlashIcon}
                    strokeWidth={1.8}
                    className="size-3.5 text-muted-foreground"
                  />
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
              <PermissionGuard permission="job_postings:publish">
                {row.status === "DRAFT" && (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    isDisabled={isUpdatingThis}
                    onPress={() => handleStatusChange(row.id, "PUBLISHED")}
                    className="border-emerald-500/25 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 hover:text-emerald-300"
                  >
                    <HugeiconsIcon
                      icon={SentIcon}
                      strokeWidth={1.8}
                      className="size-3"
                    />
                    Publish
                  </Button>
                )}

                {row.status === "PUBLISHED" && (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    isDisabled={isUpdatingThis}
                    onPress={() => handleStatusChange(row.id, "CLOSED")}
                    className="border-amber-500/25 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 hover:text-amber-200"
                  >
                    <HugeiconsIcon
                      icon={CancelCircleIcon}
                      strokeWidth={1.8}
                      className="size-3"
                    />
                    Tutup
                  </Button>
                )}

                {row.status === "CLOSED" && (
                  <>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      isDisabled={isUpdatingThis}
                      onPress={() => handleStatusChange(row.id, "PUBLISHED")}
                      className="border-emerald-500/25 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 hover:text-emerald-300"
                    >
                      <HugeiconsIcon
                        icon={RefreshIcon}
                        strokeWidth={1.8}
                        className="size-3"
                      />
                      Buka Lagi
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      isDisabled={isUpdatingThis}
                      onPress={() => handleStatusChange(row.id, "ARCHIVED")}
                      className="border-border bg-secondary text-muted-foreground hover:text-foreground"
                    >
                      <HugeiconsIcon
                        icon={Archive02Icon}
                        strokeWidth={1.8}
                        className="size-3"
                      />
                      Arsipkan
                    </Button>
                  </>
                )}

                {row.status === "ARCHIVED" && (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    isDisabled={isUpdatingThis}
                    onPress={() => handleStatusChange(row.id, "DRAFT")}
                    className="border-border bg-secondary text-muted-foreground hover:text-foreground"
                  >
                    <HugeiconsIcon
                      icon={RefreshIcon}
                      strokeWidth={1.8}
                      className="size-3"
                    />
                    Ke Draft
                  </Button>
                )}
              </PermissionGuard>

              <PermissionGuard permission="job_postings:write">
                <LinkButton
                  href={`/recruitment/job-postings/${row.id}`}
                  variant="outline"
                  size="icon-sm"
                  aria-label="Edit lowongan"
                  className="border-border bg-background text-muted-foreground hover:text-foreground"
                >
                  <HugeiconsIcon
                    icon={PencilEdit02Icon}
                    strokeWidth={1.8}
                    className="size-3.5"
                  />
                </LinkButton>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Hapus lowongan"
                  onPress={() => openDeleteModal(row)}
                  className="border-border bg-background text-muted-foreground hover:border-red-500/40 hover:text-red-400"
                >
                  <HugeiconsIcon
                    icon={Delete02Icon}
                    strokeWidth={1.8}
                    className="size-3.5"
                  />
                </Button>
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
    <div className="space-y-6">
      <PageHeader
        sectionLabel="Recruitment"
        currentLabel="Job Postings"
        title="Job Postings"
        description="Kelola lowongan pekerjaan, kualifikasi skill, dan siklus publikasi ke portal karier."
        action={
          <PermissionGuard permission="job_postings:write">
            <LinkButton href="/recruitment/job-postings/new">
              <HugeiconsIcon
                icon={PlusSignIcon}
                strokeWidth={2}
                className="size-4"
              />
              Buat Lowongan
            </LinkButton>
          </PermissionGuard>
        }
      />

      {(query.isError || statusMutation.isError) && (
        <ErrorBanner
          message={extractApiError(
            query.error ?? statusMutation.error,
            "Gagal memuat daftar lowongan"
          )}
        />
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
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
              placeholder="Cari kode atau judul posisi..."
              className="pl-9"
            />
          </div>

          <Select
            aria-label="Filter departemen"
            selectedKey={departmentId || ALL_KEY}
            onSelectionChange={(key) => {
              if (key) {
                setDepartmentId(key === ALL_KEY ? "" : String(key));
                setPage(1);
              }
            }}
            className="w-full"
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem key={ALL_KEY} id={ALL_KEY}>
                Semua Departemen
              </SelectItem>
              {departments.map((d) => (
                <SelectItem key={d.id} id={d.id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            aria-label="Filter mode kerja"
            selectedKey={workMode || ALL_KEY}
            onSelectionChange={(key) => {
              if (key) {
                setWorkMode(key === ALL_KEY ? "" : (String(key) as WorkMode));
                setPage(1);
              }
            }}
            className="w-full"
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WORK_MODE_FILTER_OPTIONS.map((opt) => (
                <SelectItem
                  key={opt.value || ALL_KEY}
                  id={opt.value || ALL_KEY}
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            aria-label="Filter status lowongan"
            selectedKey={status || ALL_KEY}
            onSelectionChange={(key) => {
              if (key) {
                setStatus(
                  key === ALL_KEY ? "" : (String(key) as JobPostingStatus)
                );
                setPage(1);
              }
            }}
            className="w-full"
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <SelectItem
                  key={opt.value || ALL_KEY}
                  id={opt.value || ALL_KEY}
                >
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
          emptyMessage="Belum ada lowongan pekerjaan yang sesuai filter."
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

      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Lowongan"
        entityLabel="lowongan"
        itemName={
          deletingItem
            ? `${deletingItem.title} (${deletingItem.code})`
            : undefined
        }
        isPending={deleteMutation.isPending}
        errorMessage={
          deleteMutation.isError
            ? extractApiError(deleteMutation.error, "Gagal menghapus lowongan")
            : null
        }
      />
    </div>
  );
}
