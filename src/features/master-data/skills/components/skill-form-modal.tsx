"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { extractApiError } from "@/lib/api/axios";
import type { SkillItem } from "../api/skill.api";
import { useCreateSkill, useUpdateSkill } from "../hooks/use-skill";

interface SkillFormModalProps {
  isOpen: boolean;
  initialData: SkillItem | null;
  onClose: () => void;
}

export function SkillFormModal({
  isOpen,
  initialData,
  onClose,
}: SkillFormModalProps) {
  const isEdit = Boolean(initialData);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Skill" : "Tambah Skill"}
      description={
        isEdit
          ? "Perbarui nama, kategori, slug, atau status aktif kompetensi."
          : "Tambahkan kompetensi teknis maupun non-teknis ke katalog skill."
      }
      size="sm"
    >
      {isOpen && (
        <SkillFormContent
          key={initialData?.id ?? "create"}
          initialData={initialData}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function SkillFormContent({
  initialData,
  onClose,
}: {
  initialData: SkillItem | null;
  onClose: () => void;
}) {
  const isEdit = Boolean(initialData);
  const createMutation = useCreateSkill();
  const updateMutation = useUpdateSkill();

  const [name, setName] = useState(initialData?.name ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  const activeMutation = isEdit ? updateMutation : createMutation;
  const errorMessage = activeMutation.isError
    ? extractApiError(activeMutation.error, "Gagal menyimpan skill")
    : null;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedCategory = category.trim();
    const trimmedSlug = slug.trim().toLowerCase();

    if (isEdit && initialData) {
      updateMutation.mutate(
        {
          id: initialData.id,
          payload: {
            name: trimmedName,
            category: trimmedCategory,
            slug: trimmedSlug || undefined,
            is_active: isActive,
          },
        },
        { onSuccess: onClose }
      );
      return;
    }

    createMutation.mutate(
      {
        name: trimmedName,
        category: trimmedCategory || undefined,
        slug: trimmedSlug || undefined,
      },
      { onSuccess: onClose }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="skill-name"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Nama Skill
        </label>
        <input
          id="skill-name"
          type="text"
          required
          minLength={1}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Go, Next.js, PostgreSQL"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="skill-category"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Kategori <span className="text-slate-400">(opsional)</span>
        </label>
        <input
          id="skill-category"
          type="text"
          maxLength={64}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Contoh: Backend, Frontend, Database, DevOps"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="skill-slug"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Slug <span className="text-slate-400">(opsional)</span>
        </label>
        <input
          id="skill-slug"
          type="text"
          maxLength={100}
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="Otomatis dibuat dari nama jika dikosongkan"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm lowercase focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        />
      </div>

      {isEdit && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
          />
          <span className="text-sm text-slate-700">Status skill aktif</span>
        </label>
      )}

      <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={activeMutation.isPending}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={activeMutation.isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {activeMutation.isPending && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          {isEdit ? "Simpan Perubahan" : "Tambah Skill"}
        </button>
      </div>
    </form>
  );
}
