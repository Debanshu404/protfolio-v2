import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function Toast() {
  const { toast, hideToast } = usePortfolioStore();

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    error: <AlertCircle className="h-4 w-4 text-red-400" />,
    info: <Info className="h-4 w-4 text-amber-400" />,
  };

  const borders = {
    success: "border-emerald-500/30",
    error: "border-red-500/30",
    info: "border-amber-500/30",
  };

  if (!toast.visible) return null;

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-3 rounded-xl border ${
        borders[toast.type] || borders.info
      } bg-[#141418]/95 px-4 py-3 shadow-2xl transition-all duration-200`}
      role="status"
      aria-live="polite"
    >
      {icons[toast.type] || icons.info}
      <p className="font-mono text-xs text-zinc-200">{toast.message}</p>
      <button
        onClick={hideToast}
        className="ml-2 text-zinc-500 hover:text-zinc-300 transition-colors"
        aria-label="Close notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default Toast;
