import { JobPostingForm } from "@/features/recruitment/job-postings/components/job-posting-form";

export default function NewJobPostingPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Buat Lowongan Baru
        </h1>
        <p className="text-sm text-slate-500">
          Lowongan baru akan disimpan sebagai Draft sebelum dipublikasikan ke
          portal karier.
        </p>
      </div>

      <JobPostingForm />
    </div>
  );
}
