import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { listNotes } from "@/lib/notes";

export const dynamic = "force-dynamic";

/**
 * Returns a lightweight index of all notes (slug, title, description, tags,
 * path, wordCount, publishDate) for client-side Flexsearch indexing.
 * Private notes are included only when the requester has an active admin session.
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

  try {
    const session = await getServerSession(authOptions);
    const isAdmin = (session?.user as any)?.role === "admin";
    if (isAdmin) {
      const existingSlugs = new Set(baseNotes.map((n) => n.slug));
      const privateRows = await db.note.findMany({
        where: { visibility: "private" },
        select: {
          slug: true,
          title: true,
          description: true,
          tags: true,
          path: true,
          wordCount: true,
          publishDate: true,
          visibility: true,
        },
      });
      for (const row of privateRows) {
        if (existingSlugs.has(row.slug)) continue;
        let parsedTags: string[] = [];
        try {
          parsedTags = JSON.parse(row.tags || "[]");
        } catch {
          parsedTags = [];
        }
        baseNotes.push({
          slug: row.slug,
          title: row.title,
          description: row.description,
          tags: parsedTags,
          path: row.path,
          wordCount: row.wordCount,
          publishDate: row.publishDate ? row.publishDate.toISOString() : null,
          visibility: "private",
        });
      }
    }
  } catch {
    // Fall back to static index if session/DB unavailable
  }

  return NextResponse.json({ notes: baseNotes });
}
