"use client";

import { useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { extractApiError } from "@/lib/api/axios";
import type { DepartmentItem } from "../api/department.api";
import {
  useCreateDepartment,
  useUpdateDepartment,
} from "../hooks/use-departmen";

interface DepartmentFormModalProps {
  isOpen: boolean;
  initialData: DepartmentItem | null;
  onClose: () => void;
}

export function DepartmentFormModal({
  isOpen,
  initialData,
  onClose,
}: DepartmentFormModalProps) {
  const isEdit = Boolean(initialData);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Department" : "Tambah Department"}
      description={
        isEdit
          ? "Perbarui informasi kode, nama, atau status aktif departemen."
          : "Buat departemen baru untuk kebutuhan struktur organisasi dan lowongan."
      }
      size="sm"
    >
      {isOpen && (
        <DepartmentFormContent
          key={initialData?.id ?? "create"}
          initialData={initialData}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

interface DepartmentFormContentProps {
  initialData: DepartmentItem | null;
  onClose: () => void;
}

function DepartmentFormContent({
  initialData,
  onClose,
}: DepartmentFormContentProps) {
  const isEdit = Boolean(initialData);
  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();

  const [code, setCode] = useState(initialData?.code ?? "");
  const [name, setName] = useState(initialData?.name ?? "");
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  const activeMutation = isEdit ? updateMutation : createMutation;
  const errorMessage = activeMutation.isError
    ? extractApiError(activeMutation.error, "Gagal menyimpan departemen")
    : null;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();

    if (isEdit && initialData) {
      updateMutation.mutate(
        {
          id: initialData.id,
          payload: {
            code: trimmedCode,
            name: trimmedName,
            is_active: isActive,
          },
        },
        { onSuccess: onClose }
      );
      return;
    }

    createMutation.mutate(
      { code: trimmedCode, name: trimmedName },
      { onSuccess: onClose }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ErrorBanner message={errorMessage} size="sm" />

      <div>
        <label
          htmlFor="dept-code"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Kode Departemen
        </label>
        <Input
          id="dept-code"
          type="text"
          required
          minLength={2}
          maxLength={32}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Contoh: ENG, HRD, FIN"
          className="uppercase"
        />
      </div>

      <div>
        <label
          htmlFor="dept-name"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Nama Departemen
        </label>
        <Input
          id="dept-name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Engineering"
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
          <span className="text-sm text-foreground">
            Status departemen aktif
          </span>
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
          {isEdit ? "Simpan Perubahan" : "Tambah Departemen"}
        </Button>
      </div>
    </form>
  );
}
