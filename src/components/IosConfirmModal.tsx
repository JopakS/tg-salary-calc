import { hapticImpact } from '../utils/telegram';

interface IosConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function IosConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Отмена',
  destructive = false,
  onConfirm,
  onCancel,
}: IosConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-6 animate-fade-in"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.42)' }}
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-alert-title"
    >
      <div
        className="w-full max-w-[270px] rounded-[14px] overflow-hidden backdrop-blur-xl shadow-2xl animate-alert-pop"
        style={{ backgroundColor: 'var(--ios-modal-bg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 pt-5 pb-4 text-center">
          <h3
            id="ios-alert-title"
            className="text-[17px] leading-[22px] font-semibold tracking-[-0.4px]"
            style={{ color: 'var(--ios-text)' }}
          >
            {title}
          </h3>
          <p
            className="mt-1.5 text-[13px] leading-[18px]"
            style={{ color: 'var(--ios-text)', opacity: 0.82 }}
          >
            {message}
          </p>
        </div>

        <div className="ios-hairline" />

        <div className="grid grid-cols-2">
          <button
            type="button"
            onClick={() => {
              hapticImpact('light');
              onCancel();
            }}
            className="h-[44px] text-[17px] font-normal active:opacity-50"
            style={{ color: 'var(--ios-blue)' }}
          >
            {cancelLabel}
          </button>
          <div className="flex">
            <div className="ios-hairline-v h-full" />
            <button
              type="button"
              onClick={() => {
                hapticImpact('medium');
                onConfirm();
              }}
              className="flex-1 h-[44px] text-[17px] font-semibold active:opacity-50"
              style={{
                color: destructive ? 'var(--ios-red)' : 'var(--ios-blue)',
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
