"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { BookItem } from "@/lib/notes";
import { parseCloudUrl } from "@/lib/cloud-pdf";
import {
  X,
  BookOpen,
  FileText,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Cloud,
  Download,
  Tag,
  ArrowUpRight,
  RefreshCw,
  Eye,
  Sparkles,
  ExternalLink,
} from "lucide-react";

interface BookReaderModalProps {
  book: BookItem | null;
  onClose: () => void;
}

export function BookReaderModal({ book, onClose }: BookReaderModalProps) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [coverError, setCoverError] = useState(false);
  const [activeTab, setActiveTab] = useState<"reader" | "details">("reader");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Defer iframe mounting slightly so modal transition opens instantly with 0 lag
  useEffect(() => {
    if (book) {
      setIframeLoaded(false);
      setCoverError(false);
      setIframeReady(false);
      setIframeKey((k) => k + 1);
      const timer = setTimeout(() => {
        setIframeReady(true);
      }, 60);
      return () => clearTimeout(timer);
    } else {
      setIframeReady(false);
    }
  }, [book]);

  // Close on Escape & Lock body scroll
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (book) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [book, onClose]);

  if (!mounted || !book) return null;

  const cloud = parseCloudUrl(book.link);
  const directLink = cloud.directPdfUrl || book.link;
  const hasValidCover = Boolean(book.cover && !coverError);
  const coverBg = book.color || "#363a3e";

  const copyCloudLink = async () => {
    try {
      await navigator.clipboard.writeText(book.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const openDirectLink = () => {
    if (directLink) {
      window.open(directLink, "_blank", "noopener,noreferrer");
    }
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150 transform-gpu"
    >
      {/* Backdrop click to close */}
      <div
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card Container */}
      <div
        className={`relative z-10 w-full bg-background border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-200 transform-gpu ${
          isFullscreen
            ? "h-[98vh] max-w-[98vw]"
            : "h-[88vh] max-h-[850px] max-w-6xl"
        }`}
      >
        {/* ── MODAL HEADER BAR ─────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-border bg-surface/95 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-4">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-garden/10 text-garden border border-garden/30 shrink-0 shadow-xs">
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="font-serif text-base sm:text-lg font-semibold text-heading truncate">
                {book.title}
              </h2>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {book.author && <span>{book.author}</span>}
                {book.category && (
                  <>
                    <span className="opacity-40">·</span>
                    <span className="font-mono text-garden">{book.category}</span>
                  </>
                )}
                {book.pages && (
                  <>
                    <span className="opacity-40">·</span>
                    <span className="font-mono text-[11px]">{book.pages}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile View Toggle */}
            <div className="flex lg:hidden rounded-lg border border-border bg-surface p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab("reader")}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                  activeTab === "reader"
                    ? "bg-garden text-garden-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                PDF
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                  activeTab === "details"
                    ? "bg-garden text-garden-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Details
              </button>
            </div>

            {/* Copy Link */}
            <button
              type="button"
              onClick={copyCloudLink}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors"
              title="Copy link"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-garden" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            {/* Open Direct Link in New Tab */}
            <button
              type="button"
              onClick={openDirectLink}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface hover:bg-surface-2 text-muted-foreground hover:text-garden hover:border-garden/40 transition-colors"
              title={`Open in ${cloud.providerName}`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </button>

            {/* Direct Download */}
            {cloud.downloadUrl && (
              <a
                href={cloud.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface hover:bg-surface-2 text-muted-foreground hover:text-garden hover:border-garden/40 transition-colors"
                title="Download directly"
              >
                <Download className="h-3.5 w-3.5" />
              </a>
            )}

            {/* Toggle Fullscreen */}
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface hover:bg-destructive/10 hover:border-destructive/30 hover:text-destructive text-muted-foreground transition-colors"
              title="Close modal (Esc)"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ── MODAL BODY: SPLIT VIEW ──────────────────────────────────── */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border overflow-hidden">
          
          {/* ── LEFT PANE: BOOK DETAILS, SYNOPSIS & ARCHIVAL METADATA ──── */}
          <div
            className={`lg:col-span-4 p-5 sm:p-6 overflow-y-auto space-y-6 bg-surface/30 ${
              activeTab === "details" ? "block" : "hidden lg:block"
            }`}
          >
            {/* Realistic Archival Hardcover Book Preview */}
            <div className="relative w-44 sm:w-48 aspect-[3/4.2] mx-auto rounded-r-xl rounded-l-xs overflow-hidden shadow-2xl border border-black/20 dark:border-white/10 flex flex-col transform-gpu transition-all">
              {/* Spine Crease & Shadow */}
              <div className="absolute left-0 top-0 bottom-0 w-3.5 z-20 pointer-events-none bg-gradient-to-r from-black/40 via-black/15 to-transparent border-r border-black/10" />
              {/* Gloss Specular Highlight */}
              <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-tr from-transparent via-white/5 to-white/15 opacity-80" />

              {hasValidCover ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={book.cover!}
                    alt={book.title}
                    referrerPolicy="no-referrer"
                    onError={() => setCoverError(true)}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-black/10 dark:ring-white/10 rounded-r-xl pointer-events-none" />
                </>
              ) : (
                <div
                  className="w-full h-full p-4 flex flex-col justify-between text-white relative select-none"
                  style={{ backgroundColor: coverBg }}
                >
                  {/* Header Title on Spine Cover */}
                  <div className="pt-2 pl-2 z-10">
                    <span className="font-mono text-[9px] uppercase tracking-widest opacity-75 block">
                      {book.category || "Notebook"}
                    </span>
                    <h4 className="font-serif text-sm sm:text-base font-bold leading-snug mt-1.5 line-clamp-3 drop-shadow-sm">
                      {book.title}
                    </h4>
                    {book.author && (
                      <p className="text-[11px] italic opacity-85 mt-1">
                        by {book.author}
                      </p>
                    )}
                  </div>

                  {/* Kraft Belly-Band Wrap */}
                  <div className="relative -mx-4 my-auto py-2.5 px-4 bg-[#e8decb] text-[#2c2419] dark:bg-[#c9b89e] dark:text-[#1e170e] border-y border-black/15 shadow-sm z-10 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider">
                    <span>{book.pages || "Notes"}</span>
                    <span className="opacity-40">·</span>
                    <span className="truncate max-w-[90px]">{book.category || "Manuscript"}</span>
                  </div>

                  {/* Footer Seal */}
                  <div className="flex items-center justify-between text-[9px] font-mono opacity-70 z-10 pl-2">
                    <span>Garden Library</span>
                    <Sparkles className="h-3 w-3" />
                  </div>
                </div>
              )}
            </div>

            {/* Editorial Title & Author Info */}
            <div className="space-y-1.5 pt-1">
              {book.category && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-garden/10 text-garden border border-garden/25 font-mono text-[10px] uppercase tracking-wider font-semibold">
                  {book.category}
                </span>
              )}
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-heading leading-tight tracking-tight">
                {book.title}
              </h3>
            </div>

            {/* Archival Specifications Grid */}
            <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl border border-border/70 bg-surface/50 text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                  Author
                </span>
                <span className="font-medium text-foreground text-xs truncate block">
                  {book.author || "Archival"}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                  Pages
                </span>
                <span className="font-medium text-foreground text-xs font-mono">
                  {book.pages || "Manuscript"}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                  Category
                </span>
                <span className="font-medium text-foreground text-xs truncate block">
                  {book.category || "General"}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                  Storage
                </span>
                <span className="font-medium text-foreground text-xs flex items-center gap-1.5 truncate">
                  <Cloud className="h-3 w-3 text-garden shrink-0" />
                  <span className="truncate">{cloud.providerName}</span>
                </span>
              </div>
            </div>

            {/* About / Description */}
            {book.description && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                  About
                </span>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {book.description}
                </p>
              </div>
            )}

            {/* Tags / Subjects */}
            {book.tags && book.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/40">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/60 mr-0.5">
                  Tags:
                </span>
                {book.tags.map((t) => (
                  <span
                    key={t}
                    className="font-mono text-[11px] text-muted-foreground hover:text-garden transition-colors cursor-default"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT PANE: EMBEDDED PDF READER & CLOUD PREVIEW ───────── */}
          <div
            className={`lg:col-span-8 bg-surface-2 flex flex-col min-h-0 h-full relative ${
              activeTab === "reader" ? "flex" : "hidden lg:flex"
            }`}
          >
            {/* Top Reader Status Bar */}
            <div className="flex items-center justify-between px-4 py-2 bg-surface/70 border-b border-border text-xs text-muted-foreground shrink-0">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <Eye className="h-3.5 w-3.5 text-garden" />
                <span>Document Preview</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIframeLoaded(false);
                  setIframeKey((k) => k + 1);
                }}
                className="hover:text-foreground inline-flex items-center gap-1 text-[11px] transition-colors"
                title="Reload viewer"
              >
                <RefreshCw className="h-3 w-3" />
                Reload
              </button>
            </div>

            {/* Embedded Iframe Reader */}
            {cloud.embedUrl ? (
              <div className="relative w-full h-full flex-1 min-h-0 overflow-hidden">
                {(!iframeLoaded || !iframeReady) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface z-10 transition-opacity duration-200">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-garden border-t-transparent" />
                    <p className="text-xs font-mono text-muted-foreground">
                      Connecting to {cloud.providerName} reader…
                    </p>
                    <button
                      type="button"
                      onClick={openDirectLink}
                      className="mt-1 text-xs text-garden underline font-medium"
                    >
                      Click here to open in {cloud.providerName}
                    </button>
                  </div>
                )}
                {iframeReady && (
                  <iframe
                    key={iframeKey}
                    src={cloud.embedUrl}
                    title={book.title}
                    className={`w-full border-0 ${
                      cloud.provider === "google-drive"
                        ? "-mt-[54px] h-[calc(100%+54px)]"
                        : "h-full"
                    }`}
                    loading="lazy"
                    allow="autoplay; encrypted-media; fullscreen; clipboard-read; clipboard-write;"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
                    onLoad={() => setIframeLoaded(true)}
                  />
                )}
              </div>
            ) : (
              /* Cloud fallback if embed is restricted */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="h-16 w-16 rounded-2xl bg-garden/10 border border-garden/30 text-garden flex items-center justify-center shadow-lg">
                  <Cloud className="h-8 w-8" />
                </div>
                <div className="max-w-md">
                  <h4 className="font-serif text-lg font-semibold text-heading">
                    Document hosted on {cloud.providerName}
                  </h4>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                    This manuscript or notebook is hosted on {cloud.providerName}. Click below to open and view the document directly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openDirectLink}
                  className="inline-flex items-center gap-2 rounded-xl bg-garden px-5 py-2.5 text-sm font-semibold text-garden-foreground hover:bg-garden-hover shadow-md transition-all transform hover:scale-105"
                >
                  <ArrowUpRight className="h-4 w-4" />
                  Open in {cloud.providerName}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
