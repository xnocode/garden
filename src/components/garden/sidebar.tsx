"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ReadingHistory, useRecordVisit } from "./reading-history";
import { RecentNotes } from "./recent-notes";
import { Explorer } from "./explorer";
import { SeriesSidebar } from "./series-sidebar";
import type { ExplorerNode, NoteSummary, SeriesEntry } from "@/lib/notes";
import { BookOpen } from "lucide-react";

/**
 * Client-side sidebar that composes the Explorer (or active Series reading list
 * when viewing a collection note), Recent notes, and Reading history widgets.
 */
export function Sidebar({
  tree,
  recentNotes,
  series = [],
}: {
  tree: ExplorerNode[];
  recentNotes: NoteSummary[];
  series?: SeriesEntry[];
}) {
  const sp = useSearchParams();
  const currentSlug = sp.get("p");
  const [forceExplorer, setForceExplorer] = useState(false);

  const activeSeries = useMemo(() => {
    if (!currentSlug || series.length === 0) return null;
    return series.find((s) => s.notes.some((n) => n.slug === currentSlug)) ?? null;
  }, [currentSlug, series]);

  // Reset manual Explorer override when switching to a different series
  const activeSeriesName = activeSeries?.name ?? null;
  useEffect(() => {
    setForceExplorer(false);
  }, [activeSeriesName]);

  // Record the visit whenever the current note changes.
  useRecordVisit(currentSlug, currentSlug);

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-hidden">
        {activeSeries && !forceExplorer ? (
          <SeriesSidebar
            series={activeSeries}
            currentSlug={currentSlug}
            onSwitchToExplorer={() => setForceExplorer(true)}
          />
        ) : (
          <div className="flex h-full flex-col">
            {activeSeries && forceExplorer && (
              <div className="border-b border-sidebar-border px-3 py-1.5">
                <button
                  type="button"
                  onClick={() => setForceExplorer(false)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-md bg-garden/10 px-2 py-1 text-[11px] font-medium text-garden transition-colors hover:bg-garden/15"
                >
                  <BookOpen className="h-3 w-3" />
                  <span>Back to {activeSeries.name}</span>
                </button>
              </div>
            )}
            <div className="min-h-0 flex-1 overflow-hidden">
              <Explorer tree={tree} />
            </div>
          </div>
        )}
      </div>
      <div className="max-h-[35%] overflow-y-auto styled-scroll">
        <RecentNotes notes={recentNotes} />
        <ReadingHistory currentSlug={currentSlug} />
      </div>
    </div>
  );
}
