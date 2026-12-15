import type { WikiLinkTarget } from "@/lib/markdown";
import fs from "node:fs";
import path from "node:path";

// --- Types ---

export interface BookItem {
  title: string;
  link: string; // Google Drive or cloud URL
  cover?: string; // Image path or URL
  author?: string;
  category?: string;
  description?: string;
  tags?: string[];
  pages?: string;
  color?: string;
  format?: string;
  publishYear?: string | number;
  noteSlug?: string;
}

interface NoteRecord {
  slug: string;
  title: string;
  description: string | null;
  author: string | null;
  content: string;
  html: string;
  raw: string;
  tags: string[];
  aliases: string[];
  links: WikiLinkTarget[];
  wordCount: number;
  visibility?: "public" | "private";
  type?: string;
  pdfUrl?: string;
  coverImage?: string;
  books?: BookItem[];
  publishDate: string | null;
  createdAt: string;
  updatedAt: string;
  path: string;
  folder: string | null;
  /** Optional frontmatter: slug of the previous note (overrides date-based). */
  prevSlug?: string | null;
  /** Optional frontmatter: slug of the next note (overrides date-based). */
  nextSlug?: string | null;
  /** Optional frontmatter: series this note belongs to ("" = none). */
  series?: string | null;
  /** Optional frontmatter: position within the series (unset = date order). */
  seriesOrder?: number | null;
}

export interface NoteSummary {
  slug: string;
  title: string;
  description: string | null;
  author: string | null;
  tags: string[];
  aliases: string[];
  wordCount: number;
  visibility?: "public" | "private";
  type?: string;
  pdfUrl?: string;
  coverImage?: string;
  books?: BookItem[];
  publishDate: string | null;
  createdAt: string;
  updatedAt: string;
  path: string;
  folder: string | null;
}

export interface RelatedNote extends NoteSummary {
  reason: "shared-tags" | "2-hop" | "shared-links";
  score: number;
}

export interface BacklinkNote extends NoteSummary {
  context: string | null;
}

export interface SeriesInfo {
  name: string;
  part: number;
  total: number;
}

export interface SeriesEntry {
  name: string;
  notes: NoteSummary[];
}

export interface NoteDetail extends NoteSummary {
  /** Raw markdown — server-side only; stripped from the client bundle. */
  content?: string;
  html: string;
  links: WikiLinkTarget[];
  backlinks: BacklinkNote[];
  related: RelatedNote[];
  prev: NoteSummary | null;
  next: NoteSummary | null;
  series: SeriesInfo | null;
}

export interface GraphNode {
  id: string;
  title: string;
  tags: string[];
  folder: string | null;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface TagInfo {
  tag: string;
  count: number;
}

export interface ExplorerNode {
  name: string;
  path: string;
  type: "folder" | "file";
  slug?: string;
  visibility?: "public" | "private";
  series?: string | null;
  seriesOrder?: number | null;
  children?: ExplorerNode[];
}

// --- Data loading ---

// Static JSON bundled at build time (used as fallback / for graph/tags/stats)
import notesData from "@/data/notes.json";
const STATIC_NOTES: NoteRecord[] = notesData as unknown as NoteRecord[];

   // For all public queries, serve instantly from STATIC_NOTES in 0ms
   const NOTES: NoteRecord[] = STATIC_NOTES;
   const STATIC_MAP = new Map<string, NoteRecord>(STATIC_NOTES.map((n) => [n.slug, n]));

   async function getSummaries(): Promise<NoteRecord[]> {
     return STATIC_NOTES;
   }

// Series index: name → notes ordered by seriesOrder (unset/invalid → date order)
const STATIC_SERIES: SeriesEntry[] = (() => {
  const byName = new Map<string, NoteRecord[]>();
  for (const n of STATIC_NOTES) {
    if (!n.series) continue;
    const list = byName.get(n.series) ?? [];
    list.push(n);
    byName.set(n.series, list);
  }
  return Array.from(byName.entries())
    .map(([name, notes]) => ({
      name,
      notes: [...notes]
        .sort((a, b) => {
          const ao = typeof a.seriesOrder === "number" ? a.seriesOrder : Infinity;
          const bo = typeof b.seriesOrder === "number" ? b.seriesOrder : Infinity;
          if (ao !== bo) return ao - bo;
          return (a.publishDate ?? a.createdAt).localeCompare(
            b.publishDate ?? b.createdAt
          );
        })
        .map(toSummary),
    }))
    .sort((a, b) => b.notes.length - a.notes.length || a.name.localeCompare(b.name));
})();

// --- Helpers ---

function toSummary(n: NoteRecord): NoteSummary {
  return {
    slug: n.slug,
    title: n.title,
    description: n.description,
    author: n.author ?? null,
    tags: n.tags,
    aliases: n.aliases,
    wordCount: n.wordCount,
    visibility: n.visibility || "public",
    type: n.type,
    pdfUrl: n.pdfUrl,
    coverImage: n.coverImage,
    books: n.books,
    publishDate: n.publishDate,
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
    path: n.path,
    folder: n.folder,
  };
}

/**
 * Extract the sentence context around a wikilink reference.
 */
function extractBacklinkContext(
  content: string,
  targetTitle: string,
  targetAliases: string[] = []
): string | null {
  const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const names = [targetTitle, ...targetAliases].filter(Boolean).map(escapeRe);
  if (names.length === 0) return null;
  const patterns = names.map(
    (n) => new RegExp(`\\[\\[\\s*${n}\\s*[|#\\]]`, "i")
  );
  const sentences = content
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
  for (const pattern of patterns) {
    for (const sentence of sentences) {
      if (pattern.test(sentence)) {
        const cleaned = sentence
          .replace(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g, "$1")
          .replace(/\s+/g, " ")
          .trim();
        return cleaned.length > 180 ? cleaned.slice(0, 177) + "…" : cleaned;
      }
    }
  }
  return null;
}

function buildNoteDetail(n: NoteRecord, allNotes: NoteRecord[]): NoteDetail {
  const slug = n.slug;
  const summary = toSummary(n);
  const links = n.links;

  // Backlinks
  const backlinks: BacklinkNote[] = allNotes
    .filter((b) => b.slug !== slug && b.links.some((l) => l.slug === slug))
    .map((b) => ({
      ...toSummary(b),
      context: extractBacklinkContext(b.content, n.title, n.aliases),
    }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  // Prev/next handling.
  // Priority: series nav (if the note belongs to a series) → manual
  // frontmatter prev/next → publish-date neighbors. A series is a closed
  // path: part 1 has no prev, the last part has no next, and manual
  // prev/next are ignored on series notes.
  let prev: NoteSummary | null = null;
  let next: NoteSummary | null = null;
  let seriesInfo: SeriesInfo | null = null;
  if (n.series) {
    const siblings = STATIC_SERIES.find((s) => s.name === n.series);
    const ordered = siblings?.notes ?? [];
    const idx = ordered.findIndex((x) => x.slug === slug);
    if (idx >= 0) {
      prev = idx > 0 ? ordered[idx - 1] : null;
      next = idx < ordered.length - 1 ? ordered[idx + 1] : null;
      seriesInfo = { name: n.series, part: idx + 1, total: ordered.length };
    }
  }
  if (!seriesInfo) {
    if (n.prevSlug) {
      const prevNote = allNotes.find((x) => x.slug === n.prevSlug);
      if (prevNote) prev = toSummary(prevNote);
    }
    if (n.nextSlug) {
      const nextNote = allNotes.find((x) => x.slug === n.nextSlug);
      if (nextNote) next = toSummary(nextNote);
    }
    if (!prev && !next) {
      const sorted = [...allNotes].sort((a, b) =>
        (a.publishDate ?? a.createdAt).localeCompare(b.publishDate ?? b.createdAt)
      );
      const idx = sorted.findIndex((x) => x.slug === slug);
      prev = idx > 0 ? toSummary(sorted[idx - 1]) : null;
      next = idx >= 0 && idx < sorted.length - 1 ? toSummary(sorted[idx + 1]) : null;
    }
  }

  // Related notes
  const currentTags = new Set(summary.tags);
  const currentLinkSlugs = new Set(
    links.filter((l) => l.exists).map((l) => l.slug)
  );
  const backlinkSlugs = new Set(backlinks.map((b) => b.slug));
  const related: RelatedNote[] = [];
  for (const other of allNotes) {
    if (other.slug === slug) continue;
    const otherLinkSlugs = new Set(
      other.links.filter((l) => l.exists).map((l) => l.slug)
    );
    let score = 0;
    let reason: RelatedNote["reason"] | null = null;
    const sharedTags = other.tags.filter((t) => currentTags.has(t)).length;
    if (sharedTags > 0) {
      score += sharedTags * 2;
      reason = "shared-tags";
    }
    if (!currentLinkSlugs.has(other.slug) && !backlinkSlugs.has(other.slug)) {
      let twoHop = false;
      for (const nSlug of currentLinkSlugs) {
        const neighbor = allNotes.find((x) => x.slug === nSlug);
        if (neighbor && neighbor.links.some((l) => l.slug === other.slug && l.exists)) {
          twoHop = true;
          break;
        }
      }
      if (twoHop) {
        score += 3;
        reason = "2-hop";
      }
    }
    let sharedLinks = 0;
    for (const sl of otherLinkSlugs) {
      if (currentLinkSlugs.has(sl) && sl !== other.slug && sl !== slug) {
        sharedLinks++;
      }
    }
    if (sharedLinks > 0) {
      score += sharedLinks;
      if (!reason) reason = "shared-links";
    }
    if (score > 0 && reason) {
      related.push({ ...toSummary(other), reason, score });
    }
  }
  related.sort((a, b) => b.score - a.score);

  return {
    ...summary,
    content: n.content,
    html: n.html,
    links,
    backlinks,
    related: related.slice(0, 6),
    prev,
    next,
    series: seriesInfo,
  };
}
// Precomputed in-memory structures for instant 0ms execution
const PRECOMPUTED_NOTE_DETAILS = new Map<string, NoteDetail>();
for (const n of STATIC_NOTES) {
  PRECOMPUTED_NOTE_DETAILS.set(n.slug, buildNoteDetail(n, STATIC_NOTES));
}

const PRECOMPUTED_GRAPH: GraphData = (() => {
  const nodes: GraphNode[] = NOTES.map((n) => ({
    id: n.slug,
    title: n.title,
    tags: n.tags,
    folder: n.folder,
  }));
  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges: GraphEdge[] = [];
  const seen = new Set<string>();
  for (const n of NOTES) {
    for (const l of n.links) {
      if (!nodeIds.has(l.slug) || l.slug === n.slug) continue;
      const key = `${n.slug}->${l.slug}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ source: n.slug, target: l.slug });
    }
  }
  return { nodes, edges };
})();

const PRECOMPUTED_TAGS: TagInfo[] = (() => {
  const counts = new Map<string, number>();
  for (const n of NOTES) {
    for (const t of n.tags) {
      counts.set(t, (counts.get(t) ?? 0) + 1);
      const parts = t.split("/");
      for (let i = 1; i < parts.length; i++) {
        const parent = parts.slice(0, i).join("/");
        counts.set(parent, (counts.get(parent) ?? 0) + 1);
      }
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
})();

const PRECOMPUTED_EXPLORER: ExplorerNode[] = (() => {
  const sorted = [...NOTES].sort((a, b) => {
    if (a.folder !== b.folder) return (a.folder ?? "").localeCompare(b.folder ?? "");
    return a.title.localeCompare(b.title);
  });
  const root: ExplorerNode = {
    name: "vault",
    path: "",
    type: "folder",
    children: [],
  };
  for (const n of sorted) {
    const parts = n.path.split("/").filter(Boolean);
    let cursor = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      if (isFile) {
        cursor.children!.push({
          name: n.title,
          path: n.path,
          type: "file",
          slug: n.slug,
          visibility: n.visibility || "public",
          series: n.series ?? null,
          seriesOrder: n.seriesOrder ?? null,
        });
      } else {
        let child = cursor.children!.find(
          (c) => c.type === "folder" && c.name === part
        );
        if (!child) {
          child = {
            name: part,
            path: parts.slice(0, i + 1).join("/"),
            type: "folder",
            children: [],
          };
          cursor.children!.push(child);
        }
        cursor = child;
      }
    }
  }
  const minOrder = (node: ExplorerNode): number => {
    if (node.type === "file") {
      return node.seriesOrder ?? Number.MAX_SAFE_INTEGER;
    }
    let min = Number.MAX_SAFE_INTEGER;
    for (const c of node.children ?? []) {
      const m = minOrder(c);
      if (m < min) min = m;
    }
    return min;
  };

  const sortTree = (node: ExplorerNode, depth = 0) => {
    for (const c of node.children!) if (c.type === "folder") sortTree(c, depth + 1);
    node.children!.sort((a, b) => {
      if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
      // Top-level (main) folders sort A–Z; subfolders & files sort by serial number first
      if (!(depth === 0 && a.type === "folder" && b.type === "folder")) {
        const oa = minOrder(a);
        const ob = minOrder(b);
        if (oa !== ob) return oa - ob;
      }
      return a.name.localeCompare(b.name, undefined, { numeric: true });
    });
  };
  sortTree(root, 0);
  return root.children!;
})();

const PRECOMPUTED_STATS = (() => {
  const tagSet = new Set<string>();
  const linkEdgeSet = new Set<string>();
  let totalWords = 0;
  let lastUpdated: string | null = null;
  for (const n of NOTES) {
    totalWords += n.wordCount;
    for (const l of n.links) {
      if (l.exists && l.slug !== n.slug) {
        linkEdgeSet.add(`${n.slug}->${l.slug}`);
      }
    }
    for (const t of n.tags) tagSet.add(t);
    if (!lastUpdated || n.updatedAt > lastUpdated) lastUpdated = n.updatedAt;
  }
  return {
    totalNotes: NOTES.length,
    totalWords,
    totalLinks: linkEdgeSet.size,
    totalTags: tagSet.size,
    lastUpdated,
  };
})();

// --- Queries ---

export async function listNotes(opts?: {
  tag?: string;
  folder?: string;
  limit?: number;
  sort?: "newest" | "oldest" | "alpha" | "updated";
}): Promise<NoteSummary[]> {
  const { tag, folder, limit, sort = "newest" } = opts ?? {};
  let filtered = STATIC_NOTES;
  if (folder) filtered = filtered.filter((n) => n.folder === folder);
  if (tag) filtered = filtered.filter((n) => n.tags.includes(tag));
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "alpha") return a.title.localeCompare(b.title);
    if (sort === "oldest")
      return (
        (a.publishDate ?? a.createdAt).localeCompare(b.publishDate ?? b.createdAt)
      );
    if (sort === "updated") return b.updatedAt.localeCompare(a.updatedAt);
    // default newest
    return (b.publishDate ?? b.createdAt).localeCompare(
      a.publishDate ?? a.createdAt
    );
  });
  const result = sorted.map(toSummary);
  return limit ? result.slice(0, limit) : result;
}

export async function getNote(slug: string): Promise<NoteDetail | null> {
  // Instant O(1) in-memory lookup (<0.01ms)
  return PRECOMPUTED_NOTE_DETAILS.get(slug) ?? null;
}

export async function getGraph(): Promise<GraphData> {
  return PRECOMPUTED_GRAPH;
}

export async function getTags(): Promise<TagInfo[]> {
  return PRECOMPUTED_TAGS;
}

export async function getSeries(): Promise<SeriesEntry[]> {
  return STATIC_SERIES;
}

export async function getExplorer(): Promise<ExplorerNode[]> {
  return PRECOMPUTED_EXPLORER;
}

export async function getStats(): Promise<{
  totalNotes: number;
  totalWords: number;
  totalLinks: number;
  totalTags: number;
  lastUpdated: string | null;
}> {
  return PRECOMPUTED_STATS;
}

export async function searchNotes(
  query: string
): Promise<(NoteSummary & { snippet: string })[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: (NoteSummary & { snippet: string })[] = [];
  for (const n of NOTES) {
    const titleLower = n.title.toLowerCase();
    const descLower = (n.description ?? "").toLowerCase();
    const contentLower = n.content.toLowerCase();
    const inTitle = titleLower.includes(q);
    const inDesc = descLower.includes(q);
    const inContent = contentLower.includes(q);
    const inTags = n.tags.some((t) => t.toLowerCase().includes(q));
    if (!inTitle && !inDesc && !inContent && !inTags) continue;
    let snippet = "";
    const idx = contentLower.indexOf(q);
    if (idx !== -1) {
      const start = Math.max(0, idx - 40);
      const end = Math.min(n.content.length, idx + q.length + 80);
      snippet =
        (start > 0 ? "…" : "") +
        n.content.slice(start, end).replace(/\s+/g, " ").trim() +
        (end < n.content.length ? "…" : "");
    } else if (n.description) {
      snippet = n.description;
    }
    results.push({ ...toSummary(n), snippet });
  }
  results.sort((a, b) => {
    const at = a.title.toLowerCase().includes(q) ? 0 : 1;
    const bt = b.title.toLowerCase().includes(q) ? 0 : 1;
    if (at !== bt) return at - bt;
    return b.updatedAt > a.updatedAt ? 1 : -1;
  });
  return results;
}

export async function getOnThisDay(): Promise<NoteSummary[]> {
  const dhakaStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const [year, month, day] = dhakaStr.split("-").map(Number);
  return NOTES.filter((n) => {
    if (!n.publishDate) return false;
    const d = new Date(n.publishDate);
    return (
      d.getMonth() + 1 === month &&
      d.getDate() === day &&
      d.getFullYear() < year
    );
  })
    .map(toSummary)
    .sort((a, b) =>
      (b.publishDate ?? "").localeCompare(a.publishDate ?? "")
    );
}

export async function listAllBooks(): Promise<BookItem[]> {
  const all: BookItem[] = [];
  for (const n of NOTES) {
    if (n.books && Array.isArray(n.books) && n.books.length > 0) {
      for (const b of n.books) {
        all.push({
          ...b,
          noteSlug: b.noteSlug || n.slug,
          author: b.author || n.author || undefined,
        });
      }
    } else if (n.pdfUrl) {
      all.push({
        title: n.title,
        link: n.pdfUrl,
        cover: n.coverImage,
        author: n.author || undefined,
        description: n.description || undefined,
        category: n.tags?.[0] || "General",
        tags: n.tags,
        noteSlug: n.slug,
      });
    }
  }
  return all;
}

