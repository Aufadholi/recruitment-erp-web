import { Suspense } from "react";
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
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat detail lowongan pekerjaan...
        </div>
      }
    >
      <EditJobPostingContent params={params} />
    </Suspense>
  );
}
