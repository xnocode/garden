"use client";

import { GardenLink } from "./garden-link";
import { BookOpen, FolderTree, ListOrdered } from "lucide-react";
import type { SeriesEntry } from "@/lib/notes";

export function SeriesSidebar({
  series,
  currentSlug,
  onSwitchToExplorer,
}: {
  series: SeriesEntry;
  currentSlug: string | null;
  onSwitchToExplorer: () => void;
}) {
  const activeIdx = series.notes.findIndex((n) => n.slug === currentSlug);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-4 py-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 flex-shrink-0 text-garden" />
          <h2 className="truncate text-xs font-semibold uppercase tracking-wider text-heading">
            {series.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onSwitchToExplorer}
          title="Switch to Explorer"
          className="inline-flex flex-shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
        >
          <FolderTree className="h-3 w-3" />
          <span>Explorer</span>
        </button>
      </div>

      <div className="flex items-center justify-between border-b border-sidebar-border/60 px-4 py-1.5 text-[10px] font-mono text-muted-foreground/75">
        <span>
          {activeIdx >= 0
            ? `Part ${activeIdx + 1} of ${series.notes.length}`
            : `${series.notes.length} parts`}
        </span>
        <GardenLink
          href={`/?view=series&name=${encodeURIComponent(series.name)}`}
          className="inline-flex items-center gap-1 hover:text-garden transition-colors"
        >
          <ListOrdered className="h-3 w-3" />
          <span>Overview</span>
        </GardenLink>
      </div>

      <div className="styled-scroll flex-1 overflow-y-auto px-2 py-2">
        <div className="space-y-0.5">
          {series.notes.map((note, idx) => {
            const isActive = note.slug === currentSlug;
            return (
              <GardenLink
                key={note.slug}
                href={`/?p=${encodeURIComponent(note.slug)}`}
                className={`group flex items-start gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                  isActive
                    ? "bg-garden/10 text-garden font-medium"
                    : "text-muted-foreground hover:bg-surface hover:text-foreground"
                }`}
              >
                <span
                  className={`mt-0.5 w-5 flex-shrink-0 font-mono text-[11px] ${
                    isActive
                      ? "text-garden"
                      : "text-muted-foreground/50 group-hover:text-muted-foreground"
                  }`}
                >
                  {idx + 1}.
                </span>
                <span className="min-w-0 flex-1 leading-snug">{note.title}</span>
              </GardenLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}
