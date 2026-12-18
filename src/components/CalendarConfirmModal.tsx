import { AlertTriangle, Calendar, X } from 'lucide-react';

interface CalendarConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  details: { label: string; value: string }[];
  confirmLabel: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isBusy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function CalendarConfirmModal({
  open,
  title,
  description,
  details,
  confirmLabel,
  cancelLabel = 'Cancel',
  isDestructive = false,
  isBusy = false,
  onConfirm,
  onCancel,
}: CalendarConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-confirm-title"
    >
      <div className="bg-white border border-[#241D1B]/15 rounded-2xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF6E8] border border-[#740000]/20 flex items-center justify-center shrink-0">
              {isDestructive ? (
                <AlertTriangle className="w-5 h-5 text-[#740000]" aria-hidden="true" />
              ) : (
                <Calendar className="w-5 h-5 text-[#740000]" aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#740000]">
                Google Calendar Confirmation
              </p>
              <h3
                id="calendar-confirm-title"
                className="font-serif text-xl font-bold text-[#241D1B] mt-0.5"
              >
                {title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            aria-label="Close confirmation dialog"
            className="p-1.5 rounded-lg text-[#6E6A6A] hover:text-[#241D1B] hover:bg-neutral-100 cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#4A4240] leading-relaxed">{description}</p>

        {details.length > 0 && (
          <dl className="bg-[#FAF6E8] border border-[#740000]/15 rounded-xl p-4 space-y-2 text-xs sm:text-sm">
            {details.map((item) => (
              <div key={item.label} className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                <dt className="font-semibold text-[#6E6A6A]">{item.label}</dt>
                <dd className="font-medium text-[#241D1B] sm:text-right">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-neutral-200">
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#4A4240] bg-neutral-100 hover:bg-neutral-200 rounded transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer disabled:opacity-60"
          >
            {isBusy ? 'Updating Google Calendar...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
