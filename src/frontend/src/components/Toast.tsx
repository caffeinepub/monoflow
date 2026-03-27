import { X } from "lucide-react";
import { useApp } from "../context/AppContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-full max-w-sm px-4"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          data-ocid="toast"
          className={`toast-enter flex items-center justify-between gap-3 rounded-xl px-4 py-3 shadow-lg text-sm font-medium
            ${t.type === "success" ? "bg-[oklch(0.72_0.18_145)] text-white" : t.type === "error" ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"}`}
        >
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="shrink-0 opacity-80 hover:opacity-100 transition-opacity"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
