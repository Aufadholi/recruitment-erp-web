import { Suspense } from "react";
import { ApplicationDetailView } from "@/features/recruitment/applications/components/application-detail-view";

export default function ApplicationDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl bg-card" />
          <div className="h-44 animate-pulse rounded-xl bg-card" />
        </div>
      }
    >
      <ApplicationDetailView />
    </Suspense>
  );
}
