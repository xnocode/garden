"use client";

import type { GraphData } from "@/lib/notes";
import { InteractiveGraphWidget } from "./interactive-graph-widget";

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
      <InteractiveGraphWidget graph={graph} height={250} />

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
