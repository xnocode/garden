"use client";

import { GardenLink } from "./garden-link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { ChevronRight, FileText, Folder, FolderOpen, Search, X } from "lucide-react";
import type { ExplorerNode } from "@/lib/notes";

// --- Collapsed-folders store backed by localStorage, hydration-safe ---
const COLLAPSED_KEY = "garden-explorer-collapsed";
let collapsedSet: Set<string> = new Set();
let initialized = false;
const listeners = new Set<() => void>();

function ensureInit() {
  if (initialized) return;
  initialized = true;
  try {
    const raw = localStorage.getItem(COLLAPSED_KEY);
    if (raw) collapsedSet = new Set(JSON.parse(raw));
  } catch {
    /* ignore */
  }
}

function persist() {
  try {
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...collapsedSet]));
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
  return collapsedSet;
}
function getServerSnapshot(): Set<string> {
  return EMPTY_SET;
}
const EMPTY_SET: Set<string> = new Set();

function toggleFolder(path: string) {
  const next = new Set(collapsedSet);
  if (next.has(path)) next.delete(path);
  else next.add(path);
  collapsedSet = next;
  persist();
  listeners.forEach((l) => l());
}

// --- Tree node ---
function TreeNode({
  node,
  depth,
  currentSlug,
}: {
  node: ExplorerNode;
  depth: number;
  currentSlug: string | null;
}) {
  const collapsed = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const isCollapsed = collapsed.has(node.path);

  if (node.type === "file") {
    const isActive = currentSlug === node.slug;
    return (
      <GardenLink
        href={`/?p=${encodeURIComponent(node.slug!)}`}
        className={`group flex items-center gap-1.5 py-1 pr-2 text-[13.5px] transition-colors ${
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
        <span className="truncate">{node.name}</span>
      </GardenLink>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => toggleFolder(node.path)}
        className="group flex w-full items-center gap-1.5 py-1 pr-2 text-[13.5px] text-foreground/90 transition-colors hover:text-heading"
        style={{ paddingLeft: depth * 12 + 4 }}
      >
        <ChevronRight
          className={`h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/70 transition-transform ${
            isCollapsed ? "" : "rotate-90"
          }`}
        />
        <span className="truncate font-medium">{node.name}</span>
      </button>
      {!isCollapsed && (
        <div>
          {node.children?.map((child, i) => (
            <TreeNode
              key={`${child.path}-${i}`}
              node={child}
              depth={depth + 1}
              currentSlug={currentSlug}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function countFiles(nodes: ExplorerNode[]): number {
  let total = 0;
  for (const n of nodes) {
    if (n.type === "file") total += 1;
    else if (n.children) total += countFiles(n.children);
  }
  return total;
}

const PAGE_SIZE = 40;

function filterTreeNodes(nodes: ExplorerNode[], query: string): ExplorerNode[] {
  const q = query.trim().toLowerCase();
  if (!q) return nodes;
  const out: ExplorerNode[] = [];
  for (const n of nodes) {
    if (n.type === "file") {
      if (
        n.name.toLowerCase().includes(q) ||
        (n.slug && n.slug.toLowerCase().includes(q))
      ) {
        out.push(n);
      }
    } else if (n.children) {
      const filteredChildren = filterTreeNodes(n.children, q);
      if (filteredChildren.length > 0 || n.name.toLowerCase().includes(q)) {
        out.push({ ...n, children: filteredChildren });
      }
    }
  }
  return out;
}

export function Explorer({ tree }: { tree: ExplorerNode[] }) {
  const sp = useSearchParams();
  const currentSlug = sp.get("p");
  const [filterQuery, setFilterQuery] = useState("");

  const mergedTree = tree;

  const filteredTree = useMemo(
    () => filterTreeNodes(mergedTree, filterQuery),
    [mergedTree, filterQuery]
  );

  const isFiltering = filterQuery.trim().length > 0;
  const displayedTree = useMemo(
    () => (isFiltering ? filteredTree : filteredTree.slice(0, PAGE_SIZE)),
    [filteredTree, isFiltering]
  );

  const remaining = Math.max(0, filteredTree.length - displayedTree.length);
  const totalNotes = useMemo(() => countFiles(mergedTree), [mergedTree]);

  return (
    <div className="flex h-full flex-col">
      <div className="styled-scroll flex-1 overflow-y-auto px-3 py-1">
        {displayedTree.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-muted-foreground">
            No matching notes
          </p>
        ) : (
          displayedTree.map((node, i) => (
            <TreeNode
              key={`${node.path}-${i}`}
              node={node}
              depth={0}
              currentSlug={currentSlug}
            />
          ))
        )}
        {!isFiltering && remaining > 0 && (
          <div className="mt-2 px-1 pb-2">
            <GardenLink
              href="/?view=index&page=1"
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-border/70 bg-surface/40 px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-garden/40 hover:bg-surface hover:text-garden"
            >
              <span>See more notes ({remaining} more) →</span>
            </GardenLink>
          </div>
        )}
      </div>
    </div>
  );
}
