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
    <div className="mb-6">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Interactive graph
        </span>
        <GardenLink
          href="/?view=graph"
          title="Open global graph"
          className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-surface-2 hover:text-garden"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </GardenLink>
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <GraphViewWrapper
          nodes={local.nodes}
          edges={local.edges}
          currentSlug={currentSlug}
          height={230}
        />
      </div>
    </div>
  );
}
