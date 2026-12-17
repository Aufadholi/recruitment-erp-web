import { PageHeader } from "@/components/ui/page-header";
import { JobPostingForm } from "@/features/recruitment/job-postings/components/job-posting-form";

export default function NewJobPostingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        sectionLabel="Recruitment"
        currentLabel="Buat Lowongan"
        title="Buat Lowongan Baru"
        description="Lowongan baru akan disimpan sebagai Draft sebelum dipublikasikan ke portal karier."
      />

      <JobPostingForm />
    </div>
  );
}
