"use client";

import type { GraphData } from "@/lib/notes";
import { InteractiveGraphWidget } from "./interactive-graph-widget";
import { TableOfContents, type TocItem } from "./table-of-contents";

const HOME_OUTLINE: TocItem[] = [
  { id: "featured", text: "Featured", level: 2 },
  { id: "recently-tended", text: "Recently tended", level: 2 },
  { id: "explore", text: "Explore", level: 2 },
];

export function RightSidebar({
  graph,
  currentSlug,
  tocItems = [],
  isHome = false,
}: {
  graph: GraphData;
  currentSlug?: string;
  tocItems?: TocItem[];
  isHome?: boolean;
}) {
  return (
    <aside className="sticky top-0 hidden h-screen w-[300px] flex-shrink-0 overflow-y-auto styled-scroll px-5 py-9 xl:block">
      <InteractiveGraphWidget
        graph={graph}
        currentSlug={currentSlug}
        height={260}
      />

      {/* On this page outline (Note TOC or Home outline) */}
      {currentSlug && tocItems.length > 0 && (
        <TableOfContents items={tocItems} />
      )}
      {isHome && <TableOfContents items={HOME_OUTLINE} />}
    </aside>
  );
}
