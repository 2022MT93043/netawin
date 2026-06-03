import { useUiStore } from '@/store/ui.store';
import { Alert } from './Alert';

export function ToastContainer() {
  const { toasts, removeToast } = useUiStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 w-full max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto animate-slide-in-right">
          <Alert
            variant={toast.type}
            onClose={() => removeToast(toast.id)}
            className="shadow-lg border-white/5 bg-[#1E2A3A]"
          >
            {toast.message}
          </Alert>
        </div>
      ))}
    </div>
  );
}
