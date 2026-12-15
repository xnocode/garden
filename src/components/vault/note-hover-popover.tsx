"use client";

import { useEffect, useRef, useState } from "react";
import { Link2 } from "lucide-react";
import { GardenLink, navigate } from "./vault-link";
import { fetchNoteDetail } from "./note-loader";
import { pathToNoteHref } from "@/lib/note-href";

interface PopoverState {
  slug: string;
  href: string;
  title: string;
  description: string | null;
  html: string;
  hash?: string;
  left: number;
  top?: number;
  bottom?: number;
}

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
  if (innerText.toLowerCase() === title.toLowerCase() || innerText.length < 80) {
    return trimmed.slice(m[0].length).trimStart();
  }
  return html;
}

function extractSlugFromLink(el: HTMLElement): { slug: string; hash?: string } | null {
  if (el.getAttribute("data-broken") === "true") return null;
  const href = el.getAttribute("href") ?? "";
  const hashIdx = href.indexOf("#");
  const hash = hashIdx !== -1 ? decodeURIComponent(href.slice(hashIdx + 1)) : undefined;

  const dataSlug = el.getAttribute("data-slug");
  if (dataSlug) return { slug: dataSlug, hash };

  if (href.startsWith("/?p=")) {
    const queryPart = hashIdx !== -1 ? href.slice(0, hashIdx) : href;
    const params = new URLSearchParams(queryPart.slice(2));
    const p = params.get("p");
    if (p) return { slug: p, hash };
  }

  if (
    href.startsWith("/") &&
    !href.startsWith("//") &&
    !href.startsWith("/?") &&
    !href.startsWith("/api/") &&
    !href.startsWith("/content-assets/")
  ) {
    const pathPart = (hashIdx !== -1 ? href.slice(0, hashIdx) : href).replace(/^\/+|\/+$/g, "");
    const lastSeg = pathPart.split("/").pop();
    if (lastSeg) return { slug: decodeURIComponent(lastSeg), hash };
  }
  return null;
}

/**
 * Obsidian Publish-style hover preview popover for all internal note links
 * inside `.garden-prose` (both Home and Note pages).
 */
export function NoteHoverPopover() {
  const [popover, setPopover] = useState<PopoverState | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const activeSlugRef = useRef<string | null>(null);
  const popoverElRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        '.garden-prose a.internal-link, .garden-prose a[href^="/"], .backlinks a.internal-link'
      ) as HTMLElement | null;
      if (!target) return;
      // Ignore links inside the popover itself unless user hovers them intentionally? Keep simple: ignore inside popover
      if (popoverElRef.current?.contains(target)) return;

      const parsed = extractSlugFromLink(target);
      if (!parsed) return;

      if (timerRef.current) clearTimeout(timerRef.current);
      if (activeSlugRef.current === parsed.slug && popover) return;

      activeSlugRef.current = parsed.slug;
      timerRef.current = setTimeout(async () => {
        try {
          const linkedNote = await fetchNoteDetail(parsed.slug);
          if (!linkedNote || activeSlugRef.current !== parsed.slug) return;
          const rect = target.getBoundingClientRect();
          const popoverWidth = Math.min(450, window.innerWidth * 0.9);
          const left = Math.max(12, Math.min(rect.left, window.innerWidth - popoverWidth - 12));
          const spaceBelow = window.innerHeight - rect.bottom;
          const openAbove = spaceBelow < 320 && rect.top > spaceBelow;

          setPopover({
            slug: linkedNote.slug,
            href: pathToNoteHref(linkedNote.path, parsed.hash),
            title: linkedNote.title,
            description: linkedNote.description,
            html: stripLeadingH1(linkedNote.html, linkedNote.title),
            hash: parsed.hash,
            left,
            ...(openAbove
              ? { bottom: Math.max(12, window.innerHeight - rect.top + 4) }
              : { top: Math.max(12, rect.bottom + 4) }),
          });
        } catch {
          /* ignore */
        }
      }, 280);
    };

    const onMouseOut = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        '.garden-prose a.internal-link, .garden-prose a[href^="/"], .backlinks a.internal-link'
      ) as HTMLElement | null;
      if (!target) return;
      const related = e.relatedTarget as HTMLElement | null;
      if (related && (target.contains(related) || popoverElRef.current?.contains(related))) {
        return;
      }
      activeSlugRef.current = null;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setPopover(null), 240);
    };

    document.addEventListener("mouseover", onMouseOver);
    document.addEventListener("mouseout", onMouseOut);
    return () => {
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [popover]);

  if (!popover) return null;

  return (
    <div
      ref={popoverElRef}
      className="fixed z-50 hidden w-[450px] max-w-[90vw] overflow-hidden rounded-lg border border-border bg-card shadow-2xl md:block"
      style={{
        left: popover.left,
        ...(popover.top !== undefined ? { top: popover.top } : {}),
        ...(popover.bottom !== undefined ? { bottom: popover.bottom } : {}),
      }}
      onMouseEnter={() => {
        if (timerRef.current) clearTimeout(timerRef.current);
      }}
      onMouseLeave={() => {
        if (timerRef.current) clearTimeout(timerRef.current);
        activeSlugRef.current = null;
        setPopover(null);
      }}
    >
      <GardenLink
        href={popover.href}
        onClick={() => setPopover(null)}
        title={`Open ${popover.title}`}
        aria-label={`Open ${popover.title}`}
        className="absolute right-2.5 top-2.5 z-10 inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground/70 transition-colors hover:bg-surface-2 hover:text-foreground"
      >
        <Link2 className="h-3.5 w-3.5" />
      </GardenLink>

      <div
        ref={(el) => {
          if (el && popover.hash) {
            const target = el.querySelector(`[id="${CSS.escape(popover.hash)}"]`) as HTMLElement | null;
            if (target) el.scrollTop = Math.max(0, target.offsetTop - 12);
          }
        }}
        onClick={(e) => {
          const link = (e.target as HTMLElement).closest("a.internal-link");
          if (!link) return;
          const slug = link.getAttribute("data-slug");
          if (!slug || link.getAttribute("data-broken") === "true") return;
          e.preventDefault();
          setPopover(null);
          navigate(link.getAttribute("href") ?? `/?p=${encodeURIComponent(slug)}`);
        }}
        className="styled-scroll max-h-[400px] overflow-y-auto px-5 py-4"
      >
        <h4 className="pr-7 font-serif text-base font-bold text-heading leading-snug">
          {popover.title}
        </h4>
        {popover.html ? (
          <div
            className="garden-prose mt-3 text-[13.5px] leading-relaxed"
            dangerouslySetInnerHTML={{ __html: popover.html }}
          />
        ) : (
          popover.description && (
            <p className="mt-2 text-[13.5px] text-muted-foreground">
              {popover.description}
            </p>
          )
        )}
      </div>
    </div>
  );
}
