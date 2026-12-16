"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import {Modal} from "@/components/ui/modal";
import {extractApiError} from "@/lib/api/axios";
import type {EmploymentTypeItem} from "../api/employment-type.api";
import {
    useCreateEmploymentType,
    useUpdateEMploymentType,
} from "../hooks/use-employment-types";

interface EmploymentTypeFormModalProps {
    isOpen: boolean;
    initialData: EmploymentTypeItem | null;
    onClose: () => void;
}

export function EmploymentTypeFormModal({
    isOpen,
    initialData,
    onClose,
}: EmploymentTypeFormModalProps) {
    const isEdit = Boolean(initialData);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? "Edit Employment Type" : "Tambah Employment Type"}
            description={
                isEdit
                    ? "Perbarui informasi kode, nama, atau status aktif employment type."
                    : "Buat employment type baru untuk kebutuhan struktur organisasi dan lowongan."
            }
            size="sm"
        >
            {isOpen && (
                <EmploymentTypeFormModalContent
                    key={initialData?.id ?? "create"}
                    initialData={initialData}
                    onClose={onClose}
                />
            )}
        </Modal>
    );
}

interface EmploymentTypeFormModalContentProps {
    initialData: EmploymentTypeItem | null;
    onClose: () => void;
}

function EmploymentTypeFormModalContent({
    initialData,
    onClose,
}: EmploymentTypeFormModalContentProps) {
    const isEdit = Boolean(initialData);
    const createMutation = useCreateEmploymentType();
    const updateMutation = useUpdateEMploymentType();

    const [code, setCode] = useState(initialData?.code ?? "");
    const [name, setName] = useState(initialData?.name ?? "");
    const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

    const activeMutation = isEdit ? updateMutation : createMutation;
    const errorMessage = activeMutation.isError
        ? extractApiError(activeMutation.error, "Gagal menyimpan employment type")
        : null;

    function handleSubmit(e: FormEvent<HTMLFormElement>){
        e.preventDefault();
        const trimmedCode = code.trim();
        const trimmedName = name.trim();

        if (isEdit && initialData) {
            updateMutation.mutate({
                id: initialData.id,
                payload: {
                    code: trimmedCode,
                    name: trimmedName,
                    is_active: isActive,
                },
            },
                {onSuccess: onClose}
            );
            return;
        }

        createMutation.mutate(
            {code: trimmedCode, name: trimmedName},
            {onSuccess: onClose}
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
          htmlFor="emptype-code"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Kode Tipe Pekerjaan
        </label>
        <input
          id="emptype-code"
          type="text"
          required
          minLength={2}
          maxLength={32}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Contoh: FULL_TIME, CONTRACT, INTERN"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="emptype-name"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Nama Tipe Pekerjaan
        </label>
        <input
          id="emptype-name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Full Time"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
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
          <span className="text-sm text-slate-700">
            Status tipe pekerjaan aktif
          </span>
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
          {isEdit ? "Simpan Perubahan" : "Tambah Tipe"}
        </button>
      </div>
    </form>
  );
}