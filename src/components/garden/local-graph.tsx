"use client";

import { useMemo } from "react";
import { Maximize2 } from "lucide-react";
import type { GraphData } from "@/lib/notes";
import { GraphViewWrapper } from "./graph-view-wrapper";
import { GardenLink } from "./garden-link";

export function LocalGraph({
  graph,
  currentSlug,
}: {
  graph: GraphData;
  currentSlug: string;
}) {
  const local = useMemo(() => {
    const neighborSlugs = new Set<string>([currentSlug]);
    const localEdges = graph.edges.filter((e) => {
      if (e.source === currentSlug || e.target === currentSlug) {
        neighborSlugs.add(e.source);
        neighborSlugs.add(e.target);
        return true;
      }
      return false;
    });
    const localNodes = graph.nodes.filter((n) => neighborSlugs.has(n.id));
    return { nodes: localNodes, edges: localEdges };
  }, [graph, currentSlug]);

  if (local.nodes.length <= 1) return null;

  return (
    <div className="mb-7">
      <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-foreground/85">
        Interactive graph
      </div>
      <div className="relative overflow-hidden rounded-lg border border-border bg-background">
        <GraphViewWrapper
          nodes={local.nodes}
          edges={local.edges}
          currentSlug={currentSlug}
          height={230}
        />
        <GardenLink
          href="/?view=graph"
          title="Open global graph"
          className="absolute right-2 top-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </GardenLink>
      </div>
    </div>
  );
}
