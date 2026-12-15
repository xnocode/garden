"use client";

import React, { useState, useMemo } from "react";
import type { BookItem } from "@/lib/notes";
import { BookReaderModal } from "./book-reader-modal";
import { parseCloudUrl } from "@/lib/cloud-pdf";
import { Search, BookOpen, ArrowUpRight } from "lucide-react";

interface BooksGalleryProps {
  books: BookItem[];
  description?: string;
}

export function BooksGallery({ books, description }: BooksGalleryProps) {
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return books;
    return books.filter((b) => {
      const titleMatch = b.title.toLowerCase().includes(q);
      const descMatch = (b.description || "").toLowerCase().includes(q);
      const authorMatch = (b.author || "").toLowerCase().includes(q);
      const categoryMatch = (b.category || "").toLowerCase().includes(q);
      const tagMatch = b.tags?.some((t) => t.toLowerCase().includes(q));
      return titleMatch || descMatch || authorMatch || categoryMatch || tagMatch;
    });
  }, [books, searchQuery]);

  return (
    <section className="max-w-[72ch] space-y-6">
      {description && (
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}

      {/* Search & count bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <span className="text-xs font-medium text-muted-foreground">
          {filteredBooks.length} {filteredBooks.length === 1 ? "notebook" : "notebooks"}
        </span>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter notebooks…"
            className="w-full rounded-md border border-border bg-surface/50 py-1.5 pl-8 pr-7 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-garden/60 focus:bg-surface focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Clean list/grid */}
      {filteredBooks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <BookOpen className="mx-auto h-7 w-7 text-muted-foreground/40" />
          <p className="mt-2.5 text-sm font-medium text-foreground">
            No notebooks found
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try a different search term.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredBooks.map((book, idx) => {
            const key = `${book.title}-${idx}`;
            const hasCover = Boolean(book.cover && !failedImages[key]);
            const cloudInfo = parseCloudUrl(book.link);
            const metaParts = [
              book.category,
              book.pages,
              cloudInfo?.providerName,
            ].filter(Boolean);

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedBook(book)}
                className="group flex w-full items-start gap-4 rounded-lg border border-border bg-surface/25 p-3.5 text-left transition-colors hover:border-garden/50 hover:bg-surface/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-garden"
              >
                {/* Compact cover thumbnail */}
                <div
                  className="relative h-20 w-14 flex-shrink-0 overflow-hidden rounded-md border border-border/80 bg-surface-2"
                  style={
                    !hasCover && book.color
                      ? { backgroundColor: book.color }
                      : undefined
                  }
                >
                  {hasCover ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={book.cover}
                      alt={book.title}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [key]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <BookOpen className="h-5 w-5 text-white/80" />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[15px] font-semibold leading-snug text-foreground transition-colors group-hover:text-garden">
                      {book.title}
                    </h3>
                    <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-garden" />
                  </div>
                  {book.description && (
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                      {book.description}
                    </p>
                  )}
                  {metaParts.length > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground/75">
                      {metaParts.join(" · ")}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <BookReaderModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
      />
    </section>
  );
}
