"use client";

import { AlertCircle } from "lucide-react";
import { extractApiError } from "@/lib/api/axios";
import { useJobPostingDetail } from "../hooks/use-job-posting";
import { JobPostingForm } from "./job-posting-form";
import { JobStatusBadge } from "./job-status-badge";

export function EditJobPostingView({ id }: { id: string }) {
  const detailQuery = useJobPostingDetail(id);

  if (detailQuery.isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Memuat detail lowongan pekerjaan...
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          {extractApiError(
            detailQuery.error,
            "Data lowongan tidak ditemukan"
          )}
        </span>
      </div>
    );
  }

  const job = detailQuery.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900">
              Edit Lowongan: {job.title}
            </h1>
            <JobStatusBadge status={job.status} />
          </div>
          <p className="mt-0.5 font-mono text-xs text-slate-500">
            Slug publik: /jobs/{job.slug}
          </p>
        </div>
      </div>

      <JobPostingForm initialData={job} />
    </div>
  );
}