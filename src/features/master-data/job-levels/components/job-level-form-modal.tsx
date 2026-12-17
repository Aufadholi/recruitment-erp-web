"use client";

import { useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { extractApiError } from "@/lib/api/axios";
import type { JobLevelItem } from "../api/job-level.api";
import { useCreateJobLevel, useUpdateJobLevel } from "../hooks/use-job-level";

interface JobLevelFormModalProps {
  isOpen: boolean;
  initialData: JobLevelItem | null;
  onClose: () => void;
}

export function JobLevelFormModal({
  isOpen,
  initialData,
  onClose,
}: JobLevelFormModalProps) {
  const isEdit = Boolean(initialData);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Job Level" : "Tambah Job Level"}
      description={
        isEdit
          ? "Perbarui kode, nama level, urutan senioritas, atau status aktif."
          : "Buat tingkatan posisi baru (misalnya Junior, Middle, Senior, Lead)."
      }
      size="sm"
    >
      {isOpen && (
        <JobLevelFormContent
          key={initialData?.id ?? "create"}
          initialData={initialData}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function JobLevelFormContent({
  initialData,
  onClose,
}: {
  initialData: JobLevelItem | null;
  onClose: () => void;
}) {
  const isEdit = Boolean(initialData);
  const createMutation = useCreateJobLevel();
  const updateMutation = useUpdateJobLevel();

  const [code, setCode] = useState(initialData?.code ?? "");
  const [name, setName] = useState(initialData?.name ?? "");
  const [rankOrder, setRankOrder] = useState(
    String(initialData?.rank_order ?? 1)
  );
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  const activeMutation = isEdit ? updateMutation : createMutation;
  const errorMessage = activeMutation.isError
    ? extractApiError(activeMutation.error, "Gagal menyimpan job level")
    : null;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();
    const parsedRank = Math.max(1, Number.parseInt(rankOrder, 10) || 1);

    if (isEdit && initialData) {
      updateMutation.mutate(
        {
          id: initialData.id,
          payload: {
            code: trimmedCode,
            name: trimmedName,
            rank_order: parsedRank,
            is_active: isActive,
          },
        },
        { onSuccess: onClose }
      );
      return;
    }

    createMutation.mutate(
      { code: trimmedCode, name: trimmedName, rank_order: parsedRank },
      { onSuccess: onClose }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ErrorBanner message={errorMessage} size="sm" />

      <div>
        <label
          htmlFor="level-code"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Kode Level
        </label>
        <Input
          id="level-code"
          type="text"
          required
          minLength={2}
          maxLength={32}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Contoh: JR, MID, SR, LEAD"
          className="uppercase"
        />
      </div>

      <div>
        <label
          htmlFor="level-name"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Nama Level
        </label>
        <Input
          id="level-name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Senior"
        />
      </div>

      <div>
        <label
          htmlFor="level-rank"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Urutan Senioritas (Rank Order)
        </label>
        <Input
          id="level-rank"
          type="number"
          required
          min={1}
          max={100}
          step={1}
          value={rankOrder}
          onChange={(e) => setRankOrder(e.target.value)}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          Angka lebih kecil tampil lebih awal pada daftar pilihan.
        </p>
      </div>

      {isEdit && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          <span className="text-sm text-foreground">Status level aktif</span>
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
          {isEdit ? "Simpan Perubahan" : "Tambah Level"}
        </Button>
      </div>
    </form>
  );
}
