"use client";

import { GardenLink } from "./garden-link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import { ChevronRight, FileText, Folder, FolderOpen, Lock } from "lucide-react";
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
        className={`group flex items-center gap-1.5 rounded-md py-1 pr-2 text-sm transition-colors ${
          isActive
            ? "bg-garden/10 text-garden font-medium"
            : "text-muted-foreground hover:text-foreground hover:bg-surface"
        }`}
        style={{ paddingLeft: depth * 12 + 8 }}
      >
        <FileText
          className={`h-3.5 w-3.5 flex-shrink-0 ${
            isActive
              ? "text-garden"
              : "text-muted-foreground/60 group-hover:text-foreground"
          }`}
        />
        <span className="truncate">{node.name}</span>
        {node.visibility === "private" && (
          <span title="Private note" className="ml-auto flex items-center">
            <Lock className="h-3 w-3 flex-shrink-0 text-amber-500/80" />
          </span>
        )}
        {node.visibility === "members" && (
          <span title="Members only" className="ml-auto flex items-center">
            <Lock className="h-3 w-3 flex-shrink-0 text-emerald-500/80" />
          </span>
        )}
      </GardenLink>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => toggleFolder(node.path)}
        className="group flex w-full items-center gap-1.5 rounded-md py-1 pr-2 text-sm text-muted-foreground transition-colors hover:text-foreground hover:bg-surface"
        style={{ paddingLeft: depth * 12 + 4 }}
      >
        <ChevronRight
          className={`h-3.5 w-3.5 flex-shrink-0 transition-transform ${
            isCollapsed ? "" : "rotate-90"
          }`}
        />
        {isCollapsed ? (
          <Folder className="h-3.5 w-3.5 text-muted-foreground/70" />
        ) : (
          <FolderOpen className="h-3.5 w-3.5 text-garden/70" />
        )}
        <span className="truncate font-medium">{node.name}</span>
        <span className="ml-auto text-[10px] font-mono text-muted-foreground/50">
          {node.children?.length ?? 0}
        </span>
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

interface PrivateExplorerNote {
  slug: string;
  title: string;
  path?: string | null;
}

function cloneTree(nodes: ExplorerNode[]): ExplorerNode[] {
  return nodes.map((n) => ({
    ...n,
    children: n.children ? cloneTree(n.children) : undefined,
  }));
}

function collectSlugs(nodes: ExplorerNode[], out = new Set<string>()): Set<string> {
  for (const n of nodes) {
    if (n.type === "file" && n.slug) out.add(n.slug);
    if (n.children) collectSlugs(n.children, out);
  }
  return out;
}

function countFiles(nodes: ExplorerNode[]): number {
  let total = 0;
  for (const n of nodes) {
    if (n.type === "file") total += 1;
    else if (n.children) total += countFiles(n.children);
  }
  return total;
}

function sortTree(nodes: ExplorerNode[]): ExplorerNode[] {
  nodes.sort((a, b) => {
    if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  for (const n of nodes) {
    if (n.children) sortTree(n.children);
  }
  return nodes;
}

function mergePrivateNotes(
  baseTree: ExplorerNode[],
  privateNotes: PrivateExplorerNote[]
): ExplorerNode[] {
  if (!privateNotes.length) return baseTree;
  const merged = cloneTree(baseTree);
  const existingSlugs = collectSlugs(merged);

  for (const note of privateNotes) {
    if (existingSlugs.has(note.slug)) continue;
    existingSlugs.add(note.slug);

    const relPath = (note.path || `${note.slug}.md`).replace(/^\/+/, "");
    const parts = relPath.split("/").filter(Boolean);
    const folderParts = parts.slice(0, -1);

    let targetList = merged;
    let accumPath = "";
    for (const folderName of folderParts) {
      accumPath = accumPath ? `${accumPath}/${folderName}` : folderName;
      let folderNode = targetList.find(
        (n) => n.type === "folder" && n.name === folderName
      );
      if (!folderNode) {
        folderNode = {
          name: folderName,
          path: accumPath,
          type: "folder",
          children: [],
        };
        targetList.push(folderNode);
      }
      if (!folderNode.children) folderNode.children = [];
      targetList = folderNode.children;
    }

    targetList.push({
      name: note.title,
      path: relPath,
      type: "file",
      slug: note.slug,
      visibility: "private",
    });
  }

  return sortTree(merged);
}

export function Explorer({ tree }: { tree: ExplorerNode[] }) {
  const sp = useSearchParams();
  const currentSlug = sp.get("p");
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === "admin";
  const [privateNotes, setPrivateNotes] = useState<PrivateExplorerNote[]>([]);

  useEffect(() => {
    if (!isAdmin) {
      setPrivateNotes([]);
      return;
    }
    let active = true;
    fetch("/api/admin/private-notes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.notes)) {
          setPrivateNotes(data.notes);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const mergedTree = useMemo(
    () => (isAdmin ? mergePrivateNotes(tree, privateNotes) : tree),
    [tree, isAdmin, privateNotes]
  );

  const totalNotes = useMemo(() => countFiles(mergedTree), [mergedTree]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-sidebar-border px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Explorer
        </h2>
        <span className="text-[10px] font-mono text-muted-foreground/50">
          {totalNotes} notes
        </span>
      </div>
      <div className="styled-scroll flex-1 overflow-y-auto px-2 py-2">
        {mergedTree.map((node, i) => (
          <TreeNode
            key={`${node.path}-${i}`}
            node={node}
            depth={0}
            currentSlug={currentSlug}
          />
        ))}
      </div>
    </div>
  );
}
