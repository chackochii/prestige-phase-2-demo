import { CircleCheck, Info, X } from "lucide-react";
import { useJobs } from "@/hooks/useJobs";

export default function Toasts() {
  const { toasts, dismissToast } = useJobs();
  return (
    <div className="toast-host" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.tone}`}>
          {toast.tone === "info" ? <Info size={18} /> : <CircleCheck size={18} />}
          <div style={{ flex: 1 }}>{toast.text}</div>
          <button type="button" className="toast-close" onClick={() => dismissToast(toast.id)} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
