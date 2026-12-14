"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { ReadingHistory, useRecordVisit } from "./reading-history";
import { RecentNotes } from "./recent-notes";
import { Explorer } from "./explorer";
import { SeriesSidebar } from "./series-sidebar";
import type { ExplorerNode, NoteSummary, SeriesEntry } from "@/lib/notes";

/**
 * Client-side sidebar that shows only the active Series reading list when
 * viewing a collection/series note, or the Explorer + Recent + History otherwise.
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
  const view = sp.get("view");
  const seriesParam = sp.get("name");

  const activeSeries = useMemo(() => {
    if (series.length === 0) return null;
    if (currentSlug) {
      return series.find((s) => s.notes.some((n) => n.slug === currentSlug)) ?? null;
    }
    if (view === "series" && seriesParam) {
      return series.find((s) => s.name === seriesParam) ?? null;
    }
    return null;
  }, [currentSlug, view, seriesParam, series]);

  // Record the visit whenever the current note changes.
  useRecordVisit(currentSlug, currentSlug);

  if (activeSeries) {
    return (
      <div className="flex h-full flex-col">
        <div className="min-h-0 flex-1 overflow-hidden">
          <SeriesSidebar series={activeSeries} currentSlug={currentSlug} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-hidden">
        <Explorer tree={tree} />
      </div>
      <div className="max-h-[35%] overflow-y-auto styled-scroll">
        <RecentNotes notes={recentNotes} />
        <ReadingHistory currentSlug={currentSlug} />
      </div>
    </div>
  );
}
