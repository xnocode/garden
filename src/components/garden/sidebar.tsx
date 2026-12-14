"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Sparkles, BookOpen } from "lucide-react";
import { useRecordVisit } from "./reading-history";
import { Explorer } from "./explorer";
import { GardenLink } from "./garden-link";
import { ThemeToggle } from "./theme-toggle";
import { AISearchModal } from "./ai-search-modal";
import { UserMenu } from "@/components/auth/user-menu";
import { useUIStore } from "@/lib/ui-store";
import type { ExplorerNode, NoteSummary } from "@/lib/notes";

const QUICK_LINKS = [
  { label: "Index", href: "/?view=index&page=1" },
  { label: "Tags", href: "/?view=tags" },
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
  const { setSearchOpen, readerMode, toggleReaderMode } = useUIStore();
  const [aiModalOpen, setAiModalOpen] = useState(false);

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

        {/* Obsidian-style search bar */}
        <div className="px-4 pb-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-8 w-full items-center gap-2 rounded-md bg-surface-2 px-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <Search className="h-3.5 w-3.5 flex-shrink-0 opacity-70" />
            <span className="truncate">Search page or heading...</span>
          </button>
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
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAiModalOpen(true)}
                title="Ask AI"
                className="inline-flex h-7 items-center gap-1 rounded border border-border bg-surface px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:border-garden/50 hover:text-garden"
              >
                <Sparkles className="h-3 w-3 text-garden" />
                <span>Ask AI</span>
              </button>
              <button
                type="button"
                onClick={toggleReaderMode}
                title={readerMode ? "Exit reader mode" : "Reader mode"}
                className={`inline-flex h-7 w-7 items-center justify-center rounded border transition-colors ${
                  readerMode
                    ? "border-garden/50 bg-accent text-garden"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="h-3 w-3" />
              </button>
            </div>
            <UserMenu />
          </div>
        </div>
      </div>

      <AISearchModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />
    </>
  );
}
