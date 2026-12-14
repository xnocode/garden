"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { useTheme } from "@/components/theme-provider";

/**
 * Obsidian Publish-style 50x22 pill theme toggle with moon/sun icons
 * and sliding circle thumb.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { toggleTheme } = useTheme();

  useEffect(() => {
    const handler = () => toggleTheme();
    document.addEventListener("garden-toggle-theme", handler);
    return () => document.removeEventListener("garden-toggle-theme", handler);
  }, [toggleTheme]);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme (press t)"
      title="Toggle dark / light theme (t)"
      className={`relative inline-flex h-[22px] w-[50px] flex-shrink-0 cursor-pointer items-center rounded-full border border-border bg-surface transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className ?? ""}`}
    >
      <Moon className="absolute left-[5px] h-3 w-3 text-muted-foreground" />
      <Sun className="absolute right-[5px] h-3 w-3 text-muted-foreground" />
      <span className="pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-150 translate-x-[3px] dark:translate-x-[27px]" />
    </button>
  );
}
