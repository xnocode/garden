"use client";

import { navigate } from "./garden-link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Sparkles, X, Loader2, ArrowRight, BookOpen, Copy, Check, RotateCcw } from "lucide-react";

const SUGGESTED_PROMPTS = [
  "What Python notes are available?",
  "What is the Zettelkasten method?",
  "Summarize the Digital Garden concept",
  "How does posting work in Vault?",
];

function renderFormattedMarkdown(text: string, onNavigate: (urlOrSlug: string) => void) {
  const parts: (string | React.ReactNode)[] = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    const label = match[1];
    const url = match[2];

    const slugMatch = url.match(/[?&]p=([^&]+)/);
    const target = slugMatch ? slugMatch[1] : url;

    parts.push(
      <button
        key={match.index}
        type="button"
        onClick={() => onNavigate(target)}
        className="inline font-medium text-garden underline underline-offset-4 hover:text-garden/80 transition-colors cursor-pointer text-left"
      >
        {label}
      </button>
    );

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
}

export function AISearchModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<Array<{ title: string; slug: string; tags?: string[] }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!mounted || !isOpen) return null;

  function handleNavigate(urlOrSlug: string) {
    onClose();
    const href = urlOrSlug.startsWith("/") ? urlOrSlug : `/?p=${encodeURIComponent(urlOrSlug)}`;
    navigate(href);
  }

  async function handleSearch(searchQuery: string) {
    const q = searchQuery.trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    setAnswer(null);
    setSources([]);

    try {
      const res = await fetch("/api/ai-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to search notes.");
      }

      setAnswer(data.answer);
      setSources(data.sources || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!answer) return;
    navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleReset() {
    setQuery("");
    setAnswer(null);
    setError(null);
    setSources([]);
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center bg-background/75 px-4 pt-[12vh] backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
        {/* Search Input Header */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch(query);
          }}
          className="flex items-center gap-2.5 border-b border-border px-4 py-3"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-garden" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a question across all published notes…"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
            autoFocus
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-garden px-2.5 text-xs font-medium text-garden-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
            <span>Ask</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-muted-foreground hover:bg-surface hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        {/* Body */}
        <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5">
          {/* Suggested Prompts */}
          {!answer && !loading && !error && (
            <div>
              <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
                Suggested
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setQuery(prompt);
                      handleSearch(prompt);
                    }}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-surface/40 px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:border-garden/40 hover:bg-surface hover:text-foreground"
                  >
                    <span className="line-clamp-1">{prompt}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 opacity-50" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center gap-2.5 py-10 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-garden" />
              <span>Searching notes and writing an answer…</span>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          {/* Answer */}
          {answer && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-garden">
                  <Sparkles className="h-3.5 w-3.5" />
                  Answer
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-surface/60 px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-surface/60 px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {copied ? <Check className="h-3 w-3 text-garden" /> : <Copy className="h-3 w-3" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <div className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                {renderFormattedMarkdown(answer, handleNavigate)}
              </div>

              {sources.length > 0 && (
                <div className="border-t border-border/70 pt-3">
                  <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
                    Sources
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {sources.map((s) => (
                      <button
                        key={s.slug}
                        type="button"
                        onClick={() => handleNavigate(s.slug)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface/60 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-garden/50 hover:text-garden"
                      >
                        <BookOpen className="h-3 w-3 text-garden" />
                        <span>{s.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
