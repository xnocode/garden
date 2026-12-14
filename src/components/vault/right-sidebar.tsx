"use client";

import type { GraphData } from "@/lib/notes";
import { InteractiveGraphWidget } from "./interactive-graph-widget";
import { TableOfContents, type TocItem } from "./table-of-contents";

const HOME_OUTLINE = [
  { id: "featured", label: "Featured" },
  { id: "recently-tended", label: "Recently tended" },
  { id: "explore", label: "Explore" },
  { id: "tags", label: "Tags" },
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
      {isHome && (
        <div>
          <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-foreground/85">
            On this page
          </div>
          <nav className="space-y-1.5">
            {HOME_OUTLINE.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="block py-0.5 text-[13px] text-muted-foreground transition-colors hover:text-garden"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </aside>
  );
}
