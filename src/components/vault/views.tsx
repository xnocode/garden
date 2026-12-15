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
import type { NoteSummary, TagInfo, GraphData } from "@/lib/notes";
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
