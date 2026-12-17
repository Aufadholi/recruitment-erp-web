"use client";

import { ErrorBanner } from "@/components/ui/error-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { extractApiError } from "@/lib/api/axios";
import { useJobPostingDetail } from "../hooks/use-job-posting";
import { JobPostingForm } from "./job-posting-form";
import { JobStatusBadge } from "./job-status-badge";

export function EditJobPostingView({ id }: { id: string }) {
  const detailQuery = useJobPostingDetail(id);

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4 rounded-xl border border-border bg-card p-6">
        <Skeleton className="h-6 w-1/3 bg-secondary" />
        <Skeleton className="h-4 w-1/4 bg-secondary" />
        <Skeleton className="h-48 w-full bg-secondary" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <ErrorBanner
        message={extractApiError(
          detailQuery.error,
          "Data lowongan tidak ditemukan"
        )}
      />
    );
  }

  const job = detailQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        sectionLabel="Recruitment"
        currentLabel="Edit Lowongan"
        title={`Edit Lowongan: ${job.title}`}
        description={`Slug publik: /jobs/${job.slug}`}
        action={<JobStatusBadge status={job.status} />}
      />

      <JobPostingForm initialData={job} />
    </div>
  );
}
