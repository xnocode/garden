import { NextResponse } from "next/server";
import { listNotes } from "@/lib/notes";

export const dynamic = "force-dynamic";

/**
 * Returns a lightweight index of all published notes (slug, title, description,
 * tags, path, wordCount, publishDate) for client-side Flexsearch indexing.
 */
export async function GET() {
  const notes = await listNotes();
  const baseNotes = notes.map((n) => ({
    slug: n.slug,
    title: n.title,
    description: n.description,
    tags: n.tags,
    path: n.path,
    wordCount: n.wordCount,
    publishDate: n.publishDate,
    visibility: n.visibility,
  }));

  return NextResponse.json({ notes: baseNotes });
}
