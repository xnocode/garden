"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Sparkles, ArrowRight, X } from "lucide-react";
import { useRecordVisit } from "./reading-history";
import { Explorer } from "./explorer";
import { GardenLink, navigate } from "./garden-link";
import { ThemeToggle } from "./theme-toggle";
import { AISearchModal } from "./ai-search-modal";
import { HighlightMatch, useNoteSearch } from "./command-palette";
import type { ExplorerNode, NoteSummary } from "@/lib/notes";

const QUICK_LINKS = [
  { label: "Index", href: "/?view=index&page=1" },
  { label: "Manuscripts", href: "/?p=books" },
  { label: "Rhythm", href: "/?view=rhythm" },
  { label: "Tasks", href: "/?view=tasks" },
  { label: "About", href: "/?p=about" },
];

/**
 * Obsidian Publish-style full-height left sidebar:
 * Logo -> Pill theme toggle -> Search bar -> File Explorer -> Footer utilities.
 */
export function Sidebar({
  tree,
}: {
  tree: ExplorerNode[];
  recentNotes?: NoteSummary[];
}) {
  const sp = useSearchParams();
  const currentSlug = sp.get("p");
  const [aiModalOpen, setAiModalOpen] = useState(false);

  // Obsidian Publish-style inline search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const { results, loading } = useNoteSearch(searchQuery, searchFocused || !!searchQuery.trim());
  const showDropdown = searchFocused && searchQuery.trim().length > 0;
  const hasNoResults = showDropdown && !loading && results.length === 0;
  const clampedIdx = Math.min(activeIdx, Math.max(0, results.length - 1));

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const openSearchResult = (slug: string) => {
    setSearchFocused(false);
    setSearchQuery("");
    navigate(`/?p=${encodeURIComponent(slug)}`);
  };

  useRecordVisit(currentSlug, currentSlug);

  return (
    <>
      <div className="flex h-full flex-col bg-sidebar">
        {/* Site title / Obsidian-style lockup */}
        <div className="px-4 pt-6 pb-3">
          <GardenLink
            href="/"
            className="inline-flex items-center gap-2 text-[17px] font-semibold tracking-tight text-heading hover:opacity-85 transition-opacity"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-garden"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2L4.5 6.5 3 14.5 10.5 22l7-3.5L21 10l-9-8zm0 2.6l6.1 5.4-2.3 6.5-5.3 2.7-5-5 1.1-6.1L12 4.6z" />
            </svg>
            <span>xnocode</span>
          </GardenLink>
        </div>

        {/* Pill Theme Toggle (exact docs.obsidian.md placement) */}
        <div className="px-4 pb-3">
          <ThemeToggle />
        </div>

        {/* Obsidian Publish-style inline search bar + floating dropdown */}
        <div ref={searchBoxRef} className="relative px-4 pb-2">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground/70" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveIdx(0);
                setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIdx((i) => Math.min(i + 1, results.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIdx((i) => Math.max(i - 1, 0));
                } else if (e.key === "Enter" && results[clampedIdx]) {
                  e.preventDefault();
                  openSearchResult(results[clampedIdx].slug);
                } else if (e.key === "Escape") {
                  setSearchFocused(false);
                  setSearchQuery("");
                }
              }}
              placeholder="Search..."
              aria-label="Search notes"
              className={`h-8 w-full rounded-md border pl-8 pr-7 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 ${
                hasNoResults
                  ? "border-destructive/40 bg-destructive/10"
                  : "border-transparent bg-surface-2 focus:border-border"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveIdx(0);
                }}
                aria-label="Clear search"
                className="absolute right-2 rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {showDropdown && (
            <div className="absolute left-4 right-4 top-full z-50 mt-1 max-h-[60vh] overflow-y-auto rounded-lg border border-border bg-background p-1.5 shadow-lg">
              {loading ? (
                <div className="px-3 py-3 text-center text-xs text-muted-foreground">
                  Searching…
                </div>
              ) : results.length === 0 ? (
                <div className="px-3 py-3 text-center text-xs text-muted-foreground">
                  No results found.
                </div>
              ) : (
                results.map((r, i) => (
                  <button
                    key={r.slug}
                    type="button"
                    onMouseEnter={() => setActiveIdx(i)}
                    onClick={() => openSearchResult(r.slug)}
                    className={`flex w-full flex-col rounded-md px-3 py-1.5 text-left transition-colors ${
                      i === clampedIdx
                        ? "bg-accent text-foreground"
                        : "text-foreground/90 hover:bg-accent/60"
                    }`}
                  >
                    <span className="truncate text-[13px] font-medium">
                      <HighlightMatch text={r.title} query={searchQuery} />
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {r.path.replace(/\.md$/, "")}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Navigation tree */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <Explorer tree={tree} />
        </div>

        {/* Bottom quick links & utilities */}
        <div className="border-t border-sidebar-border px-4 py-2.5 space-y-2">
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
            {QUICK_LINKS.map((item) => (
              <GardenLink
                key={item.href}
                href={item.href}
                className="hover:text-garden transition-colors"
              >
                {item.label}
              </GardenLink>
            ))}
          </div>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="group flex w-full items-center justify-between rounded-md border border-border bg-surface/60 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-garden/40 hover:bg-surface hover:text-foreground"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-garden" />
                <span className="font-medium">Ask AI</span>
              </span>
              <ArrowRight className="h-3 w-3 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:text-garden group-hover:opacity-100" />
            </button>
          </div>
        </div>
      </div>

      <AISearchModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />
    </>
  );
}
