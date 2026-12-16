import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDangerous?: boolean;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  isDangerous = false,
}: ConfirmModalProps) {
  const { t } = useTranslation("common");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="hv-card max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold text-fg mb-2">{title}</h3>
        <div className="text-fg-secondary mb-6">{message}</div>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="hv-btn-secondary">
            {cancelText || t("cancel")}
          </button>
          <button onClick={onConfirm} className={isDangerous ? "hv-btn-danger" : "hv-btn-primary"}>
            {confirmText || t("confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
