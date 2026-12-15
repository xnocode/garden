"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type {
  NoteSummary,
  NoteDetail,
  GraphData,
  TagInfo,
  ExplorerNode,
  SeriesEntry,
} from "@/lib/notes";
import { NoteView } from "@/components/vault/note-view";
import { NoteLoader, fetchNoteDetail } from "@/components/vault/note-loader";
import { GardenHome } from "@/components/vault/vault-home";
import {
  TagView,
  SearchView,
  ColophonView,
} from "@/components/vault/views";
import { TaskwarriorView } from "@/components/vault/taskwarrior-view";
import { ChangelogView } from "@/components/vault/changelog-view";
import { WritingRhythmView } from "@/components/vault/writing-rhythm-view";
import { Sidebar } from "@/components/vault/sidebar";
import { RightSidebar } from "@/components/vault/right-sidebar";
import { MobileSidebar } from "@/components/vault/mobile-sidebar";
import { extractToc, type TocItem } from "@/components/vault/table-of-contents";
import { NoteHoverPopover } from "@/components/vault/note-hover-popover";
import { useUIStore } from "@/lib/ui-store";

export interface GardenAppData {
  notes: NoteSummary[];
  noteDetails: Record<string, NoteDetail>;
  graph: GraphData;
  tags: TagInfo[];
  series: SeriesEntry[];
  explorer: ExplorerNode[];
  stats: {
    totalNotes: number;
    totalWords: number;
    totalLinks: number;
    totalTags: number;
    lastUpdated: string | null;
    totalVisitors: number;
  };
  onThisDay: NoteSummary[];
  taskData: any;
  changelogEntries: any[];
  writingStats: any;
}

interface Props {
  data: GardenAppData;
}

export function GardenClientRouter({ data }: Props) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const querySlug = searchParams.get("p") ?? undefined;
  const tag = searchParams.get("tag") ?? undefined;
  const view = searchParams.get("view") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const readerMode = useUIStore((s) => s.readerMode);

  // Resolve active note slug from either clean path (/Essays/on-thinking) or legacy ?p=slug
  const p = useMemo(() => {
    if (querySlug) return querySlug;
    if (!pathname || pathname === "/") return undefined;
    const raw = decodeURIComponent(pathname.replace(/^\/+|\/+$/g, ""));
    const lower = raw.toLowerCase();
    const matched = data.notes.find(
      (n) =>
        n.path.replace(/\.md$/i, "").toLowerCase() === lower ||
        n.slug.toLowerCase() === lower
    );
    return matched?.slug ?? raw.split("/").pop() ?? undefined;
  }, [querySlug, pathname, data.notes]);

  // The #garden-boot script veils the app for direct note/view links until
  // the right view has rendered client-side; lift the veil on first render.
  useEffect(() => {
    document.documentElement.classList.remove("garden-boot");
  }, []);

  // All search/filter operations run in-browser against the pre-loaded data
  const searchResults = useMemo(() => {
    if (!q) return [];
    const query = q.trim().toLowerCase();
    return data.notes
      .filter((n) => {
        const t = n.title.toLowerCase();
        const d = (n.description ?? "").toLowerCase();
        return (
          t.includes(query) ||
          d.includes(query) ||
          n.tags.some((tg) => tg.toLowerCase().includes(query))
        );
      })
      .map((n) => ({
        ...n,
        snippet: n.description?.slice(0, 120) ?? "",
      }))
      .sort((a, b) => {
        const at = a.title.toLowerCase().includes(query) ? 0 : 1;
        const bt = b.title.toLowerCase().includes(query) ? 0 : 1;
        if (at !== bt) return at - bt;
        return b.updatedAt > a.updatedAt ? 1 : -1;
      });
  }, [q, data.notes]);

  const tagNotes = useMemo(() => {
    if (!tag) return [];
    return data.notes.filter((n) => n.tags.includes(tag));
  }, [tag, data.notes]);

  const recentNotes = useMemo(
    () =>
      [...data.notes]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 6),
    [data.notes]
  );

  // Per-view layout config — exactly matching the original design
  let showExplorer = true;
  let mainWidthClass = "max-w-[1600px]";
  let content: React.ReactNode;

  if (p) {
    const note = data.noteDetails?.[p];
    content = note ? (
      <NoteView note={note} graph={data.graph} />
    ) : (
      <NoteLoader slug={p} graph={data.graph} />
    );
    if (readerMode) showExplorer = false;
    mainWidthClass = readerMode ? "max-w-3xl" : "max-w-[800px]";
  } else if (tag) {
    content = <TagView tag={tag} notes={tagNotes} />;
    mainWidthClass = "max-w-[1600px]";
  } else if (view === "colophon") {
    content = <ColophonView noteCount={data.stats.totalNotes} stats={data.stats} />;
    mainWidthClass = "max-w-3xl";
  } else if (view === "tasks") {
    content = <TaskwarriorView data={data.taskData} writingStats={data.writingStats} />;
    mainWidthClass = "max-w-[800px]";
  } else if (view === "changelog") {
    content = <ChangelogView entries={data.changelogEntries} />;
    mainWidthClass = "max-w-4xl";
  } else if (view === "rhythm") {
    content = <WritingRhythmView stats={data.writingStats} />;
    mainWidthClass = "max-w-4xl";
  } else if (q) {
    content = <SearchView q={q} results={searchResults} />;
    mainWidthClass = "max-w-3xl";
  } else {
    // Home
    const recent = recentNotes;
    const featured = [...data.notes]
      .sort((a, b) =>
        (b.publishDate ?? b.createdAt).localeCompare(a.publishDate ?? a.createdAt)
      )
      .slice(0, 6);
    content = (
      <GardenHome
        data={{
          recent,
          featured,
          tags: data.tags,
          graph: data.graph,
          onThisDay: data.onThisDay,
          writingStats: data.writingStats,
          stats: data.stats,
        }}
      />
    );
    mainWidthClass = "max-w-[800px]";
  }

  const showRightGraphSidebar = !readerMode;
  const [loadedToc, setLoadedToc] = useState<{ slug: string; items: TocItem[] } | null>(null);

  useEffect(() => {
    if (!p || data.noteDetails?.[p]) return;
    let active = true;
    fetchNoteDetail(p)
      .then((note) => {
        if (!active) return;
        setLoadedToc(note ? { slug: p, items: extractToc(note.html) } : null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [p, data.noteDetails]);

  const activeNoteToc = useMemo(() => {
    if (!p) return [];
    if (data.noteDetails?.[p]) return extractToc(data.noteDetails[p].html);
    if (loadedToc?.slug === p) return loadedToc.items;
    return [];
  }, [p, data.noteDetails, loadedToc]);

  return (
    <>
      <MobileSidebar
        tree={data.explorer}
        recentNotes={recentNotes}
        showExplorer={showExplorer}
      />
      <div className="flex flex-1">
        {showExplorer && (
          <aside className="sticky top-0 hidden h-screen w-[280px] flex-shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
            <Sidebar
              tree={data.explorer}
              recentNotes={recentNotes}
            />
          </aside>
        )}
        <main className="min-w-0 flex-1">
          <div className={`mx-auto ${mainWidthClass} px-6 py-9 sm:px-12 lg:py-12`}>
            {content}
          </div>
        </main>
        {showRightGraphSidebar && (
          <RightSidebar
            graph={data.graph}
            currentSlug={p}
            tocItems={activeNoteToc}
            isHome={!p && !view && !tag && !q}
          />
        )}
      </div>
      <NoteHoverPopover />
    </>
  );
}
