"use client";

import { useEffect, useRef, useState, useLayoutEffect, useMemo, useCallback } from "react";
import { GardenLink, navigate } from "./garden-link";
import {
  Calendar,
  Clock,
  FileText,
  Hash,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Share2,
  Shuffle,
  Link2,
  Check,
  Printer,
  CornerDownRight,
  User,
  RotateCcw,
  Lock,
} from "lucide-react";
import { AdBanner } from "../../ads/AdBanner";
import type { NoteDetail, GraphData } from "@/lib/notes";
import { TableOfContents, extractToc } from "./table-of-contents";
import { LocalGraph } from "./local-graph";
import { Backlinks } from "./backlinks";
import { RelatedNotes } from "./related-notes";
import { useRecordVisit } from "./reading-history";
import { CodeBlockRunner } from "./code-block-runner";
import { useSession } from "next-auth/react";
import { NoteGatekeeper } from "./note-gatekeeper";
import { CommentsSection } from "./comments-section";
import { BooksGallery } from "./books-gallery";
import { fetchNoteDetail } from "./private-note-loader";
import { useUIStore } from "@/lib/ui-store";


interface PreviewData {
  title: string;
  description: string | null;
  html?: string;
  hash?: string;
  tags: string[];
  wordCount: number;
}

/** Strip a leading <h1>…</h1> from rendered HTML (title shown separately). */
function stripLeadingH1(html: string, title: string): string {
  const trimmed = html.trimStart();
  const m = trimmed.match(/^<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (!m) return html;
  let innerText = m[1];
  let prev = "";
  while (innerText !== prev) {
    prev = innerText;
    innerText = innerText.replace(/<[^>]+>/g, "");
  }
  innerText = innerText.trim();
  // Only strip if it matches the title (case-insensitive) or is short
  if (
    innerText.toLowerCase() === title.toLowerCase() ||
    innerText.length < 80
  ) {
    return trimmed.slice(m[0].length).trimStart();
  }
  return html;
}

const MERMAID_CDN =
  "https://cdn.jsdelivr.net/npm/mermaid@11.16.0/dist/mermaid.min.js";

let mermaidPromise: Promise<any> | null = null;

/** Load mermaid once per session from CDN (bundler-agnostic). */
function loadMermaidFromCDN(): Promise<any> {
  if (mermaidPromise) return mermaidPromise;
  mermaidPromise = new Promise((resolve, reject) => {
    const w = window as any;
    if (w.mermaid) return resolve(w.mermaid);
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-mermaid-cdn]`
    );
    const script = existing ?? document.createElement("script");
    script.src = MERMAID_CDN;
    script.async = true;
    script.dataset.mermaidCdn = "1";
    script.onload = () =>
      w.mermaid ? resolve(w.mermaid) : reject(new Error("mermaid global missing"));
    script.onerror = () => {
      mermaidPromise = null; // allow retry on next note
      reject(new Error("failed to load mermaid from CDN"));
    };
    if (!existing) document.head.appendChild(script);
  });
  return mermaidPromise;
}

export function NoteView({ note, graph }: { note: NoteDetail; graph?: GraphData }) {
  const { data: session, status: sessionStatus } = useSession();
  const readerMode = useUIStore((s) => s.readerMode);
  const [copied, setCopied] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    x: number;
    y: number;
    data: PreviewData | null;
  } | null>(null);
  const previewTimer = useRef<NodeJS.Timeout | null>(null);
  const hoverSlug = useRef<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [loadingRandom, setLoadingRandom] = useState(false);

  const userRole = (session?.user as any)?.role || "guest";
  const isAdmin = userRole === "admin";
  const isMember = userRole === "member" || isAdmin;

  const noteVisibility = (note.visibility || "public") as "public" | "members" | "private";
  // While the session is loading, never lock — avoid false gatekeeper flash.
  // Once status is 'authenticated' or 'unauthenticated', evaluate access correctly.
  const isLocked =
    sessionStatus !== "loading" &&
    (
      (noteVisibility === "members" && !isMember) ||
      (noteVisibility === "private" && !isAdmin)
    );

  const html = stripLeadingH1(note.html, note.title);
  const tocItems = useMemo(() => extractToc(note.html), [note.html]);

  // Record this visit in the reading history (localStorage).
  useRecordVisit(note.slug, note.title);

  // --- Note action bar handlers ---
  const copyLink = useCallback(async () => {
    const url = `${window.location.origin}/?p=${encodeURIComponent(note.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied("link");
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* ignore */
    }
  }, [note.slug]);

  const shareNote = useCallback(async () => {
    const url = `${window.location.origin}/?p=${encodeURIComponent(note.slug)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: note.title,
          text: note.description ?? "",
          url,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(url);
        setCopied("share");
        setTimeout(() => setCopied(null), 1500);
      } catch {
        /* ignore */
      }
    }
  }, [note.slug, note.title, note.description]);

  const randomNote = useCallback(async () => {
    setLoadingRandom(true);
    try {
      const res = await fetch(`/api/random?except=${encodeURIComponent(note.slug)}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.slug) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        navigate(`/?p=${encodeURIComponent(data.slug)}`);
      }
    } catch {
      /* ignore */
    } finally {
      setLoadingRandom(false);
    }
  }, [note.slug]);

  const printNote = useCallback(() => {
    window.print();
  }, []);

  // --- After HTML is injected: wire up mermaid, copy buttons, callouts ---
  useLayoutEffect(() => {
    const root = contentRef.current;
    if (!root) return;

    // 1. Callout collapse toggling
    const calloutTitles = root.querySelectorAll(
      ".callout.collapsible > .callout-title"
    );
    const calloutHandlers: Array<() => void> = [];
    calloutTitles.forEach((titleEl) => {
      const handler = (e: Event) => {
        e.preventDefault();
        const callout = (titleEl as HTMLElement).closest(".callout");
        callout?.classList.toggle("is-collapsed");
      };
      titleEl.addEventListener("click", handler);
      calloutHandlers.push(() => titleEl.removeEventListener("click", handler));
    });

    // 2. Copy buttons on code blocks
    const pres = root.querySelectorAll("pre");
    const copyHandlers: Array<() => void> = [];
    pres.forEach((pre) => {
      if (pre.querySelector(".copy-btn")) return;
      const btn = document.createElement("button");
      btn.className = "copy-btn";
      btn.setAttribute(
        "aria-label",
        "Copy code"
      );
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
      btn.style.cssText =
        "background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#d8d8db;padding:4px;border-radius:5px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;";
      const handler = async () => {
        const code = pre.querySelector("code");
        const text = code?.textContent ?? "";
        try {
          await navigator.clipboard.writeText(text);
          btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
          btn.style.color = "#84a59d";
          setTimeout(() => {
            btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
            btn.style.color = "#d8d8db";
          }, 1500);
        } catch {
          /* ignore */
        }
      };
      btn.addEventListener("click", handler);
      copyHandlers.push(() => btn.removeEventListener("click", handler));
      pre.appendChild(btn);
    });

    // 3. Mermaid rendering (isolated per diagram with fallback handling)
    // NOTE: loaded via CDN <script> instead of `import("mermaid")` — Turbopack
    // hangs on dynamic package import without fetching chunks.
    const mermaidDivs = root.querySelectorAll(".mermaid");
    if (mermaidDivs.length > 0) {
      loadMermaidFromCDN()
        .then((mermaid) => {
          const isDark =
            document.documentElement.classList.contains("dark") ||
            !document.documentElement.classList.contains("light");

          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "loose",
            theme: isDark ? "dark" : "default",
            themeVariables: isDark
              ? {
                  background: "#0a0a0c",
                  primaryColor: "#84a59d",
                  primaryTextColor: "#e8e8ea",
                  primaryBorderColor: "#84a59d",
                  lineColor: "#84a59d",
                  secondaryColor: "#161619",
                  tertiaryColor: "#101013",
                  fontFamily: "var(--font-mono)",
                }
              : {
                  background: "#ffffff",
                  primaryColor: "#4a7c6f",
                  primaryTextColor: "#1a1a1e",
                  primaryBorderColor: "#4a7c6f",
                  lineColor: "#4a7c6f",
                  secondaryColor: "#f4f4f6",
                  tertiaryColor: "#eaebee",
                  fontFamily: "var(--font-mono)",
                },
          });

          // Re-query live unprocessed nodes
          const liveDivs = Array.from(
            root.querySelectorAll(".mermaid:not([data-processed])")
          ) as HTMLElement[];
          if (liveDivs.length === 0) return;

          // Double defense: normalize unicode spaces directly on DOM nodes
          liveDivs.forEach((el) => {
            if (el.textContent) {
              el.textContent = el.textContent
                .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, " ")
                .replace(/[\u200b\u200c\u200d\u200e\u200f\ufeff]/g, "")
                .trim();
            }
          });

          // Render each diagram individually so one broken diagram never breaks others
          Promise.allSettled(
            liveDivs.map((div) =>
              mermaid.run({
                nodes: [div],
                suppressErrors: true,
              })
            )
          ).catch((err: unknown) =>
            console.error("mermaid rendering error:", err)
          );
        })
        .catch((err: unknown) => console.error("mermaid load failed:", err));
    }

    // 4. Heading copy-link buttons (h2/h3/h4 with ids)
    const headingEls = root.querySelectorAll(
      "h2[id], h3[id], h4[id]"
    ) as NodeListOf<HTMLHeadingElement>;
    const headingHandlers: Array<() => void> = [];
    const LINK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
    const CHECK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
    headingEls.forEach((h) => {
      // Skip if a copy-link button is already present inside this heading
      if (h.querySelector(".heading-copy-link")) return;
      const btn = document.createElement("button");
      btn.className = "heading-copy-link";
      btn.setAttribute("aria-label", "Copy link to this section");
      btn.innerHTML = LINK_SVG;
      btn.style.cssText =
        "display:inline-flex;align-items:center;justify-content:center;margin-left:0.5rem;padding:2px;border:none;background:transparent;color:var(--muted-foreground);cursor:pointer;opacity:0;transition:opacity 0.15s ease, color 0.15s ease;vertical-align:middle;";
      const handler = async (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        const url = `${window.location.origin}/?p=${encodeURIComponent(
          note.slug
        )}#${h.id}`;
        try {
          await navigator.clipboard.writeText(url);
          btn.innerHTML = CHECK_SVG;
          btn.style.color = "var(--garden)";
          setTimeout(() => {
            btn.innerHTML = LINK_SVG;
            btn.style.color = "var(--muted-foreground)";
          }, 1500);
        } catch {
          /* ignore */
        }
      };
      btn.addEventListener("click", handler);
      headingHandlers.push(() => btn.removeEventListener("click", handler));
      // Insert after the existing heading-anchor link if present, else append
      h.appendChild(btn);
    });
    // Make heading-copy-link visible on heading hover (CSS handles via :hover)

    // 5. Interactive persistent checkboxes (localStorage per note)
    const checkboxes = root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    const checkboxHandlers: Array<() => void> = [];
    checkboxes.forEach((cb, idx) => {
      cb.disabled = false;
      const key = `garden-checkbox-${note.slug}-${idx}`;
      try {
        const saved = localStorage.getItem(key);
        if (saved === "true") cb.checked = true;
        else if (saved === "false") cb.checked = false;
      } catch {
        /* ignore */
      }
      const handler = () => {
        try {
          localStorage.setItem(key, cb.checked ? "true" : "false");
        } catch {
          /* ignore */
        }
      };
      cb.addEventListener("change", handler);
      checkboxHandlers.push(() => cb.removeEventListener("change", handler));
    });

    // 6. Collapsible headings (H2 / H3)
    const collapseHandlers: Array<() => void> = [];
    const collapsibleHeadings = root.querySelectorAll<HTMLElement>("h2, h3");
    collapsibleHeadings.forEach((h) => {
      if (h.querySelector(".heading-collapse-btn")) return;
      const level = Number(h.tagName.slice(1));
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "heading-collapse-btn";
      btn.setAttribute("aria-label", "Toggle section");
      btn.setAttribute("aria-expanded", "true");
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;

      const handler = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        const collapsed = btn.classList.toggle("is-collapsed");
        btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
        let sib = h.nextElementSibling as HTMLElement | null;
        while (sib) {
          if (/^H[1-6]$/.test(sib.tagName) && Number(sib.tagName.slice(1)) <= level) {
            break;
          }
          sib.style.display = collapsed ? "none" : "";
          sib = sib.nextElementSibling as HTMLElement | null;
        }
      };
      btn.addEventListener("click", handler);
      collapseHandlers.push(() => btn.removeEventListener("click", handler));
      h.insertBefore(btn, h.firstChild);
    });

    // 7. Custom minimal waveform audio player
    const audioCleanups: Array<() => void> = [];
    const audios = root.querySelectorAll<HTMLAudioElement>("audio.audio-embed");
    const SVG_PLAY = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
    const SVG_PAUSE = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>`;
    const fmtTime = (t: number) => {
      if (!isFinite(t) || t < 0) return "0:00";
      const m = Math.floor(t / 60);
      const s = Math.floor(t % 60);
      return `${m}:${String(s).padStart(2, "0")}`;
    };
    audios.forEach((audio) => {
      if (audio.dataset.customized === "true") return;
      audio.dataset.customized = "true";
      audio.removeAttribute("controls");
      audio.style.display = "none";

      const wrap = document.createElement("div");
      wrap.className = "audio-player";

      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "audio-player-btn";
      playBtn.setAttribute("aria-label", "Play audio");
      playBtn.innerHTML = SVG_PLAY;

      const barsWrap = document.createElement("div");
      barsWrap.className = "audio-player-bars";
      const BAR_COUNT = 36;
      const bars: HTMLSpanElement[] = [];
      for (let i = 0; i < BAR_COUNT; i++) {
        const bar = document.createElement("span");
        bar.className = "audio-player-bar";
        const pct = 28 + Math.round(62 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.55)));
        bar.style.height = `${pct}%`;
        barsWrap.appendChild(bar);
        bars.push(bar);
      }

      const timeEl = document.createElement("span");
      timeEl.className = "audio-player-time";
      timeEl.textContent = "0:00 / 0:00";

      const updateProgress = () => {
        const dur = audio.duration || 0;
        const cur = audio.currentTime || 0;
        timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
        const ratio = dur > 0 ? cur / dur : 0;
        const playedCount = Math.floor(ratio * BAR_COUNT);
        bars.forEach((b, idx) => b.classList.toggle("is-played", idx < playedCount));
      };

      const onToggle = () => {
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
      };
      const onPlay = () => {
        playBtn.innerHTML = SVG_PAUSE;
        playBtn.setAttribute("aria-label", "Pause audio");
      };
      const onPause = () => {
        playBtn.innerHTML = SVG_PLAY;
        playBtn.setAttribute("aria-label", "Play audio");
      };
      const onSeek = (e: MouseEvent) => {
        if (!audio.duration) return;
        const rect = barsWrap.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        audio.currentTime = ratio * audio.duration;
      };

      playBtn.addEventListener("click", onToggle);
      barsWrap.addEventListener("click", onSeek);
      audio.addEventListener("play", onPlay);
      audio.addEventListener("pause", onPause);
      audio.addEventListener("ended", onPause);
      audio.addEventListener("timeupdate", updateProgress);
      audio.addEventListener("loadedmetadata", updateProgress);

      wrap.appendChild(playBtn);
      wrap.appendChild(barsWrap);
      wrap.appendChild(timeEl);
      audio.parentNode?.insertBefore(wrap, audio.nextSibling);

      audioCleanups.push(() => {
        playBtn.removeEventListener("click", onToggle);
        barsWrap.removeEventListener("click", onSeek);
        audio.removeEventListener("play", onPlay);
        audio.removeEventListener("pause", onPause);
        audio.removeEventListener("ended", onPause);
        audio.removeEventListener("timeupdate", updateProgress);
        audio.removeEventListener("loadedmetadata", updateProgress);
        wrap.remove();
        delete audio.dataset.customized;
      });
    });

    return () => {
      calloutHandlers.forEach((fn) => fn());
      copyHandlers.forEach((fn) => fn());
      headingHandlers.forEach((fn) => fn());
      checkboxHandlers.forEach((fn) => fn());
      collapseHandlers.forEach((fn) => fn());
      audioCleanups.forEach((fn) => fn());
    };
  }, [html, note.slug]);

  // --- Internal link click interception + hover popovers ---
  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;
      const href = target.getAttribute("href") ?? "";
      // Internal note links → SPA navigation
      if (href.startsWith("/?p=")) {
        e.preventDefault();
        setPreview(null);
        hoverSlug.current = null;
        const url = new URL(href, window.location.origin);
        const slug = url.searchParams.get("p");
        if (slug) {
          window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
          navigate(`/?p=${encodeURIComponent(slug)}${url.hash}`);
        }
        return;
      }
      // Tag links
      if (href.startsWith("/?tag=")) {
        e.preventDefault();
        const url = new URL(href, window.location.origin);
        const tag = url.searchParams.get("tag");
        if (tag) navigate(`/?tag=${encodeURIComponent(tag)}`);
        return;
      }
      // Heading anchors → smooth scroll
      if (href.startsWith("#")) {
        e.preventDefault();
        const id = href.slice(1);
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          history.replaceState(null, "", `#${id}`);
        }
        return;
      }
      // External links → open in new tab
      if (
        href.startsWith("http") &&
        !href.includes(window.location.hostname)
      ) {
        e.preventDefault();
        window.open(href, "_blank", "noopener,noreferrer");
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a.internal-link");
      if (!target) return;
      const slug = target.getAttribute("data-slug");
      if (!slug || target.getAttribute("data-broken") === "true") return;
      if (hoverSlug.current === slug) return;
      hoverSlug.current = slug;
      if (previewTimer.current) clearTimeout(previewTimer.current);
      previewTimer.current = setTimeout(async () => {
        try {
          const linkedNote = await fetchNoteDetail(slug);
          if (!linkedNote || hoverSlug.current !== slug) return;
          const href = target.getAttribute("href") ?? "";
          const hashIdx = href.indexOf("#");
          const hash = hashIdx !== -1 ? decodeURIComponent(href.slice(hashIdx + 1)) : undefined;
          const rect = target.getBoundingClientRect();
          setPreview({
            data: {
              title: linkedNote.title,
              description: linkedNote.description,
              html: stripLeadingH1(linkedNote.html, linkedNote.title),
              hash,
              tags: linkedNote.tags,
              wordCount: linkedNote.wordCount,
            },
            x: rect.left,
            y: rect.bottom + 8,
          });
        } catch {
          /* ignore */
        }
      }, 320);
    };

    const onMouseOut = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a.internal-link");
      if (!target) return;
      const related = (e as MouseEvent).relatedTarget as HTMLElement | null;
      if (related && target.contains(related)) return;
      hoverSlug.current = null;
      if (previewTimer.current) clearTimeout(previewTimer.current);
      setTimeout(() => setPreview(null), 120);
    };

    root.addEventListener("click", onClick);
    root.addEventListener("mouseover", onMouseOver);
    root.addEventListener("mouseout", onMouseOut);
    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("mouseover", onMouseOver);
      root.removeEventListener("mouseout", onMouseOut);
    };
  }, [html, isLocked]);

  const readingTime = Math.max(1, Math.round(note.wordCount / 220));
  const dateStr = note.publishDate
    ? new Date(note.publishDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const updatedStr = note.updatedAt
    ? new Date(note.updatedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  // Only show updated if it's a different date than published
  const showUpdated = updatedStr && updatedStr !== dateStr;

  return (
    <article className="garden-fade-in">
      {/* Breadcrumb */}
      {note.folder && (
        <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
          <GardenLink href="/" className="hover:text-garden">garden</GardenLink>
          <span className="text-muted-foreground/40">/</span>
          <span className="text-muted-foreground/70">{note.folder}</span>
          <span className="text-muted-foreground/40">/</span>
          <span className="text-foreground/70">{note.slug}</span>
        </nav>
      )}

      {/* Title + meta */}
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-heading leading-tight">
          {note.title}
        </h1>
        {note.description && (
          <p className="mt-3 text-lg text-muted-foreground leading-relaxed">
            {note.description}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          {dateStr && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {dateStr}
            </span>
          )}
          {showUpdated && (
            <span className="inline-flex items-center gap-1.5" title={`Last tended: ${updatedStr}`}>
              <RotateCcw className="h-3 w-3" />
              {updatedStr}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {readingTime} min read
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            {note.wordCount} words
          </span>
          {note.author && (
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {note.author}
            </span>
          )}
          {noteVisibility === "private" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-500 border border-amber-500/20">
              <Lock className="h-3 w-3" />
              Private Note (Author Only)
            </span>
          )}
          {noteVisibility === "members" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-500 border border-emerald-500/20">
              <Lock className="h-3 w-3" />
              Members Only
            </span>
          )}
        </div>
        {note.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {note.tags.map((t) => (
              <GardenLink
                key={t}
                href={`/?tag=${encodeURIComponent(t)}`}
                className="tag-pill"
              >
                <Hash className="h-2.5 w-2.5" />
                {t}
              </GardenLink>
            ))}
          </div>
        )}
        {/* Action bar */}
        <div className="mt-5 flex items-center gap-1.5 border-t border-border/50 pt-4">
          <button
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface/50 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-garden/40 hover:text-foreground"
            title="Copy link"
            aria-label="Copy link to this note"
          >
            {copied === "link" ? (
              <Check className="h-3.5 w-3.5 text-garden" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {copied === "link" ? "Copied!" : "Copy link"}
            </span>
          </button>
          <button
            onClick={shareNote}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface/50 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-garden/40 hover:text-foreground"
            title="Share note"
            aria-label="Share this note"
          >
            {copied === "share" ? (
              <Check className="h-3.5 w-3.5 text-garden" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {copied === "share" ? "Copied!" : "Share"}
            </span>
          </button>
          <button
            onClick={randomNote}
            disabled={loadingRandom}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface/50 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-garden/40 hover:text-foreground disabled:opacity-50"
            title="Open a random note"
            aria-label="Open a random note"
          >
            <Shuffle className={`h-3.5 w-3.5 ${loadingRandom ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Surprise me</span>
          </button>
          <button
            onClick={printNote}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface/50 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-garden/40 hover:text-foreground"
            title="Print / Save as PDF"
            aria-label="Print this note"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </header>

      {/* Content */}
      {isLocked ? (
        <NoteGatekeeper
          visibility={noteVisibility as "members" | "private"}
          noteTitle={note.title}
        />
      ) : (
        <>
          {note.books && note.books.length > 0 && (
            <div className="mb-10 not-prose">
              <BooksGallery books={note.books} />
            </div>
          )}

          <div
            className={
              readerMode
                ? "mx-auto max-w-[72ch]"
                : "grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_220px] gap-8"
            }
          >
            <div className="min-w-0">
              <div
                ref={contentRef}
                id="note-content"
                className="garden-prose max-w-[72ch]"
                dangerouslySetInnerHTML={{ __html: html }}
              />
              <CodeBlockRunner key={note.slug} />
              {/* In-article ad: fluid format Google renders natively inside content */}
              <div className="mt-8">
                <AdBanner slotId="2493782452" format="in-article" />
              </div>
            </div>

            {/* Right rail: Local Graph + TOC */}
            {!readerMode && (
              <aside className="hidden xl:block">
                <div className="sticky top-20">
                  {graph && <LocalGraph graph={graph} currentSlug={note.slug} />}
                  <TableOfContents items={tocItems} />
                </div>
              </aside>
            )}
          </div>

          {/* Prev / Next */}
          <nav className="mt-12 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2">
            {note.prev ? (
              <GardenLink
                href={`/?p=${encodeURIComponent(note.prev.slug)}`}
                className="group flex items-center gap-3 rounded-lg border border-border bg-surface/30 p-4 transition-colors hover:border-garden/40"
              >
                <ChevronLeft className="h-5 w-5 text-muted-foreground group-hover:text-garden" />
                <span className="min-w-0">
                  <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                    Previous
                  </span>
                  <span className="block truncate font-medium text-foreground group-hover:text-garden">
                    {note.prev.title}
                  </span>
                </span>
              </GardenLink>
            ) : (
              <div />
            )}
            {note.next ? (
              <GardenLink
                href={`/?p=${encodeURIComponent(note.next.slug)}`}
                className="group flex items-center justify-end gap-3 rounded-lg border border-border bg-surface/30 p-4 text-right transition-colors hover:border-garden/40"
              >
                <span className="min-w-0">
                  <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                    Next
                  </span>
                  <span className="block truncate font-medium text-foreground group-hover:text-garden">
                    {note.next.title}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-garden" />
              </GardenLink>
            ) : (
              <div />
            )}
          </nav>

          {/* Related notes */}
          {note.related.length > 0 && (
            <div className="mt-8">
              <RelatedNotes notes={note.related} />
            </div>
          )}

          {/* Backlinks */}
          {note.backlinks.length > 0 && (
            <div className="mt-8">
              <Backlinks backlinks={note.backlinks} currentSlug={note.slug} />
            </div>
          )}

          {/* Auto-format ad between backlinks and comments */}
          <div className="mt-8">
            <AdBanner slotId="5327787791" format="auto" />
          </div>

          {/* Native In-House Discussion / Comments Section */}
          <div className="mt-8">
            <CommentsSection noteSlug={note.slug} />
          </div>
        </>
      )}

      {/* Stats footer */}
      <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 bg-surface/20 px-4 py-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3 w-3" />
            {note.wordCount} words
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3 w-3" />
            {readingTime} min read
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Link2 className="h-3 w-3" />
            {note.links.length} outgoing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CornerDownRight className="h-3 w-3" />
            {note.backlinks.length} backlinks
          </span>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground/50">
          {note.path}
        </span>
      </footer>

      {/* Rich HTML Hover popover */}
      {preview && preview.data && (
        <div
          className="popover-card fixed z-50 w-80 sm:w-96 p-4 shadow-2xl"
          style={{
            left: Math.max(12, Math.min(preview.x, window.innerWidth - 400)),
            top: Math.min(preview.y, window.innerHeight - 280),
          }}
          onMouseEnter={() => {
            if (previewTimer.current) clearTimeout(previewTimer.current);
          }}
          onMouseLeave={() => setPreview(null)}
        >
          <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2">
            <h4 className="font-serif text-sm font-semibold text-heading leading-snug">
              {preview.data.title}
            </h4>
            <span className="flex-shrink-0 font-mono text-[10px] text-muted-foreground/60">
              {preview.data.wordCount}w
            </span>
          </div>
          {preview.data.html ? (
            <div
              ref={(el) => {
                if (el && preview.data?.hash) {
                  const target = el.querySelector(`[id="${CSS.escape(preview.data.hash)}"]`) as HTMLElement | null;
                  if (target) el.scrollTop = Math.max(0, target.offsetTop - 8);
                }
              }}
              className="garden-prose styled-scroll mt-2 max-h-52 overflow-y-auto pr-1 text-xs leading-relaxed"
              dangerouslySetInnerHTML={{ __html: preview.data.html }}
            />
          ) : (
            preview.data.description && (
              <p className="mt-2 text-xs text-muted-foreground line-clamp-3">
                {preview.data.description}
              </p>
            )
          )}
          {preview.data.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1 border-t border-border/50 pt-2">
              {preview.data.tags.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-0.5 rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] font-mono text-garden/80"
                >
                  <Hash className="h-2 w-2" />
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
