"use client";

import { GardenLink } from "./vault-link";
import { pathToNoteHref } from "@/lib/note-href";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import { ChevronRight } from "lucide-react";
import type { ExplorerNode } from "@/lib/notes";

// --- Expanded-folders store backed by localStorage (collapsed by default, like docs.obsidian.md) ---
const EXPANDED_KEY = "vault-explorer-expanded";
let expandedSet: Set<string> = new Set();
let initialized = false;
const listeners = new Set<() => void>();

function ensureInit() {
  if (initialized) return;
  initialized = true;
  try {
    const raw = localStorage.getItem(EXPANDED_KEY);
    if (raw) expandedSet = new Set(JSON.parse(raw));
  } catch {
    /* ignore */
  }
}

function persist() {
  try {
    localStorage.setItem(EXPANDED_KEY, JSON.stringify([...expandedSet]));
  } catch {
    /* ignore */
  }
}

function subscribe(cb: () => void) {
  ensureInit();
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function getSnapshot(): Set<string> {
  ensureInit();
  return expandedSet;
}
function getServerSnapshot(): Set<string> {
  return EMPTY_SET;
}
const EMPTY_SET: Set<string> = new Set();

function toggleFolder(path: string, currentlyOpen: boolean) {
  const next = new Set(expandedSet);
  if (currentlyOpen) next.delete(path);
  else next.add(path);
  expandedSet = next;
  persist();
  listeners.forEach((l) => l());
}

/** Find the active note's slug from ?p= or a clean pathname. */
function findSlugByPath(nodes: ExplorerNode[], pathname: string): string | null {
  if (!pathname || pathname === "/") return null;
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    /* keep raw */
  }
  const clean = decoded.replace(/^\/+|\/+$/g, "");
  if (!clean) return null;
  for (const n of nodes) {
    if (n.type === "file" && n.slug) {
      const noExt = n.path.replace(/\.md$/i, "");
      if (noExt === clean || n.slug === clean) return n.slug;
    }
    if (n.type === "folder" && n.children) {
      const found = findSlugByPath(n.children, pathname);
      if (found) return found;
    }
  }
  return null;
}

/** Collect ancestor folder paths for the currently active note slug. */
function findAncestorPaths(
  nodes: ExplorerNode[],
  targetSlug: string | null,
  ancestors: string[] = []
): string[] | null {
  if (!targetSlug) return null;
  for (const n of nodes) {
    if (n.type === "file" && n.slug === targetSlug) {
      return ancestors;
    }
    if (n.type === "folder" && n.children) {
      const found = findAncestorPaths(n.children, targetSlug, [...ancestors, n.path]);
      if (found) return found;
    }
  }
  return null;
}

// --- Tree node ---
function TreeNode({
  node,
  depth,
  currentSlug,
  activeAncestors,
}: {
  node: ExplorerNode;
  depth: number;
  currentSlug: string | null;
  activeAncestors: Set<string>;
}) {
  const expanded = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isOpen = expanded.has(node.path) || activeAncestors.has(node.path);

  if (node.type === "file") {
    const isActive = currentSlug === node.slug;
    return (
      <GardenLink
        href={pathToNoteHref(node.path)}
        className={`group flex items-start py-1 pr-2 text-[13.5px] leading-snug transition-colors ${
          depth > 0 ? "border-l border-border/70" : ""
        } ${
          isActive
            ? "border-l-garden text-garden font-medium"
            : "text-muted-foreground hover:text-foreground"
        }`}
        style={{
          paddingLeft: depth > 0 ? 12 : 8,
          marginLeft: depth > 0 ? depth * 12 : 0,
        }}
      >
        <span className="break-words">{node.name}</span>
      </GardenLink>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => toggleFolder(node.path, isOpen)}
        className="group flex w-full items-start gap-1.5 py-1 pr-2 text-left text-[13.5px] leading-snug text-foreground/90 transition-colors hover:text-heading"
        style={{ paddingLeft: depth * 12 + 4 }}
      >
        <ChevronRight
          className={`mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/70 transition-transform ${
            isOpen ? "rotate-90" : ""
          }`}
        />
        <span className="font-medium break-words">{node.name}</span>
      </button>
      {isOpen && (
        <div>
          {node.children?.map((child, i) => (
            <TreeNode
              key={`${child.path}-${i}`}
              node={child}
              depth={depth + 1}
              currentSlug={currentSlug}
              activeAncestors={activeAncestors}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function Explorer({ tree }: { tree: ExplorerNode[] }) {
  const sp = useSearchParams();
  const pathname = usePathname();
  const currentSlug = useMemo(
    () => sp.get("p") ?? findSlugByPath(tree, pathname),
    [sp, tree, pathname]
  );

  const activeAncestors = useMemo(
    () => new Set(findAncestorPaths(tree, currentSlug) ?? []),
    [tree, currentSlug]
  );

  return (
    <div className="flex h-full flex-col">
      <div className="styled-scroll flex-1 overflow-y-auto px-3 py-1">
        {tree.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-muted-foreground">
            No notes yet
          </p>
        ) : (
          tree.map((node, i) => (
            <TreeNode
              key={`${node.path}-${i}`}
              node={node}
              depth={0}
              currentSlug={currentSlug}
              activeAncestors={activeAncestors}
            />
          ))
        )}
      </div>
    </div>
  );
}
