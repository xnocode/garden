"use client";

import { Maximize2 } from "lucide-react";
import type { GraphData } from "@/lib/notes";
import { GraphViewWrapper } from "./graph-view-wrapper";
import { GardenLink } from "./garden-link";

const HOME_OUTLINE = [
  { id: "featured", label: "Featured" },
  { id: "recently-tended", label: "Recently tended" },
  { id: "explore", label: "Explore" },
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
    <aside className="sticky top-0 hidden h-screen w-[290px] flex-shrink-0 overflow-y-auto styled-scroll px-5 py-9 xl:block">
      {/* Interactive Graph — matches docs.obsidian.md */}
      <div className="mb-7">
        <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-foreground/85">
          Interactive graph
        </div>
        <div className="relative overflow-hidden rounded-lg border border-border bg-background">
          <GraphViewWrapper
            nodes={graph.nodes}
            edges={graph.edges}
            height={250}
          />
          <GardenLink
            href="/?view=graph"
            title="Open full graph"
            className="absolute right-2 top-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </GardenLink>
        </div>
      </div>

      {/* On this page outline */}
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
