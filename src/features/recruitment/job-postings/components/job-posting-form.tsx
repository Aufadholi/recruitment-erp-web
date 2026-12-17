"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft02Icon,
  Delete02Icon,
  Loading03Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button, LinkButton } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDepartments } from "@/features/master-data/departments/hooks/use-departmen";
import { useEmploymentTypes } from "@/features/master-data/employment-types/hooks/use-employment-types";
import { useJobLevelType } from "@/features/master-data/job-levels/hooks/use-job-level";
import { useJobLocation } from "@/features/master-data/job-locations/hooks/use-job-location";
import { useSkills } from "@/features/master-data/skills/hooks/use-skill";
import { extractApiError } from "@/lib/api/axios";
import { cn } from "@/lib/utils";
import {
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from "@/lib/utils/format";
import type {
  AdminJobPostingDetail,
  JobSkillInput,
  WorkMode,
} from "../api/job-posting.api";
import {
  useCreateJobPosting,
  useUpdateJobPosting,
} from "../hooks/use-job-posting";

interface JobPostingFormProps {
  initialData?: AdminJobPostingDetail;
}

const WORK_MODE_OPTIONS: { value: WorkMode; label: string }[] = [
  { value: "ONSITE", label: "On-site (WFO)" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "REMOTE", label: "Remote (WFH)" },
];

export function JobPostingForm({ initialData }: JobPostingFormProps) {
  return (
    <JobPostingFormContent
      key={initialData?.id ?? "create"}
      initialData={initialData}
    />
  );
}

function JobPostingFormContent({ initialData }: JobPostingFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData);

  const createMutation = useCreateJobPosting();
  const updateMutation = useUpdateJobPosting();

  const departmentsQuery = useDepartments({ status: "active", limit: 100 });
  const locationsQuery = useJobLocation({ status: "active", limit: 100 });
  const levelsQuery = useJobLevelType({ status: "active", limit: 100 });
  const empTypesQuery = useEmploymentTypes({ status: "active", limit: 100 });
  const skillsQuery = useSkills({ status: "active", limit: 100 });

  const departments = departmentsQuery.data?.data ?? [];
  const locations = locationsQuery.data?.data ?? [];
  const levels = levelsQuery.data?.data ?? [];
  const empTypes = empTypesQuery.data?.data ?? [];
  const allSkills = useMemo(
    () => skillsQuery.data?.data ?? [],
    [skillsQuery.data]
  );

  const [code, setCode] = useState(initialData?.code ?? "");
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [departmentId, setDepartmentId] = useState(
    initialData?.department.id ?? ""
  );
  const [jobLocationId, setJobLocationId] = useState(
    initialData?.job_location.id ?? ""
  );
  const [jobLevelId, setJobLevelId] = useState(initialData?.job_level.id ?? "");
  const [employmentTypeId, setEmploymentTypeId] = useState(
    initialData?.employment_type.id ?? ""
  );
  const [workMode, setWorkMode] = useState<WorkMode>(
    (initialData?.work_mode as WorkMode) || "ONSITE"
  );
  const [headcount, setHeadcount] = useState(
    String(initialData?.headcount ?? 1)
  );
  const [expiresAt, setExpiresAt] = useState(
    toDateTimeLocalValue(initialData?.expires_at)
  );

  const [salaryCurrency, setSalaryCurrency] = useState(
    initialData?.salary_currency ?? "IDR"
  );
  const [salaryMin, setSalaryMin] = useState(
    initialData?.salary_min != null ? String(initialData.salary_min) : ""
  );
  const [salaryMax, setSalaryMax] = useState(
    initialData?.salary_max != null ? String(initialData.salary_max) : ""
  );
  const [isSalaryVisible, setIsSalaryVisible] = useState(
    initialData?.is_salary_visible ?? false
  );

  const [summary, setSummary] = useState(initialData?.summary ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [requirements, setRequirements] = useState(
    initialData?.requirements ?? ""
  );
  const [benefits, setBenefits] = useState(initialData?.benefits ?? "");

  const [selectedSkills, setSelectedSkills] = useState<JobSkillInput[]>(() =>
    (initialData?.skills ?? []).map((s) => ({
      skill_id: s.id,
      is_required: s.is_required,
    }))
  );
  const [pendingSkillId, setPendingSkillId] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const skillById = useMemo(() => {
    const map = new Map<string, { name: string; category?: string }>();
    for (const s of allSkills) {
      map.set(s.id, { name: s.name, category: s.category });
    }
    for (const s of initialData?.skills ?? []) {
      if (!map.has(s.id)) {
        map.set(s.id, { name: s.name, category: s.category });
      }
    }
    return map;
  }, [allSkills, initialData]);

  const availableSkills = useMemo(() => {
    const chosen = new Set(selectedSkills.map((s) => s.skill_id));
    return allSkills.filter((s) => !chosen.has(s.id));
  }, [allSkills, selectedSkills]);

  function handleAddSkill() {
    if (!pendingSkillId) return;
    if (selectedSkills.some((s) => s.skill_id === pendingSkillId)) return;

    setSelectedSkills((prev) => [
      ...prev,
      { skill_id: pendingSkillId, is_required: true },
    ]);
    setPendingSkillId("");
  }

  function handleToggleSkillRequired(skillId: string) {
    setSelectedSkills((prev) =>
      prev.map((item) =>
        item.skill_id === skillId
          ? { ...item, is_required: !item.is_required }
          : item
      )
    );
  }

  function handleRemoveSkill(skillId: string) {
    setSelectedSkills((prev) =>
      prev.filter((item) => item.skill_id !== skillId)
    );
  }

  const activeMutation = isEdit ? updateMutation : createMutation;
  const serverError = activeMutation.isError
    ? extractApiError(activeMutation.error, "Gagal menyimpan lowongan kerja")
    : null;
  const displayedError = validationError ?? serverError;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidationError(null);

    if (!departmentId || !jobLocationId || !jobLevelId || !employmentTypeId) {
      setValidationError(
        "Department, Lokasi Penempatan, Job Level, dan Employment Type wajib dipilih."
      );
      return;
    }

    const parsedMin = salaryMin.trim()
      ? Number.parseInt(salaryMin, 10)
      : undefined;
    const parsedMax = salaryMax.trim()
      ? Number.parseInt(salaryMax, 10)
      : undefined;

    if (parsedMin != null && parsedMax != null && parsedMax < parsedMin) {
      setValidationError(
        "Gaji maksimum tidak boleh lebih kecil daripada gaji minimum."
      );
      return;
    }

    const parsedHeadcount = Math.max(1, Number.parseInt(headcount, 10) || 1);
    const parsedExpiresAt = fromDateTimeLocalValue(expiresAt);

    if (isEdit && initialData) {
      updateMutation.mutate(
        {
          id: initialData.id,
          payload: {
            code: code.trim().toUpperCase(),
            title: title.trim(),
            department_id: departmentId,
            job_location_id: jobLocationId,
            job_level_id: jobLevelId,
            employment_type_id: employmentTypeId,
            work_mode: workMode,
            headcount: parsedHeadcount,
            summary: summary.trim(),
            description: description.trim(),
            requirements: requirements.trim(),
            benefits: benefits.trim(),
            salary_currency: salaryCurrency.trim().toUpperCase() || "IDR",
            salary_min: parsedMin,
            salary_max: parsedMax,
            is_salary_visible: isSalaryVisible,
            expires_at: parsedExpiresAt,
            skills: selectedSkills,
          },
        },
        {
          onSuccess: () => router.push("/recruitment/job-postings"),
        }
      );
      return;
    }

    createMutation.mutate(
      {
        code: code.trim().toUpperCase(),
        title: title.trim(),
        department_id: departmentId,
        job_location_id: jobLocationId,
        job_level_id: jobLevelId,
        employment_type_id: employmentTypeId,
        work_mode: workMode,
        headcount: parsedHeadcount,
        summary: summary.trim() || undefined,
        description: description.trim(),
        requirements: requirements.trim(),
        benefits: benefits.trim() || undefined,
        salary_currency: salaryCurrency.trim().toUpperCase() || "IDR",
        salary_min: parsedMin,
        salary_max: parsedMax,
        is_salary_visible: isSalaryVisible,
        expires_at: parsedExpiresAt,
        skills: selectedSkills,
      },
      {
        onSuccess: () => router.push("/recruitment/job-postings"),
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <LinkButton
          href="/recruitment/job-postings"
          variant="ghost"
          size="sm"
          className="px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
        >
          <HugeiconsIcon
            icon={ArrowLeft02Icon}
            strokeWidth={1.8}
            className="size-4"
          />
          Kembali ke Daftar Lowongan
        </LinkButton>
      </div>

      <ErrorBanner message={displayedError} />

      {/* Section 1: Informasi Posisi */}
      <section className="space-y-4 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold text-foreground">
          Informasi Utama Lowongan
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="job-code"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Kode Lowongan
            </label>
            <Input
              id="job-code"
              type="text"
              required
              minLength={2}
              maxLength={32}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Contoh: REQ-2026-001"
              className="uppercase"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="job-title"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Judul Posisi
            </label>
            <Input
              id="job-title"
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Senior Backend Engineer (Go)"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="job-dept"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Department
            </label>
            <Select
              aria-label="Department"
              selectedKey={departmentId || null}
              onSelectionChange={(key) => {
                if (key) setDepartmentId(String(key));
              }}
              className="w-full"
            >
              <SelectTrigger id="job-dept" className="w-full">
                <SelectValue>
                  {departments.find((d) => d.id === departmentId)
                    ? `${departments.find((d) => d.id === departmentId)!.code} — ${departments.find((d) => d.id === departmentId)!.name}`
                    : "-- Pilih Departemen --"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d.id} id={d.id}>
                    {d.code} — {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="job-location"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Lokasi Penempatan
            </label>
            <Select
              aria-label="Lokasi Penempatan"
              selectedKey={jobLocationId || null}
              onSelectionChange={(key) => {
                if (key) setJobLocationId(String(key));
              }}
              className="w-full"
            >
              <SelectTrigger id="job-location" className="w-full">
                <SelectValue>
                  {locations.find((loc) => loc.id === jobLocationId)
                    ? `${locations.find((loc) => loc.id === jobLocationId)!.name} (${locations.find((loc) => loc.id === jobLocationId)!.city})`
                    : "-- Pilih Lokasi Kerja --"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {locations.map((loc) => (
                  <SelectItem key={loc.id} id={loc.id}>
                    {loc.name} ({loc.city})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="job-level"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Job Level
            </label>
            <Select
              aria-label="Job Level"
              selectedKey={jobLevelId || null}
              onSelectionChange={(key) => {
                if (key) setJobLevelId(String(key));
              }}
              className="w-full"
            >
              <SelectTrigger id="job-level" className="w-full">
                <SelectValue>
                  {levels.find((lvl) => lvl.id === jobLevelId)
                    ? `${levels.find((lvl) => lvl.id === jobLevelId)!.name} (${levels.find((lvl) => lvl.id === jobLevelId)!.code})`
                    : "-- Pilih Tingkatan Level --"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {levels.map((lvl) => (
                  <SelectItem key={lvl.id} id={lvl.id}>
                    {lvl.name} ({lvl.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="job-emptype"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Employment Type
            </label>
            <Select
              aria-label="Employment Type"
              selectedKey={employmentTypeId || null}
              onSelectionChange={(key) => {
                if (key) setEmploymentTypeId(String(key));
              }}
              className="w-full"
            >
              <SelectTrigger id="job-emptype" className="w-full">
                <SelectValue>
                  {empTypes.find((et) => et.id === employmentTypeId)?.name ??
                    "-- Pilih Tipe Pekerjaan --"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {empTypes.map((et) => (
                  <SelectItem key={et.id} id={et.id}>
                    {et.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="job-workmode"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Mode Kerja
            </label>
            <Select
              aria-label="Mode Kerja"
              selectedKey={workMode}
              onSelectionChange={(key) => {
                if (key) setWorkMode(String(key) as WorkMode);
              }}
              className="w-full"
            >
              <SelectTrigger id="job-workmode" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORK_MODE_OPTIONS.map((wm) => (
                  <SelectItem key={wm.value} id={wm.value}>
                    {wm.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="job-headcount"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Kebutuhan Kandidat (Headcount)
            </label>
            <Input
              id="job-headcount"
              type="number"
              required
              min={1}
              max={500}
              value={headcount}
              onChange={(e) => setHeadcount(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="job-expires"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Batas Lamaran{" "}
              <span className="text-muted-foreground">(opsional)</span>
            </label>
            <Input
              id="job-expires"
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Kompensasi */}
      <section className="space-y-4 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold text-foreground">
          Kompensasi & Visibilitas Gaji
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="job-currency"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Mata Uang
            </label>
            <Input
              id="job-currency"
              type="text"
              maxLength={3}
              value={salaryCurrency}
              onChange={(e) => setSalaryCurrency(e.target.value)}
              placeholder="IDR"
              className="uppercase"
            />
          </div>

          <div>
            <label
              htmlFor="job-sal-min"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Gaji Minimum{" "}
              <span className="text-muted-foreground">(opsional)</span>
            </label>
            <Input
              id="job-sal-min"
              type="number"
              min={0}
              step={100000}
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="Contoh: 10000000"
            />
          </div>

          <div>
            <label
              htmlFor="job-sal-max"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Gaji Maksimum{" "}
              <span className="text-muted-foreground">(opsional)</span>
            </label>
            <Input
              id="job-sal-max"
              type="number"
              min={0}
              step={100000}
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              placeholder="Contoh: 16000000"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5">
          <input
            type="checkbox"
            checked={isSalaryVisible}
            onChange={(e) => setIsSalaryVisible(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          <span className="text-sm text-foreground">
            Tampilkan rentang gaji secara terbuka di Portal Karier Publik
          </span>
        </label>
      </section>

      {/* Section 3: Kualifikasi Skills */}
      <section className="space-y-4 rounded-xl border border-border bg-card p-6">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Kualifikasi Skills
          </h2>
          <p className="text-xs text-muted-foreground">
            Pilih kompetensi dari master data Skills dan tentukan apakah
            bersifat wajib atau nilai tambah.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            aria-label="Pilih skill untuk ditambahkan"
            selectedKey={pendingSkillId || null}
            onSelectionChange={(key) => {
              if (key) setPendingSkillId(String(key));
            }}
            className="flex-1"
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {availableSkills.find((s) => s.id === pendingSkillId)?.name ??
                  "-- Pilih Skill dari Katalog --"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {availableSkills.map((s) => (
                <SelectItem key={s.id} id={s.id}>
                  {s.name} {s.category ? `(${s.category})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="secondary"
            isDisabled={!pendingSkillId}
            onPress={handleAddSkill}
          >
            <HugeiconsIcon
              icon={PlusSignIcon}
              strokeWidth={2}
              className="size-4"
            />
            Tambahkan Skill
          </Button>
        </div>

        {selectedSkills.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
            Belum ada skill yang dipasang pada lowongan ini.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border bg-background">
            {selectedSkills.map((item) => {
              const info = skillById.get(item.skill_id);
              return (
                <div
                  key={item.skill_id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {info?.name ?? item.skill_id}
                    </span>
                    {info?.category && (
                      <Badge
                        variant="outline"
                        className="border-indigo-400/20 bg-indigo-500/20 text-indigo-300"
                      >
                        {info.category}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onPress={() => handleToggleSkillRequired(item.skill_id)}
                      className={cn(
                        "rounded-full",
                        item.is_required
                          ? "border-[#948979]/40 bg-[#948979]/20 text-primary"
                          : "border-border bg-secondary text-muted-foreground"
                      )}
                    >
                      {item.is_required ? "Wajib (Required)" : "Nilai Plus"}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="icon-xs"
                      aria-label="Hapus skill"
                      onPress={() => handleRemoveSkill(item.skill_id)}
                      className="border-border bg-card text-muted-foreground hover:border-red-500/40 hover:text-red-400"
                    >
                      <HugeiconsIcon
                        icon={Delete02Icon}
                        strokeWidth={1.8}
                        className="size-3.5"
                      />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 4: Deskripsi & Persyaratan */}
      <section className="space-y-4 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold text-foreground">
          Detail Pekerjaan
        </h2>

        <div>
          <label
            htmlFor="job-summary"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Ringkasan Singkat{" "}
            <span className="text-muted-foreground">(opsional)</span>
          </label>
          <Input
            id="job-summary"
            type="text"
            maxLength={300}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Ringkasan 1–2 kalimat yang tampil pada kartu lowongan"
          />
        </div>

        <div>
          <label
            htmlFor="job-desc"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Deskripsi Pekerjaan
          </label>
          <Textarea
            id="job-desc"
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tanggung jawab utama dan ruang lingkup pekerjaan..."
          />
        </div>

        <div>
          <label
            htmlFor="job-req"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Kualifikasi / Persyaratan
          </label>
          <Textarea
            id="job-req"
            required
            rows={5}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Pendidikan, pengalaman kerja, dan keahlian yang dibutuhkan..."
          />
        </div>

        <div>
          <label
            htmlFor="job-benefits"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Benefit & Fasilitas{" "}
            <span className="text-muted-foreground">(opsional)</span>
          </label>
          <Textarea
            id="job-benefits"
            rows={3}
            value={benefits}
            onChange={(e) => setBenefits(e.target.value)}
            placeholder="BPJS, asuransi kesehatan, tunjangan perangkat, dsb..."
          />
        </div>
      </section>

      {/* Footer Submit */}
      <div className="flex items-center justify-end gap-3">
        <LinkButton href="/recruitment/job-postings" variant="outline">
          Batal
        </LinkButton>
        <Button type="submit" isDisabled={activeMutation.isPending}>
          {activeMutation.isPending && (
            <HugeiconsIcon
              icon={Loading03Icon}
              strokeWidth={1.8}
              className="size-4 animate-spin"
            />
          )}
          {isEdit ? "Simpan Perubahan" : "Simpan sebagai Draft"}
        </Button>
      </div>
    </form>
  );
}
