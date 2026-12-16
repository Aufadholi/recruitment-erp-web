"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { extractApiError } from "@/lib/api/axios";
import {
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from "@/lib/utils/format";
import { useDepartments } from "@/features/master-data/departments/hooks/use-departmen";
import { useEmploymentTypes } from "@/features/master-data/employment-types/hooks/use-employment-types";
import { useJobLevelType } from "@/features/master-data/job-levels/hooks/use-job-level";
import { useJobLocation } from "@/features/master-data/job-locations/hooks/use-job-location";
import { useSkills } from "@/features/master-data/skills/hooks/use-skill";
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

  // Muat opsi aktif dari 5 Master Data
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

  // State form
  const [code, setCode] = useState(initialData?.code ?? "");
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [departmentId, setDepartmentId] = useState(
    initialData?.department.id ?? ""
  );
  const [jobLocationId, setJobLocationId] = useState(
    initialData?.job_location.id ?? ""
  );
  const [jobLevelId, setJobLevelId] = useState(
    initialData?.job_level.id ?? ""
  );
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
        skills: selectedSkills.length > 0 ? selectedSkills : undefined,
      },
      {
        onSuccess: () => router.push("/recruitment/job-postings"),
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/recruitment/job-postings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Lowongan
        </Link>
      </div>

      {displayedError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{displayedError}</span>
        </div>
      )}

      {/* Section 1: Informasi Posisi */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Informasi Utama Lowongan
        </h2>

        <div className="grid gap-4 ">
          <div>
            <label
              htmlFor="job-code"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kode Lowongan
            </label>
            <input
              id="job-code"
              type="text"
              required
              minLength={2}
              maxLength={32}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Contoh: REQ-2026-001"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="job-title"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Judul Posisi
            </label>
            <input
              id="job-title"
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Senior Backend Engineer (Go)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="job-dept"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Department
            </label>
            <select
              id="job-dept"
              required
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            >
              <option value="">-- Pilih Departemen --</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="job-location"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Lokasi Penempatan
            </label>
            <select
              id="job-location"
              required
              value={jobLocationId}
              onChange={(e) => setJobLocationId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            >
              <option value="">-- Pilih Lokasi Kerja --</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} ({loc.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="job-level"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Job Level
            </label>
            <select
              id="job-level"
              required
              value={jobLevelId}
              onChange={(e) => setJobLevelId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            >
              <option value="">-- Pilih Tingkatan Level --</option>
              {levels.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {lvl.name} ({lvl.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="job-emptype"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Employment Type
            </label>
            <select
              id="job-emptype"
              required
              value={employmentTypeId}
              onChange={(e) => setEmploymentTypeId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            >
              <option value="">-- Pilih Tipe Pekerjaan --</option>
              {empTypes.map((et) => (
                <option key={et.id} value={et.id}>
                  {et.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="job-workmode"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Mode Kerja
            </label>
            <select
              id="job-workmode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as WorkMode)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            >
              {WORK_MODE_OPTIONS.map((wm) => (
                <option key={wm.value} value={wm.value}>
                  {wm.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="job-headcount"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kebutuhan Kandidat (Headcount)
            </label>
            <input
              id="job-headcount"
              type="number"
              required
              min={1}
              max={500}
              value={headcount}
              onChange={(e) => setHeadcount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="job-expires"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Batas Lamaran <span className="text-slate-400">(opsional)</span>
            </label>
            <input
              id="job-expires"
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Kompensasi */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Kompensasi & Visibilitas Gaji
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="job-currency"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Mata Uang
            </label>
            <input
              id="job-currency"
              type="text"
              maxLength={3}
              value={salaryCurrency}
              onChange={(e) => setSalaryCurrency(e.target.value)}
              placeholder="IDR"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="job-sal-min"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Gaji Minimum <span className="text-slate-400">(opsional)</span>
            </label>
            <input
              id="job-sal-min"
              type="number"
              min={0}
              step={100000}
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="Contoh: 10000000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="job-sal-max"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Gaji Maksimum <span className="text-slate-400">(opsional)</span>
            </label>
            <input
              id="job-sal-max"
              type="number"
              min={0}
              step={100000}
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              placeholder="Contoh: 16000000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <input
            type="checkbox"
            checked={isSalaryVisible}
            onChange={(e) => setIsSalaryVisible(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
          />
          <span className="text-sm text-slate-700">
            Tampilkan rentang gaji secara terbuka di Portal Karier Publik
          </span>
        </label>
      </section>

      {/* Section 3: Kualifikasi Skills */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Kualifikasi Skills
          </h2>
          <p className="text-xs text-slate-500">
            Pilih kompetensi dari master data Skills dan tentukan apakah bersifat
            wajib atau nilai tambah.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            aria-label="Pilih skill untuk ditambahkan"
            value={pendingSkillId}
            onChange={(e) => setPendingSkillId(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          >
            <option value="">-- Pilih Skill dari Katalog --</option>
            {availableSkills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.category ? `(${s.category})` : ""}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={!pendingSkillId}
            onClick={handleAddSkill}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-600 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Tambahkan Skill
          </button>
        </div>

        {selectedSkills.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 py-4 text-center text-xs text-slate-400">
            Belum ada skill yang dipasang pada lowongan ini.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
            {selectedSkills.map((item) => {
              const info = skillById.get(item.skill_id);
              return (
                <div
                  key={item.skill_id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div>
                    <span className="text-sm font-medium text-slate-900">
                      {info?.name ?? item.skill_id}
                    </span>
                    {info?.category && (
                      <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                        {info.category}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleSkillRequired(item.skill_id)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                        item.is_required
                          ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {item.is_required ? "Wajib (Required)" : "Nilai Plus"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(item.skill_id)}
                      title="Hapus skill"
                      className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 4: Deskripsi & Persyaratan */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Detail Pekerjaan
        </h2>

        <div>
          <label
            htmlFor="job-summary"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Ringkasan Singkat <span className="text-slate-400">(opsional)</span>
          </label>
          <input
            id="job-summary"
            type="text"
            maxLength={300}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Ringkasan 1–2 kalimat yang tampil pada kartu lowongan"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="job-desc"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Deskripsi Pekerjaan
          </label>
          <textarea
            id="job-desc"
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tanggung jawab utama dan ruang lingkup pekerjaan..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="job-req"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Kualifikasi / Persyaratan
          </label>
          <textarea
            id="job-req"
            required
            rows={5}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Pendidikan, pengalaman kerja, dan keahlian yang dibutuhkan..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="job-benefits"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Benefit & Fasilitas <span className="text-slate-400">(opsional)</span>
          </label>
          <textarea
            id="job-benefits"
            rows={3}
            value={benefits}
            onChange={(e) => setBenefits(e.target.value)}
            placeholder="BPJS, asuransi kesehatan, tunjangan perangkat, dsb..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>
      </section>

      {/* Footer Submit */}
      <div className="flex items-center justify-end gap-3">
        <Link
          href="/recruitment/job-postings"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={activeMutation.isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {activeMutation.isPending && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          {isEdit ? "Simpan Perubahan" : "Simpan sebagai Draft"}
        </button>
      </div>
    </form>
  );
}