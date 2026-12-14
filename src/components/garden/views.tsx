"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { GardenLink, navigate } from "./garden-link";
import {
  Network,
  Hash,
  FileX,
  Search as SearchIcon,
  Sprout,
  Terminal,
  Code2,
  BookMarked,
  BookOpen,
  Lock,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import type { NoteSummary, TagInfo, GraphData, SeriesEntry } from "@/lib/notes";
import { NoteCard } from "./note-card";
import { GraphPageClient } from "./graph-page-client";
import { formatDate } from "./note-card";

const INDEX_PAGE_SIZE = 30;

function getPageNumbers(current: number, total: number): Array<number | "…"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: Array<number | "…"> = [1];
  if (current > 3) pages.push("…");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push("…");
  pages.push(total);
  return pages;
}

// ----------------------------------------------------------------------------
// Index view — paginated listing of all notes
// ----------------------------------------------------------------------------
export function IndexView({ notes }: { notes: NoteSummary[] }) {
  const sp = useSearchParams();
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === "admin";
  const [privateNotes, setPrivateNotes] = useState<NoteSummary[]>([]);
  const [filterQuery, setFilterQuery] = useState("");

  useEffect(() => {
    if (!isAdmin) {
      setPrivateNotes([]);
      return;
    }
    let active = true;
    fetch("/api/admin/private-notes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.notes)) return;
        const mapped: NoteSummary[] = data.notes.map((n: any) => {
          let tags: string[] = [];
          try {
            tags = typeof n.tags === "string" ? JSON.parse(n.tags) : Array.isArray(n.tags) ? n.tags : [];
          } catch {
            tags = [];
          }
          return {
            slug: n.slug,
            title: n.title,
            description: n.description ?? null,
            author: null,
            tags,
            aliases: [],
            wordCount: n.wordCount ?? 0,
            visibility: "private",
            publishDate: n.publishDate ?? null,
            createdAt: n.updatedAt ?? new Date().toISOString(),
            updatedAt: n.updatedAt ?? new Date().toISOString(),
            path: n.path ?? `${n.slug}.md`,
            folder: n.folder ?? null,
          };
        });
        setPrivateNotes(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const allNotes = useMemo(() => {
    const map = new Map<string, NoteSummary>();
    for (const n of notes) map.set(n.slug, n);
    if (isAdmin) {
      for (const n of privateNotes) {
        if (!map.has(n.slug)) map.set(n.slug, n);
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  }, [notes, isAdmin, privateNotes]);

  const filtered = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return allNotes;
    return allNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.description ?? "").toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [allNotes, filterQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / INDEX_PAGE_SIZE));
  const rawPage = Number(sp.get("page") || "1");
  const currentPage = Number.isFinite(rawPage)
    ? Math.min(totalPages, Math.max(1, Math.floor(rawPage)))
    : 1;

  const pageNotes = useMemo(() => {
    const start = (currentPage - 1) * INDEX_PAGE_SIZE;
    return filtered.slice(start, start + INDEX_PAGE_SIZE);
  }, [filtered, currentPage]);

  const goToPage = (page: number) => {
    const clamped = Math.min(totalPages, Math.max(1, page));
    navigate(`/?view=index&page=${clamped}`);
  };

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <div className="garden-fade-in mx-auto max-w-4xl">
      <header className="mb-6 border-b border-border pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="flex items-center gap-3 font-serif text-3xl font-semibold text-heading">
              <BookMarked className="h-7 w-7 text-garden" />
              All Notes
            </h1>
            <p className="mt-2 text-muted-foreground">
              Every note in the garden, alphabetical.{" "}
              <span className="font-mono text-sm text-foreground">
                {filtered.length} notes
              </span>
              {totalPages > 1 && (
                <span className="ml-2 font-mono text-xs text-muted-foreground">
                  · Page {currentPage} of {totalPages}
                </span>
              )}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => {
                setFilterQuery(e.target.value);
                if (currentPage !== 1) goToPage(1);
              }}
              placeholder="Filter notes…"
              aria-label="Filter all notes"
              className="w-full rounded-lg border border-border bg-surface/50 py-1.5 pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground focus:border-garden/50 focus:bg-surface focus:outline-none"
            />
            {filterQuery && (
              <button
                type="button"
                onClick={() => setFilterQuery("")}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {pageNotes.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No notes match your filter.
        </p>
      ) : (
        <ul className="space-y-1">
          {pageNotes.map((n, idx) => (
            <li key={n.slug}>
              <GardenLink
                href={`/?p=${encodeURIComponent(n.slug)}`}
                className="group flex items-baseline justify-between gap-4 rounded-lg border border-transparent px-3 py-2.5 transition-all hover:border-border hover:bg-surface/60"
              >
                <span className="flex min-w-0 flex-1 items-baseline gap-3">
                  <span className="w-7 flex-shrink-0 font-mono text-[11px] text-muted-foreground/50">
                    {(currentPage - 1) * INDEX_PAGE_SIZE + idx + 1}.
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-medium text-foreground transition-colors group-hover:text-garden">
                      {n.title}
                    </span>
                    {n.description && (
                      <span className="ml-3 hidden text-sm text-muted-foreground sm:inline">
                        {n.description.length > 90
                          ? n.description.slice(0, 87) + "…"
                          : n.description}
                      </span>
                    )}
                  </span>
                </span>
                <div className="flex flex-shrink-0 items-center gap-2">
                  {n.visibility === "private" && (
                    <span className="inline-flex items-center gap-1 rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-500">
                      <Lock className="h-2.5 w-2.5" />
                      Private
                    </span>
                  )}
                  {n.visibility === "members" && (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-500">
                      <Lock className="h-2.5 w-2.5" />
                      Members
                    </span>
                  )}
                  {n.tags.slice(0, 2).map((t) => (
                    <span
                      key={t}
                      className="hidden font-mono text-[10px] text-garden/50 sm:inline"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </GardenLink>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Notes pagination"
          className="mt-8 flex flex-wrap items-center justify-center gap-1.5 border-t border-border pt-6"
        >
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => goToPage(currentPage - 1)}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-surface/50 px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-garden/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {pageNumbers.map((item, i) =>
            item === "…" ? (
              <span
                key={`ellipsis-${i}`}
                className="inline-flex h-8 w-8 items-center justify-center font-mono text-xs text-muted-foreground"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => goToPage(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 font-mono text-xs transition-colors ${
                  item === currentPage
                    ? "border-garden/50 bg-garden/15 font-semibold text-garden"
                    : "border-border bg-surface/50 text-muted-foreground hover:border-garden/40 hover:text-foreground"
                }`}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => goToPage(currentPage + 1)}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-surface/50 px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-garden/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Tags view — all tags
// ----------------------------------------------------------------------------
export function TagsView({ tags }: { tags: TagInfo[] }) {
  const max = tags.length > 0 ? Math.max(...tags.map((t) => t.count)) : 1;
  return (
    <div className="garden-fade-in mx-auto max-w-3xl">
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="flex items-center gap-3 font-serif text-3xl font-semibold text-heading">
          <Hash className="h-7 w-7 text-garden" />
          Tags
        </h1>
        <p className="mt-2 text-muted-foreground">
          {tags.length} tags across the garden. Click any to see related notes.
        </p>
      </header>
      {/* Uniform tag cloud — all tags same size, count shown as a badge */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface/30 p-6">
        {tags.map((t) => (
          <GardenLink
            key={t.tag}
            href={`/?tag=${encodeURIComponent(t.tag)}`}
            className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 font-mono text-sm transition-all hover:border-garden/50 hover:bg-garden/10"
            title={`${t.count} ${t.count === 1 ? "note" : "notes"}`}
          >
            <span className="text-garden transition-colors group-hover:text-garden-hover">
              #{t.tag}
            </span>
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors group-hover:bg-garden/20 group-hover:text-garden">
              {t.count}
            </span>
          </GardenLink>
        ))}
      </div>
      {/* Summary stats */}
      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-lg border border-border bg-surface/30 p-3">
          <div className="font-serif text-xl font-semibold text-heading">
            {tags.length}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            total tags
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface/30 p-3">
          <div className="font-serif text-xl font-semibold text-heading">
            {max}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            most used
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface/30 p-3">
          <div className="font-serif text-xl font-semibold text-heading">
            {tags.filter((t) => t.count === 1).length}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            unique
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Tag view — notes with a specific tag
// ----------------------------------------------------------------------------
export function TagView({ tag, notes }: { tag: string; notes: NoteSummary[] }) {
  return (
    <div className="garden-fade-in mx-auto max-w-5xl">
      <header className="mb-8 border-b border-border pb-6">
        <nav className="mb-2 text-sm text-muted-foreground">
          <GardenLink href="/?view=tags" className="hover:text-garden">
            ← all tags
          </GardenLink>
        </nav>
        <h1 className="flex items-center gap-3 font-serif text-3xl font-semibold text-heading">
          <span className="inline-flex items-center gap-1 font-mono text-garden">
            <Hash className="h-6 w-6" />
            {tag}
          </span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          {notes.length} {notes.length === 1 ? "note" : "notes"} tagged{" "}
          <span className="font-mono text-garden">#{tag}</span>
        </p>
      </header>
      {notes.length === 0 ? (
        <p className="text-muted-foreground">No notes have this tag yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((n) => (
            <NoteCard key={n.slug} note={n} />
          ))}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Series views — collections of ordered notes (reading paths)
// ----------------------------------------------------------------------------
export function SeriesListView({ series }: { series: SeriesEntry[] }) {
  return (
    <div className="garden-fade-in mx-auto max-w-4xl">
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="flex items-center gap-3 font-serif text-3xl font-semibold text-heading">
          <BookOpen className="h-7 w-7 text-garden" />
          Collections
        </h1>
        <p className="mt-2 text-muted-foreground">
          Ordered reading paths through the garden — start at part 1 and follow
          the trail.
        </p>
      </header>
      {series.length === 0 ? (
        <p className="text-muted-foreground">No collections yet.</p>
      ) : (
        <div className="space-y-4">
          {series.map((s) => (
            <GardenLink
              key={s.name}
              href={
                s.notes[0]
                  ? `/?p=${encodeURIComponent(s.notes[0].slug)}`
                  : `/?view=series&name=${encodeURIComponent(s.name)}`
              }
              className="group flex items-center justify-between gap-4 rounded-lg border border-border bg-surface/30 p-4 transition-colors hover:border-garden/40"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium text-foreground group-hover:text-garden">
                  {s.name}
                </span>
              </span>
              <span className="flex-shrink-0 font-mono text-xs text-muted-foreground">
                {s.notes.length} {s.notes.length === 1 ? "part" : "parts"}
              </span>
            </GardenLink>
          ))}
        </div>
      )}
    </div>
  );
}

export function SeriesView({
  name,
  notes,
  series,
}: {
  name: string;
  notes: NoteSummary[];
  series: SeriesEntry[];
}) {
  return (
    <div className="garden-fade-in mx-auto max-w-3xl">
      <header className="mb-8 border-b border-border pb-6">
        <nav className="mb-2 text-sm text-muted-foreground">
          <GardenLink href="/?view=series" className="hover:text-garden">
            ← all collections
          </GardenLink>
        </nav>
        <h1 className="flex items-center gap-3 font-serif text-3xl font-semibold text-heading">
          <BookOpen className="h-7 w-7 text-garden" />
          {name}
        </h1>
        <p className="mt-2 text-muted-foreground">
          A {notes.length}-part reading path — in order, start to finish.
        </p>
      </header>
      {notes[0] && (
        <div className="mb-8">
          <GardenLink
            href={`/?p=${encodeURIComponent(notes[0].slug)}`}
            className="inline-flex items-center gap-2 rounded-lg bg-garden px-4 py-2 text-sm font-medium text-garden-foreground transition-colors hover:bg-garden-hover"
          >
            <BookOpen className="h-4 w-4" />
            <span>Start reading: {notes[0].title}</span>
          </GardenLink>
        </div>
      )}
      {series.length > 1 && (
        <div className="mt-8 border-t border-border pt-4 text-sm text-muted-foreground">
          More collections:{" "}
          {series
            .filter((s) => s.name !== name)
            .map((s, i, arr) => (
              <span key={s.name}>
                <GardenLink
                  href={
                    s.notes[0]
                      ? `/?p=${encodeURIComponent(s.notes[0].slug)}`
                      : `/?view=series&name=${encodeURIComponent(s.name)}`
                  }
                  className="hover:text-garden"
                >
                  {s.name}
                </GardenLink>
                {i < arr.length - 1 && ", "}
              </span>
            ))}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Graph page — full-width interactive graph
// ----------------------------------------------------------------------------
export function GraphPage({
  graph,
  currentSlug,
}: {
  graph: GraphData;
  currentSlug?: string | null;
}) {
  return <GraphPageClient graph={graph} currentSlug={currentSlug} />;
}

// ----------------------------------------------------------------------------
// Search results view (server-side, for ?q= landings)
// ----------------------------------------------------------------------------
export function SearchView({
  q,
  results,
}: {
  q: string;
  results: (NoteSummary & { snippet: string })[];
}) {
  return (
    <div className="garden-fade-in mx-auto max-w-3xl">
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="flex items-center gap-3 font-serif text-2xl font-semibold text-heading">
          <SearchIcon className="h-6 w-6 text-garden" />
          Search
        </h1>
        <p className="mt-2 text-muted-foreground">
          {results.length} {results.length === 1 ? "result" : "results"} for{" "}
          <span className="font-mono text-foreground">{q}</span>
        </p>
      </header>
      {results.length === 0 ? (
        <p className="text-muted-foreground">
          Nothing found. Try the command palette (⌘K) for live search.
        </p>
      ) : (
        <ul className="space-y-3">
          {results.map((r) => (
            <li key={r.slug}>
              <GardenLink
                href={`/?p=${encodeURIComponent(r.slug)}`}
                className="group block rounded-lg border border-border bg-surface/30 p-4 transition-colors hover:border-garden/40"
              >
                <div className="font-medium text-foreground group-hover:text-garden">
                  {r.title}
                </div>
                {r.snippet && (
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {r.snippet}
                  </p>
                )}
                <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground/70">
                  {r.publishDate && <span>{formatDate(r.publishDate)}</span>}
                  <span className="font-mono">{r.path}</span>
                </div>
              </GardenLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Colophon — how the garden is made
// ----------------------------------------------------------------------------
export function ColophonView({
  noteCount,
  stats,
}: {
  noteCount: number;
  stats?: {
    totalNotes: number;
    totalWords: number;
    totalLinks: number;
    totalTags: number;
    lastUpdated: string | null;
  };
}) {
  const lastUpdated = stats?.lastUpdated
    ? new Date(stats.lastUpdated).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;
  return (
    <div className="garden-prose mx-auto max-w-2xl garden-fade-in">
      <h1>Colophon</h1>
      <p className="text-muted-foreground">
        How this garden is grown.
      </p>

      {/* Live stats */}
      {stats && (
        <div className="not-prose my-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "notes", value: stats.totalNotes },
            { label: "words", value: stats.totalWords.toLocaleString() },
            { label: "links", value: stats.totalLinks },
            { label: "tags", value: stats.totalTags },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-lg border border-border bg-surface/40 p-4 text-center"
            >
              <div className="font-serif text-2xl font-semibold text-heading">
                {s.value}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      )}

      <h2>The stack</h2>
      <p>
        This digital garden is built on <strong>Next.js 16</strong> with the
        App Router, <strong>TypeScript</strong>, and <strong>Tailwind CSS</strong>.
        Notes live in an <strong>Obsidian</strong> vault as plain Markdown files
        and are rendered with a custom Obsidian-flavored Markdown engine —
        supporting wikilinks, callouts, embeds, math (KaTeX), Mermaid diagrams,
        and Shiki syntax highlighting.
      </p>

      <h2>The publish flow</h2>
      <p>
        Every note carries YAML frontmatter. A note is published to the site
        only when its frontmatter sets <code>draft: false</code>. Everything
        else stays private in the vault.
      </p>
      <pre>
        <code>{`---
title: "My Note"
description: "A short summary."
draft: false
date: 2024-08-15
tags: [essay, thinking]
---

The body of the note…`}</code>
      </pre>
      <p>
        From the terminal, a single command scans the vault, renders every
        publishable note to HTML, computes backlinks and the graph, copies
        assets, and syncs everything into the database:
      </p>
      <pre>
        <code>{`$ bun run publish          # publish all draft:false notes
$ bun run publish --watch  # auto re-publish on save
$ bun run dev              # preview at localhost:3000`}</code>
      </pre>

      <h2>Features</h2>
      <ul>
        <li>
          <strong>Obsidian-flavored markdown</strong> — wikilinks{" "}
          <code>[[Note]]</code>, embeds <code>![[Note]]</code>, section
          transclusions <code>![[Note#heading]]</code>, callouts (12 types),
          highlights, comments, tags, math, mermaid.
        </li>
        <li>
          <strong>Interactive graph</strong> — force-directed knowledge graph
          with tag filtering, pan/zoom/drag, and click-to-navigate.
        </li>
        <li>
          <strong>Command palette</strong> — <kbd>⌘K</kbd> full-text search
          with keyboard navigation.
        </li>
        <li>
          <strong>Reading history</strong> — visited notes tracked locally,
          shown in the sidebar.
        </li>
        <li>
          <strong>Release History</strong> — view feature updates and release logs at{" "}
          <GardenLink href="/?view=changelog" className="text-garden underline font-medium">Changelog</GardenLink>.
        </li>
        <li>
          <strong>Related notes</strong> — shared tags + 2-hop link analysis.
        </li>
        <li>
          <strong>Backlinks</strong> with hover-popover previews.
        </li>
        <li>
          <strong>RSS feed</strong> (<code>/api/rss</code>) and{" "}
          <strong>sitemap</strong> (<code>/api/sitemap</code>).
        </li>
        <li>
          <strong>Keyboard shortcuts</strong> — press <kbd>?</kbd> for the full
          list.
        </li>
        <li>
          <strong>Dark / light theme</strong> — darkest by default.
        </li>
      </ul>

      <h2>The design</h2>
      <p>
        The darkest theme by default — a near-black canvas with a sage-green
        accent, inspired by Quartz and Obsidian. Typography pairs Schibsted
        Grotesk for headings, Source Sans 3 for body, and IBM Plex Mono for
        code.
      </p>

      <div className="callout" data-callout="tip">
        <div className="callout-title">
          <span className="callout-title-icon">💡</span>
          <span className="callout-title-text">Tip</span>
        </div>
        <div className="callout-content">
          <p>
            Press <kbd>⌘K</kbd> (or <kbd>Ctrl+K</kbd>) anywhere to search. Press{" "}
            <kbd>?</kbd> for all keyboard shortcuts. Hover any internal link to
            preview the target note.
          </p>
        </div>
      </div>

      {lastUpdated && (
        <p className="text-muted-foreground text-sm">
          {noteCount} notes currently growing · last tended {lastUpdated}.
        </p>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Not found
// ----------------------------------------------------------------------------
export function NotFoundView({ slug }: { slug: string }) {
  return (
    <div className="garden-fade-in mx-auto max-w-lg py-16 text-center">
      <FileX className="mx-auto h-12 w-12 text-muted-foreground/40" />
      <h1 className="mt-4 font-serif text-3xl font-semibold text-heading">
        This note hasn&apos;t sprouted
      </h1>
      <p className="mt-3 text-muted-foreground">
        There&apos;s no published note at{" "}
        <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-sm">
          {slug}
        </code>
        . It may be a draft, or the link may be broken.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <GardenLink
          href="/"
          className="inline-flex items-center gap-2 rounded-md bg-garden px-4 py-2 text-sm font-medium text-garden-foreground"
        >
          <Sprout className="h-4 w-4" /> Back to the garden
        </GardenLink>
        <GardenLink
          href="/?view=index"
          className="inline-flex items-center gap-2 rounded-md border border-border bg-surface/60 px-4 py-2 text-sm font-medium text-foreground hover:border-garden/40"
        >
          Browse the index
        </GardenLink>
      </div>
    </div>
  );
}
