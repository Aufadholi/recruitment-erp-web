"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Briefcase01Icon,
  CallIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  File01Icon,
  Location01Icon,
  Mail01Icon,
  UserGroupIcon,
  UserIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { Button, LinkButton } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";
import { PermissionGuard } from "@/features/auth/components/permission-guard";
import { extractApiError } from "@/lib/api/axios";
import {
  getAdminFileProxyUrl,
  type AdminTargetedStatus,
  type ApplicationStatus,
} from "../api/application.api";
import {
  useAdminApplicationDetail,
  useUpdateApplicationStatus,
} from "../hooks/use-application";
import {
  ApplicationStatusBadge,
  formatDateID,
  formatDateTimeID,
  formatFileSizeKB,
  getApplicationStatusLabel,
  isTerminalApplicationStatus,
  NEXT_STAGE_MAP,
  PIPELINE_STAGES,
} from "./application-status-badge";

const ACTOR_LABELS: Record<string, string> = {
  APPLICANT: "Pelamar",
  ADMIN: "Tim HR",
  SYSTEM: "Sistem",
};

const RELATION_LABELS: Record<string, string> = {
  FATHER: "Ayah",
  MOTHER: "Ibu",
  EMERGENCY: "Kontak Darurat",
};

export function ApplicationDetailView() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";

  const query = useAdminApplicationDetail(id);
  const updateMutation = useUpdateApplicationStatus(id);

  const [note, setNote] = useState("");
  const [confirmReject, setConfirmReject] = useState(false);

  const detail = query.data;

  const handleTransition = (targetStatus: AdminTargetedStatus) => {
    updateMutation.mutate(
      {
        status: targetStatus,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          setNote("");
          setConfirmReject(false);
        },
      }
    );
  };

  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-xl bg-card" />
        <div className="h-44 animate-pulse rounded-xl bg-card" />
        <div className="h-72 animate-pulse rounded-xl bg-card" />
      </div>
    );
  }

  if (query.isError || !detail) {
    return (
      <div className="space-y-4">
        <LinkButton
          href="/recruitment/applications"
          variant="outline"
          size="sm"
        >
          <HugeiconsIcon
            icon={ArrowLeft01Icon}
            strokeWidth={1.8}
            className="size-4"
          />
          Kembali ke Daftar Lamaran
        </LinkButton>
        <ErrorBanner
          message={extractApiError(
            query.error,
            "Detail lamaran tidak ditemukan"
          )}
        />
      </div>
    );
  }

  const isTerminal = isTerminalApplicationStatus(detail.status);
  const nextStage = NEXT_STAGE_MAP[detail.status as ApplicationStatus];
  const isStopped =
    detail.status === "REJECTED" || detail.status === "WITHDRAW";
  const effectiveStage = isStopped
    ? (detail.status_last ?? "APPLIED")
    : detail.status;
  const activeStageIndex = Math.max(
    0,
    PIPELINE_STAGES.findIndex((s) => s.key === effectiveStage)
  );

  const snapshot = detail.profile_snapshot;
  const familyMembers = snapshot.family_members ?? [];
  const experiences = snapshot.experiences ?? [];
  const educations = snapshot.educations ?? [];
  const logs = detail.status_logs ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        sectionLabel="Recruitment / Applications"
        currentLabel={detail.code}
        title={`${detail.applicant.full_name} — ${detail.job.title}`}
        description={`Kode Lamaran ${detail.code} • Dikirim ${formatDateTimeID(detail.submitted_at)}`}
        action={
          <LinkButton
            href="/recruitment/applications"
            variant="outline"
            size="sm"
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              strokeWidth={1.8}
              className="size-4"
            />
            Kembali
          </LinkButton>
        }
      />

      {/* Pipeline Progress & Aksi HR */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-xl border border-border bg-card p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Tahapan Seleksi
              </h2>
              <p className="text-xs text-muted-foreground">
                {detail.job.code} • {detail.job.title} ({detail.job.work_mode})
              </p>
            </div>
            <ApplicationStatusBadge
              status={detail.status}
              statusLast={detail.status_last}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isCompleted =
                detail.status === "ACCEPTED" ? true : idx < activeStageIndex;
              const isCurrent =
                detail.status !== "ACCEPTED" && idx === activeStageIndex;
              const isFailedHere = isCurrent && detail.status === "REJECTED";
              const isWithdrawnHere = isCurrent && detail.status === "WITHDRAW";

              let boxClass =
                "border-border bg-background/60 text-muted-foreground";
              if (isCompleted) {
                boxClass =
                  "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
              } else if (isFailedHere) {
                boxClass = "border-red-500/35 bg-red-500/15 text-red-300";
              } else if (isWithdrawnHere) {
                boxClass = "border-amber-500/35 bg-amber-500/15 text-amber-300";
              } else if (isCurrent) {
                boxClass = "border-[#948979]/50 bg-[#948979]/20 text-[#DFD0B8]";
              }

              return (
                <div
                  key={stage.key}
                  className={`rounded-lg border p-3 ${boxClass}`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono">0{idx + 1}</span>
                    {isCompleted ? (
                      <HugeiconsIcon
                        icon={CheckmarkCircle02Icon}
                        strokeWidth={1.8}
                        className="size-3.5"
                      />
                    ) : isFailedHere || isWithdrawnHere ? (
                      <HugeiconsIcon
                        icon={Cancel01Icon}
                        strokeWidth={1.8}
                        className="size-3.5"
                      />
                    ) : isCurrent ? (
                      <HugeiconsIcon
                        icon={Clock01Icon}
                        strokeWidth={1.8}
                        className="size-3.5"
                      />
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs font-semibold">{stage.label}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Panel Aksi Status HR */}
        <section className="space-y-4 rounded-xl border border-border bg-card p-5 lg:col-span-4">
          <h2 className="border-b border-border pb-3 text-sm font-semibold text-foreground">
            Keputusan HR
          </h2>

          {isTerminal ? (
            <div className="rounded-lg border border-border bg-background/60 p-3.5 text-xs text-muted-foreground">
              Lamaran ini sudah berstatus final (
              <span className="font-semibold text-foreground">
                {getApplicationStatusLabel(detail.status)}
              </span>
              ) sehingga status tidak dapat diubah lagi.
            </div>
          ) : (
            <PermissionGuard
              permission="applications:write"
              fallback={
                <p className="text-xs text-muted-foreground">
                  Akun Anda hanya memiliki akses lihat untuk modul lamaran.
                </p>
              }
            >
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="hr-status-note"
                    className="mb-1.5 block text-xs font-medium text-muted-foreground"
                  >
                    Catatan Evaluasi (Opsional)
                  </label>
                  <Textarea
                    id="hr-status-note"
                    rows={3}
                    maxLength={1000}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: Skor psikotest memenuhi standar, lanjut tes DISC..."
                  />
                </div>

                {nextStage && (
                  <Button
                    type="button"
                    isDisabled={updateMutation.isPending}
                    onPress={() => handleTransition(nextStage.status)}
                    className="w-full justify-center"
                  >
                    <span>{nextStage.label}</span>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      strokeWidth={2}
                      className="size-4"
                    />
                  </Button>
                )}

                {!confirmReject ? (
                  <Button
                    type="button"
                    variant="outline"
                    isDisabled={updateMutation.isPending}
                    onPress={() => setConfirmReject(true)}
                    className="w-full justify-center border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:text-red-200"
                  >
                    <HugeiconsIcon
                      icon={Cancel01Icon}
                      strokeWidth={1.8}
                      className="size-4"
                    />
                    Tolak Pelamar (Reject)
                  </Button>
                ) : (
                  <div className="space-y-2 rounded-lg border border-red-500/35 bg-red-500/10 p-3">
                    <p className="text-xs text-red-200">
                      Konfirmasi tolak pelamar pada tahap{" "}
                      <strong>
                        {getApplicationStatusLabel(detail.status)}
                      </strong>
                      ? Tindakan ini bersifat final.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        isDisabled={updateMutation.isPending}
                        onPress={() => setConfirmReject(false)}
                      >
                        Batal
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        isDisabled={updateMutation.isPending}
                        onPress={() => handleTransition("REJECTED")}
                        className="bg-red-600 text-white hover:bg-red-700"
                      >
                        Ya, Reject
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </PermissionGuard>
          )}
        </section>
      </div>

      {/* Snapshot Profil + Timeline Audit Log */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Kiri: Snapshot Profil & Dokumen */}
        <div className="space-y-6 lg:col-span-8">
          {/* Identitas & Dokumen */}
          <section className="space-y-4 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="flex items-center gap-3.5">
                {detail.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getAdminFileProxyUrl(detail.photo.download_path)}
                    alt={snapshot.full_name}
                    className="h-14 w-14 rounded-xl border border-border object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-secondary text-muted-foreground">
                    <HugeiconsIcon
                      icon={UserIcon}
                      strokeWidth={1.8}
                      className="size-6"
                    />
                  </div>
                )}
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    {snapshot.full_name}
                  </h2>
                  <p className="font-mono text-xs text-muted-foreground">
                    {snapshot.code}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <HugeiconsIcon
                        icon={Mail01Icon}
                        strokeWidth={1.8}
                        className="size-3.5"
                      />
                      {snapshot.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HugeiconsIcon
                        icon={CallIcon}
                        strokeWidth={1.8}
                        className="size-3.5"
                      />
                      {snapshot.phone}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Berkas Lamaran
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {detail.cv && (
                  <a
                    href={getAdminFileProxyUrl(detail.cv.download_path)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 p-3 transition hover:border-primary/50"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <HugeiconsIcon
                        icon={File01Icon}
                        strokeWidth={1.8}
                        className="size-4 shrink-0 text-primary"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                          CV: {detail.cv.original_name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatFileSizeKB(detail.cv.size_bytes)}
                        </p>
                      </div>
                    </div>
                    <HugeiconsIcon
                      icon={ViewIcon}
                      strokeWidth={1.8}
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                  </a>
                )}

                {detail.photo && (
                  <a
                    href={getAdminFileProxyUrl(detail.photo.download_path)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 p-3 transition hover:border-primary/50"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <HugeiconsIcon
                        icon={UserIcon}
                        strokeWidth={1.8}
                        className="size-4 shrink-0 text-primary"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                          Foto: {detail.photo.original_name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatFileSizeKB(detail.photo.size_bytes)}
                        </p>
                      </div>
                    </div>
                    <HugeiconsIcon
                      icon={ViewIcon}
                      strokeWidth={1.8}
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Pengalaman Kerja */}
          <section className="space-y-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <HugeiconsIcon
                icon={Briefcase01Icon}
                strokeWidth={1.8}
                className="size-4 text-primary"
              />
              <h2 className="text-sm font-semibold text-foreground">
                Pengalaman Kerja ({experiences.length})
              </h2>
            </div>

            {experiences.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Pelamar belum mencantumkan riwayat pengalaman kerja.
              </p>
            ) : (
              <div className="space-y-3">
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-lg border border-border bg-background/50 p-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {exp.job_title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {exp.company_name} • {exp.employment_type.name}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDateID(exp.start_date)} –{" "}
                        {exp.is_current
                          ? "Sekarang"
                          : formatDateID(exp.end_date)}
                      </span>
                    </div>
                    <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <HugeiconsIcon
                        icon={Location01Icon}
                        strokeWidth={1.8}
                        className="size-3.5"
                      />
                      {[exp.city_name, exp.province_name, exp.country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {exp.description && (
                      <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-foreground/90">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Riwayat Pendidikan */}
          <section className="space-y-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <HugeiconsIcon
                icon={File01Icon}
                strokeWidth={1.8}
                className="size-4 text-primary"
              />
              <h2 className="text-sm font-semibold text-foreground">
                Riwayat Pendidikan ({educations.length})
              </h2>
            </div>

            <div className="space-y-3">
              {educations.map((edu) => (
                <div
                  key={edu.id}
                  className="rounded-lg border border-border bg-background/50 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {edu.institution_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {edu.education_level}
                        {edu.major ? ` • ${edu.major}` : ""}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDateID(edu.start_date)} –{" "}
                      {edu.is_current ? "Sekarang" : formatDateID(edu.end_date)}
                    </span>
                  </div>
                  {edu.description && (
                    <p className="mt-2 whitespace-pre-line text-xs text-foreground/90">
                      {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Data Keluarga */}
          <section className="space-y-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <HugeiconsIcon
                icon={UserGroupIcon}
                strokeWidth={1.8}
                className="size-4 text-primary"
              />
              <h2 className="text-sm font-semibold text-foreground">
                Data Keluarga & Kontak Darurat
              </h2>
            </div>

            {familyMembers.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Tidak ada data keluarga tercatat.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                {familyMembers.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg border border-border bg-background/50 p-3 text-xs"
                  >
                    <p className="font-semibold text-primary">
                      {RELATION_LABELS[m.relation_type] ?? m.relation_type}
                      {m.relation_label ? ` (${m.relation_label})` : ""}
                    </p>
                    <p className="mt-1 font-medium text-foreground">
                      {m.full_name || "—"}
                    </p>
                    {m.phone && (
                      <p className="mt-0.5 text-muted-foreground">{m.phone}</p>
                    )}
                    {m.occupation && (
                      <p className="mt-0.5 text-muted-foreground">
                        Pekerjaan: {m.occupation}
                      </p>
                    )}
                    {m.education_level && (
                      <p className="mt-0.5 text-muted-foreground">
                        Pendidikan: {m.education_level}
                      </p>
                    )}
                    {m.age != null && (
                      <p className="mt-0.5 text-muted-foreground">
                        Usia: {m.age} tahun
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Kanan: Riwayat Log Perubahan Status */}
        <section className="h-fit space-y-4 rounded-xl border border-border bg-card p-5 lg:col-span-4">
          <h2 className="border-b border-border pb-3 text-sm font-semibold text-foreground">
            Audit Log Status
          </h2>
          <ol className="space-y-4 border-l border-border pl-4">
            {logs.map((log) => (
              <li key={log.id} className="relative space-y-1">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-card" />
                <div className="flex flex-wrap items-center gap-2">
                  <ApplicationStatusBadge status={log.to_status} />
                  <span className="text-[11px] text-muted-foreground">
                    oleh {ACTOR_LABELS[log.actor_type] ?? log.actor_type}
                  </span>
                </div>
                {log.from_status && (
                  <p className="text-[11px] text-muted-foreground">
                    Dari {getApplicationStatusLabel(log.from_status)}
                  </p>
                )}
                {log.note && (
                  <p className="rounded-md border border-border bg-background/60 px-2.5 py-1.5 text-xs text-foreground">
                    {log.note}
                  </p>
                )}
                <p className="text-[11px] text-muted-foreground">
                  {formatDateTimeID(log.created_at)}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
