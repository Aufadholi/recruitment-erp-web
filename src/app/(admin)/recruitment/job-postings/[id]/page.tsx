import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { EditJobPostingView } from "@/features/recruitment/job-postings/components/edit-job-posting-view";

async function EditJobPostingContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditJobPostingView id={id} />;
}

export default function EditJobPostingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 rounded-xl border border-border bg-card p-6">
          <Skeleton className="h-6 w-1/3 bg-secondary" />
          <Skeleton className="h-4 w-1/4 bg-secondary" />
          <Skeleton className="h-48 w-full bg-secondary" />
        </div>
      }
    >
      <EditJobPostingContent params={params} />
    </Suspense>
  );
}
