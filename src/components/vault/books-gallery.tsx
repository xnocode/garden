"use client";

import React, { useState, useMemo } from "react";
import type { BookItem } from "@/lib/notes";
import { NotebookCard } from "./notebook-card";
import { BookReaderModal } from "./book-reader-modal";
import { Search, BookOpen } from "lucide-react";

interface BooksGalleryProps {
  books: BookItem[];
  description?: string;
}

export function BooksGallery({ books, description }: BooksGalleryProps) {
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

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
    <section className="max-w-[72ch] space-y-8">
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

      {/* 3D standing notebooks grid */}
      {filteredBooks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <BookOpen className="mx-auto h-7 w-7 text-muted-foreground/40" />
          <p className="mt-2.5 text-sm font-medium text-foreground">
            No notebooks found
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try adjusting your search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-12 justify-items-center pt-4">
          {filteredBooks.map((book, idx) => (
            <NotebookCard
              key={`${book.title}-${idx}`}
              book={book}
              index={idx}
              onClick={() => setSelectedBook(book)}
            />
          ))}
        </div>
      )}

      <BookReaderModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
      />
    </section>
  );
}
