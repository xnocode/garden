"use client";

import { useMemo } from "react";
import { Network, Maximize2 } from "lucide-react";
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
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Network className="h-3.5 w-3.5 text-garden" />
          Graph View
        </span>
        <GardenLink
          href="/?view=graph"
          title="Open global graph"
          className="inline-flex items-center gap-1 text-[10px] font-mono text-muted-foreground hover:text-garden transition-colors"
        >
          <span>Full</span>
          <Maximize2 className="h-2.5 w-2.5" />
        </GardenLink>
      </div>
      <div className="overflow-hidden rounded-lg border border-border/70 bg-surface/30">
        <GraphViewWrapper
          nodes={local.nodes}
          edges={local.edges}
          currentSlug={currentSlug}
          height={185}
        />
      </div>
    </div>
  );
}
