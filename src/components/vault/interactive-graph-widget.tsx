"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { GitFork, Maximize2, Minimize2 } from "lucide-react";
import type { GraphData } from "@/lib/notes";
import { GraphView } from "./graph-view";
import { navigate } from "./vault-link";
import { pathToNoteHref } from "@/lib/note-href";
import notesData from "@/data/notes.json";

interface InteractiveGraphWidgetProps {
  graph: GraphData;
  currentSlug?: string;
  height?: number;
}

/**
 * Obsidian Publish-style Interactive Graph box + centered Modal overlay.
 * Supports toggling between Local Graph (1-hop neighbors) and Global Graph
 * when viewing a note, and expands into an in-page modal overlay on click.
 */
export function InteractiveGraphWidget({
  graph,
  currentSlug,
  height = 250,
}: InteractiveGraphWidgetProps) {
  const [showGlobal, setShowGlobal] = useState(!currentSlug);
  const [expanded, setExpanded] = useState(false);
  const [modalHeight, setModalHeight] = useState(560);

  // Reset to Local Graph when navigating to a note, or Global when on non-note pages
  useEffect(() => {
    setShowGlobal(!currentSlug);
  }, [currentSlug]);

  // Close expanded modal on Escape and size it to ~80vh
  useEffect(() => {
    if (!expanded) return;
    const updateHeight = () => {
      setModalHeight(Math.max(400, Math.round(window.innerHeight * 0.8)));
    };
    updateHeight();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("resize", updateHeight);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", updateHeight);
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  const local = useMemo(() => {
    if (!currentSlug) return graph;
    const neighborSlugs = new Set<string>([currentSlug]);
    for (const e of graph.edges) {
      if (e.source === currentSlug || e.target === currentSlug) {
        neighborSlugs.add(e.source);
        neighborSlugs.add(e.target);
      }
    }
    const localEdges = graph.edges.filter(
      (e) => neighborSlugs.has(e.source) && neighborSlugs.has(e.target)
    );
    const localNodes = graph.nodes.filter((n) => neighborSlugs.has(n.id));
    return { nodes: localNodes, edges: localEdges };
  }, [graph, currentSlug]);

  const activeData = showGlobal || !currentSlug ? graph : local;

  const handleSelect = (slug: string) => {
    setExpanded(false);
    const matched = (notesData as Array<{ slug: string; path: string }>).find(
      (n) => n.slug === slug
    );
    navigate(matched ? pathToNoteHref(matched.path) : `/?p=${encodeURIComponent(slug)}`);
  };

  return (
    <>
      <div className="mb-7">
        <div className="published-section-header mb-2.5">
          Interactive graph
        </div>
        <div className="relative overflow-hidden rounded-lg border border-border bg-background">
          <GraphView
            key={showGlobal ? "sidebar-global" : `sidebar-local-${currentSlug}`}
            nodes={activeData.nodes}
            edges={activeData.edges}
            currentSlug={currentSlug ?? null}
            height={height}
            onSelect={handleSelect}
          />
          <div className="absolute right-2 top-2 z-10 flex items-center gap-0.5">
            {currentSlug && (
              <button
                type="button"
                onClick={() => setShowGlobal((v) => !v)}
                title={showGlobal ? "Switch to local graph" : "Switch to global graph"}
                aria-label={showGlobal ? "Switch to local graph" : "Switch to global graph"}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-surface-2 ${
                  showGlobal ? "text-garden" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <GitFork className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setExpanded(true)}
              title="Expand graph"
              aria-label="Expand graph"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {expanded &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
            onClick={() => setExpanded(false)}
          >
            <div
              className="relative w-full max-w-[1150px] overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <GraphView
                key={showGlobal ? "modal-global" : `modal-local-${currentSlug}`}
                nodes={activeData.nodes}
                edges={activeData.edges}
                currentSlug={currentSlug ?? null}
                height={modalHeight}
                onSelect={handleSelect}
              />
              <div className="absolute right-3 top-3 z-10 flex items-center gap-1">
                {currentSlug && (
                  <button
                    type="button"
                    onClick={() => setShowGlobal((v) => !v)}
                    title={showGlobal ? "Switch to local graph" : "Switch to global graph"}
                    aria-label={showGlobal ? "Switch to local graph" : "Switch to global graph"}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-surface-2 ${
                      showGlobal ? "text-garden" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <GitFork className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  title="Close graph (Esc)"
                  aria-label="Close graph"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
