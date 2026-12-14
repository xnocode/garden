"use client";

import { useSearchParams } from "next/navigation";
import { ReadingHistory, useRecordVisit } from "./reading-history";
import { RecentNotes } from "./recent-notes";
import { Explorer } from "./explorer";
import type { ExplorerNode, NoteSummary } from "@/lib/notes";

/**
 * Client-side sidebar that composes the Explorer, Recent notes, and Reading
 * history widgets.
 */
export function Sidebar({
  tree,
  recentNotes,
}: {
  tree: ExplorerNode[];
  recentNotes: NoteSummary[];
}) {
  const sp = useSearchParams();
  const currentSlug = sp.get("p");

  // Record the visit whenever the current note changes.
  useRecordVisit(currentSlug, currentSlug);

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
