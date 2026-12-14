"use client";

import type { GraphData } from "@/lib/notes";
import { InteractiveGraphWidget } from "./interactive-graph-widget";

export function LocalGraph({
  graph,
  currentSlug,
}: {
  graph: GraphData;
  currentSlug: string;
}) {
  return (
    <InteractiveGraphWidget
      graph={graph}
      currentSlug={currentSlug}
      height={230}
    />
  );
}
