import React from "react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Batal",
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-sky-950/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="toy-card rounded-3xl p-6 sm:p-7 max-w-sm w-full animate-pop-in text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-modal-title" className="font-display text-2xl font-bold text-slate-900">
          {title}
        </h3>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">{description}</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="btn-3d btn-3d-white rounded-2xl px-5 py-2.5 text-sm sm:text-base font-semibold whitespace-nowrap cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`btn-3d rounded-2xl px-5 py-2.5 text-sm sm:text-base font-semibold whitespace-nowrap cursor-pointer ${
              danger ? "btn-3d-coral" : "btn-3d-mint"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
