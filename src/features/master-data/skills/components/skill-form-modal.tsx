"use client";

import { useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input } from "@/components/ui/input";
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
      <ErrorBanner message={errorMessage} size="sm" />

      <div>
        <label
          htmlFor="skill-name"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Nama Skill
        </label>
        <Input
          id="skill-name"
          type="text"
          required
          minLength={1}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Go, Next.js, PostgreSQL"
        />
      </div>

      <div>
        <label
          htmlFor="skill-category"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Kategori <span className="text-muted-foreground">(opsional)</span>
        </label>
        <Input
          id="skill-category"
          type="text"
          maxLength={64}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Contoh: Backend, Frontend, Database, DevOps"
        />
      </div>

      <div>
        <label
          htmlFor="skill-slug"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Slug <span className="text-muted-foreground">(opsional)</span>
        </label>
        <Input
          id="skill-slug"
          type="text"
          maxLength={100}
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="Otomatis dibuat dari nama jika dikosongkan"
          className="font-mono lowercase"
        />
      </div>

      {isEdit && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          <span className="text-sm text-foreground">Status skill aktif</span>
        </label>
      )}

      <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          onPress={onClose}
          isDisabled={activeMutation.isPending}
        >
          Batal
        </Button>
        <Button type="submit" isDisabled={activeMutation.isPending}>
          {activeMutation.isPending && (
            <HugeiconsIcon
              icon={Loading03Icon}
              strokeWidth={1.8}
              className="size-4 animate-spin"
            />
          )}
          {isEdit ? "Simpan Perubahan" : "Tambah Skill"}
        </Button>
      </div>
    </form>
  );
}
