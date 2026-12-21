"use client";

import { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { LinkButton } from "@/components/ui/button";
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
import { useJobPostings } from "@/features/recruitment/job-postings/hooks/use-job-posting";
import { extractApiError } from "@/lib/api/axios";
import { useDebounce } from "@/lib/hooks/use-debounce";
import type {
  AdminApplicationItem,
  ApplicationStatus,
} from "../api/application.api";
import { useAdminApplications } from "../hooks/use-application";
import {
  ApplicationStatusBadge,
  formatDateTimeID,
} from "./application-status-badge";

const ALL_KEY = "__all__";

const STATUS_FILTER_OPTIONS: {
  label: string;
  value: ApplicationStatus | "";
}[] = [
  { label: "Semua Status", value: "" },
  { label: "Applied", value: "APPLIED" },
  { label: "Psikotest", value: "PSIKOTEST" },
  { label: "DISC", value: "DISC" },
  { label: "Kraepelin", value: "KRAEPELIN" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Withdraw", value: "WITHDRAW" },
];

export function ApplicationsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [jobPostingId, setJobPostingId] = useState("");

  const debouncedSearch = useDebounce(search, 350);

  const jobsQuery = useJobPostings({ page: 1, limit: 100 });
  const jobOptions = jobsQuery.data?.data ?? [];

  const query = useAdminApplications({
    page,
    limit: 10,
    search: debouncedSearch,
    status,
    job_posting_id: jobPostingId,
  });

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  const columns = useMemo<ColumnDef<AdminApplicationItem>[]>(
    () => [
      {
        key: "code",
        header: "Lamaran",
        cell: (row) => (
          <div>
            <p className="font-mono text-xs font-semibold text-primary">
              {row.code}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatDateTimeID(row.submitted_at)}
            </p>
          </div>
        ),
      },
      {
        key: "applicant",
        header: "Pelamar",
        cell: (row) => (
          <div>
            <p className="font-medium text-foreground">
              {row.applicant.full_name}
            </p>
            <p className="text-xs text-muted-foreground">
              {row.applicant.email} • {row.applicant.phone}
            </p>
          </div>
        ),
      },
      {
        key: "job",
        header: "Posisi Dilamar",
        cell: (row) => (
          <div className="text-xs">
            <p className="font-medium text-foreground">{row.job.title}</p>
            <p className="text-muted-foreground">
              {row.job.code} • {row.job.work_mode}
            </p>
          </div>
        ),
      },
      {
        key: "status",
        header: "Status Seleksi",
        cell: (row) => (
          <ApplicationStatusBadge
            status={row.status}
            statusLast={row.status_last}
          />
        ),
      },
      {
        key: "actions",
        header: "Aksi",
        headerClassName: "text-right",
        cellClassName: "text-right whitespace-nowrap",
        cell: (row) => (
          <LinkButton
            href={`/recruitment/applications/${row.id}`}
            variant="outline"
            size="sm"
            className="border-border bg-background text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon
              icon={ViewIcon}
              strokeWidth={1.8}
              className="size-3.5"
            />
            Detail
          </LinkButton>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        sectionLabel="Recruitment"
        currentLabel="Applications"
        title="Daftar Lamaran Pelamar"
        description="Tinjau berkas pelamar, snapshot profil, dan kelola perpindahan tahap seleksi HR."
      />

      {query.isError && (
        <ErrorBanner
          message={extractApiError(
            query.error,
            "Gagal memuat daftar lamaran pelamar"
          )}
        />
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-3">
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
              placeholder="Cari kode lamaran, nama, atau email..."
              className="pl-9"
            />
          </div>

          <Select
            aria-label="Filter lowongan"
            selectedKey={jobPostingId || ALL_KEY}
            onSelectionChange={(key) => {
              if (key) {
                setJobPostingId(key === ALL_KEY ? "" : String(key));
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
                Semua Lowongan
              </SelectItem>
              {jobOptions.map((job) => (
                <SelectItem key={job.id} id={job.id}>
                  {job.code} — {job.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            aria-label="Filter status lamaran"
            selectedKey={status || ALL_KEY}
            onSelectionChange={(key) => {
              if (key) {
                setStatus(
                  key === ALL_KEY ? "" : (String(key) as ApplicationStatus)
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
          emptyMessage="Belum ada lamaran yang sesuai filter."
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
    </div>
  );
}
