"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { NoteView } from "@/components/garden/note-view";
import { NotFoundView } from "@/components/garden/views";
import type { NoteDetail, GraphData } from "@/lib/notes";

// Shared in-memory cache so revisited notes and hovered links render in 0ms.
const noteCache = new Map<string, NoteDetail>();
const inflight = new Map<string, Promise<NoteDetail | null>>();

export async function fetchNoteDetail(slug: string): Promise<NoteDetail | null> {
  const cached = noteCache.get(slug);
  if (cached) return cached;

  const existing = inflight.get(slug);
  if (existing) return existing;

  const promise = (async () => {
    try {
      // 1. Try pre-built static per-note JSON on CDN (/notes/<slug>.json)
      const staticRes = await fetch(`/notes/${encodeURIComponent(slug)}.json`);
      if (staticRes.ok) {
        const note = (await staticRes.json()) as NoteDetail;
        if (note && note.slug) {
          noteCache.set(slug, note);
          return note;
        }
      }
      // 2. Fallback to API (handles private DB-only notes for admin & uncached notes)
      const apiRes = await fetch(`/api/notes/${encodeURIComponent(slug)}`);
      if (apiRes.ok) {
        const data = await apiRes.json();
        if (data?.note) {
          noteCache.set(slug, data.note);
          return data.note as NoteDetail;
        }
      }
      return null;
    } catch {
      return null;
    } finally {
      inflight.delete(slug);
    }
  })();

  inflight.set(slug, promise);
  return promise;
}

/**
 * Loads a note on demand from /notes/<slug>.json (or /api/notes/<slug> for
 * private notes) with an in-memory cache for instant repeat navigation.
 */
export function PrivateNoteLoader({
  slug,
  graph,
}: {
  slug: string;
  graph?: GraphData;
}) {
  const [note, setNote] = useState<NoteDetail | null>(() => noteCache.get(slug) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const cached = noteCache.get(slug);
    if (cached) {
      setNote(cached);
      setFailed(false);
      return;
    }

    let cancelled = false;
    setNote(null);
    setFailed(false);

    fetchNoteDetail(slug).then((loaded) => {
      if (cancelled) return;
      if (loaded) setNote(loaded);
      else setFailed(true);
    });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (note) return <NoteView note={note} graph={graph} />;
  if (failed) return <NotFoundView slug={slug} />;

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading note…</span>
      </div>
    </div>
  );
}
