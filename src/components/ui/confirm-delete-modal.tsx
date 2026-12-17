"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { Button } from "./button";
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

        <p className="text-sm text-muted-foreground">
          Apakah kamu yakin ingin menghapus {entityLabel}{" "}
          {itemName && (
            <span className="font-semibold text-foreground">{itemName}</span>
          )}
          ?
        </p>

        <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            onPress={onClose}
            isDisabled={isPending}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onPress={onConfirm}
            isDisabled={isPending}
          >
            {isPending && (
              <HugeiconsIcon
                icon={Loading03Icon}
                strokeWidth={1.8}
                className="size-4 animate-spin"
              />
            )}
            Ya, Hapus
          </Button>
        </div>
      </div>
    </Modal>
  );
}
