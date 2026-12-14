"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

export function MaintenanceNotice({
  initialEnabled = false,
}: {
  initialEnabled?: boolean;
}) {
  const [enabled, setEnabled] = useState(initialEnabled);

  useEffect(() => {
    let active = true;

    // Fetch live DB setting so static builds reflect runtime Admin toggles immediately
    fetch("/api/settings/maintenance", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && typeof data?.enabled === "boolean") {
          setEnabled(data.enabled);
        }
      })
      .catch(() => {});

    const handleChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ enabled?: boolean }>).detail;
      if (typeof detail?.enabled === "boolean") {
        setEnabled(detail.enabled);
      }
    };

    window.addEventListener("garden-maintenance-changed", handleChanged);
    return () => {
      active = false;
      window.removeEventListener("garden-maintenance-changed", handleChanged);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="mx-auto mt-8 max-w-xl rounded-xl border border-garden/30 bg-garden/10 p-4 text-left backdrop-blur-md shadow-sm">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-md bg-garden/20 p-2 text-garden shrink-0">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold text-sm text-heading flex flex-wrap items-center gap-2">
            <span>Publishing Temporarily Paused</span>
            <span className="rounded-full border border-garden/40 bg-garden/20 px-2 py-0.5 text-[11px] font-mono text-garden font-medium">
              Updates in Progress
            </span>
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            All existing notes remain <strong>fully readable and accessible</strong>! New note publishing is paused for a few days while we work on exciting updates. Check back soon!
          </p>
        </div>
      </div>
    </div>
  );
}
