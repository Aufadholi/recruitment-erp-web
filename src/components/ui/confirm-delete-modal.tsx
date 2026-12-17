"use client";

import { Loader2 } from "lucide-react";
import { ErrorBanner } from "./error-banner";
import { Modal } from "./modal";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  entityLabel: string;
  itemName?: string;
  isPending?: boolean;
  errorMessage?: string | null;
}

export function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description = "Tindakan ini akan melakukan soft-delete pada data terpilih.",
  entityLabel,
  itemName,
  isPending = false,
  errorMessage,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
    >
      <div className="space-y-4">
        <ErrorBanner message={errorMessage} size="sm" />

        <p className="text-sm text-slate-600">
          Apakah kamu yakin ingin menghapus {entityLabel}{" "}
          {itemName && (
            <span className="font-semibold text-slate-900">{itemName}</span>
          )}
          ?
        </p>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Ya, Hapus
          </button>
        </div>
      </div>
    </Modal>
  );
}
