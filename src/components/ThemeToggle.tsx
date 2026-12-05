"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import type { Theme } from "@/lib/theme";

export default function ThemeToggle({ initialTheme }: { initialTheme: Theme }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-bs-theme", next);
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
    setTheme(next);
  };

  const label =
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      className="btn btn-link text-body p-0 d-flex align-items-center"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      {theme === "dark" ? (
        <Sun size={22} strokeWidth={1.5} />
      ) : (
        <Moon size={22} strokeWidth={1.5} />
      )}
    </button>
  );
}
