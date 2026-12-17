"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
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
      {errorMessage && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="level-code"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Kode Level
        </label>
        <input
          id="level-code"
          type="text"
          required
          minLength={2}
          maxLength={32}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Contoh: JR, MID, SR, LEAD"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="level-name"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Nama Level
        </label>
        <input
          id="level-name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Senior"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="level-rank"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Urutan Senioritas (Rank Order)
        </label>
        <input
          id="level-rank"
          type="number"
          required
          min={1}
          max={100}
          step={1}
          value={rankOrder}
          onChange={(e) => setRankOrder(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        />
        <p className="mt-1 text-xs text-slate-500">
          Angka lebih kecil tampil lebih awal pada daftar pilihan.
        </p>
      </div>

      {isEdit && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
          />
          <span className="text-sm text-slate-700">Status level aktif</span>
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
          {isEdit ? "Simpan Perubahan" : "Tambah Level"}
        </button>
      </div>
    </form>
  );
}
