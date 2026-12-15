"use client";

import { GardenLink } from "./vault-link";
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
} from "lucide-react";
import type { NoteSummary, TagInfo, GraphData, SeriesEntry } from "@/lib/notes";
import { NoteCard } from "./note-card";
import { formatDate } from "./note-card";

// ----------------------------------------------------------------------------
// Tag view — notes with a specific tag
// ----------------------------------------------------------------------------
export function TagView({ tag, notes }: { tag: string; notes: NoteSummary[] }) {
  return (
    <div className="garden-fade-in mx-auto max-w-5xl">
      <header className="mb-8 border-b border-border pb-6">
        <nav className="mb-2 text-sm text-muted-foreground">
          <GardenLink href="/" className="hover:text-garden">
            ← home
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
          Ordered reading paths through the vault — start at part 1 and follow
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
// Colophon — how the vault is built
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
        How this vault is built and published.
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
        This vault is built on <strong>Next.js 16</strong> with the App Router,{" "}
        <strong>TypeScript</strong>, and <strong>Tailwind CSS</strong>. Notes
        live in an <strong>Obsidian</strong> vault as plain Markdown files and
        are rendered with a custom Obsidian-flavored Markdown engine —
        supporting wikilinks, callouts, embeds, math (KaTeX), Mermaid diagrams,
        and Shiki syntax highlighting.
      </p>

      <h2>The publish flow</h2>
      <p>
        Every note carries YAML frontmatter. A note is published to the site
        only when its frontmatter sets <code>visibility: public</code> (or omits
        it). Any note marked <code>visibility: private</code> stays private in
        the vault and is excluded from static output and git.
      </p>
      <pre>
        <code>{`---
title: "My Note"
description: "A short summary."
visibility: public
date: 2026-12-15
tags: [essay, thinking]
---

The body of the note…`}</code>
      </pre>
      <p>
        From the terminal, a single command scans the vault, renders every
        public note to HTML, computes backlinks and the graph, copies assets,
        and generates static JSON payloads:
      </p>
      <pre>
        <code>{`$ bun run publish        # publish all public notes
$ bun run publish:watch  # auto re-publish on save
$ bun run dev            # preview at localhost:3000`}</code>
      </pre>

      <h2>Features</h2>
      <ul>
        <li>
          <strong>Obsidian-flavored markdown</strong> — wikilinks{" "}
          <code>[[Note]]</code>, embeds <code>![[Note]]</code>, section
          transclusions <code>![[Note#heading]]</code>, callouts, highlights,
          tags, math, and Mermaid diagrams.
        </li>
        <li>
          <strong>Clean path URLs</strong> — notes resolve at{" "}
          <code>/Folder/note</code> with an Obsidian-style folder explorer,
          serial-ordered subfolders, and active-note highlighting.
        </li>
        <li>
          <strong>Interactive graph</strong> — force-directed knowledge graph
          with pan, zoom, drag, hover focus, and click-to-navigate.
        </li>
        <li>
          <strong>On this page &amp; Links to this page</strong> — sticky
          heading outline in the right sidebar and automatic backlinks with
          hover-popover previews.
        </li>
        <li>
          <strong>Command palette</strong> — <kbd>⌘K</kbd> full-text search
          with keyboard navigation.
        </li>
        <li>
          <strong>Release History</strong> — view feature updates and release logs at{" "}
          <GardenLink href="/?view=changelog" className="text-garden underline font-medium">Changelog</GardenLink>.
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
          <strong>Dark / light theme</strong> — dark by default, toggleable from
          the sidebar.
        </li>
      </ul>

      <h2>The design</h2>
      <p>
        A dark-first, distraction-free reading layout inspired by Obsidian
        Publish — deep charcoal surfaces paired with a subtle violet accent,
        clean sans-serif typography, and IBM Plex Mono for code and metadata.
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
          {noteCount} published notes · last updated {lastUpdated}.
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
          <Sprout className="h-4 w-4" /> Back to the vault
        </GardenLink>
      </div>
    </div>
  );
}
