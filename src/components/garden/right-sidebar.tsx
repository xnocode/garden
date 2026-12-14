"use client";

import { Maximize2 } from "lucide-react";
import type { GraphData } from "@/lib/notes";
import { GraphViewWrapper } from "./graph-view-wrapper";
import { GardenLink } from "./garden-link";

const HOME_OUTLINE = [
  { id: "recently-tended", label: "Recently tended" },
  { id: "writing-rhythm", label: "Writing rhythm" },
  { id: "featured", label: "Featured notes" },
  { id: "tags", label: "Tags" },
];

export function RightSidebar({
  graph,
  isHome = false,
}: {
  graph: GraphData;
  isHome?: boolean;
}) {
  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[290px] flex-shrink-0 overflow-y-auto styled-scroll px-5 py-7 xl:block">
      {/* Interactive Graph — matches docs.obsidian.md .graph-view-container */}
      <div className="mb-6">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Interactive graph
          </span>
          <GardenLink
            href="/?view=graph"
            title="Open full graph"
            className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-surface-2 hover:text-garden"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </GardenLink>
        </div>
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <GraphViewWrapper
            nodes={graph.nodes}
            edges={graph.edges}
            height={250}
          />
        </div>
      </div>

      {/* On this page outline */}
      {isHome && (
        <div>
          <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            On this page
          </div>
          <nav className="space-y-1 border-l border-border pl-3">
            {HOME_OUTLINE.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="block py-1 text-[13px] text-muted-foreground transition-colors hover:text-garden"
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
