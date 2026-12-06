import { create } from "zustand";

export const usePortfolioStore = create((set, get) => ({
  activeSection: "hero",
  setActiveSection: (section) => set({ activeSection: section }),
  
  soundEnabled: false,
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),

  projectFilter: "all",
  setProjectFilter: (filter) => set({ projectFilter: filter }),

  theme: typeof window !== "undefined" ? (localStorage.getItem("portfolio-theme") || "dark") : "dark",
  
  toggleTheme: () => {
    const currentTheme = get().theme;
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    
    if (typeof window !== "undefined") {
      localStorage.setItem("portfolio-theme", newTheme);
      if (newTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
    
    set({ theme: newTheme });
  },

  initTheme: () => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      set({ theme: savedTheme });
    }
  },

  toast: {
    visible: false,
    message: "",
    type: "info", // "info" | "success" | "error"
  },
  showToast: (message, type = "success") => {
    set({ toast: { visible: true, message, type } });
    setTimeout(() => {
      set({ toast: { visible: false, message: "", type: "info" } });
    }, 3200);
  },
  hideToast: () => set({ toast: { visible: false, message: "", type: "info" } }),
}));
