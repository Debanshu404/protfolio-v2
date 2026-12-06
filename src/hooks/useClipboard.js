import { useState, useCallback } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function useClipboard(timeout = 2000) {
  const [copied, setCopied] = useState(false);
  const showToast = usePortfolioStore((state) => state.showToast);

  const copy = useCallback(
    async (text, label = "Copied to clipboard!") => {
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          // Fallback
          const textarea = document.createElement("textarea");
          textarea.value = text;
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand("copy");
          document.body.removeChild(textarea);
        }
        setCopied(true);
        showToast(label, "success");
        setTimeout(() => setCopied(false), timeout);
        return true;
      } catch (err) {
        console.error("Failed to copy text: ", err);
        showToast("Failed to copy text", "error");
        return false;
      }
    },
    [timeout, showToast]
  );

  return { copied, copy };
}
