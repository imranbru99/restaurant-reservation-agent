"use client";

import { useEffect, useState } from "react";
import { btnGhost } from "@/components/styles";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | "unknown">("unknown");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("harbor-theme", next);
    setTheme(next);
  }

  const label = theme === "unknown" ? "Theme" : theme === "dark" ? "Light mode" : "Dark mode";

  return (
    <button type="button" className={btnGhost} onClick={toggle} aria-pressed={theme === "dark"} aria-label={label}>
      {label}
    </button>
  );
}
