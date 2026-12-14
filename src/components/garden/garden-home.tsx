/**
 * Copyright (c) 2026 xnocode. All rights reserved.
 * Source-Available License applies. See LICENSE file in repository root.
 */

import { GardenLink } from "./garden-link";
import { Search, ArrowRight, BookOpen, Sprout } from "lucide-react";
import type { NoteSummary, TagInfo, GraphData } from "@/lib/notes";
import { NoteCard } from "./note-card";
import { TagCloud } from "./tag-cloud";
import { SearchTrigger } from "./search-trigger";
import { OnThisDay } from "./on-this-day";
import { WanderButton } from "./wander-button";
import { WritingRhythmWidget } from "./writing-rhythm-widget";
import { MaintenanceNotice } from "./maintenance-notice";
import type { WritingStatsSummary } from "@/lib/writing-stats";

interface HomeData {
  recent: NoteSummary[];
  featured: NoteSummary[];
  tags: TagInfo[];
  graph: GraphData;
  onThisDay: NoteSummary[];
  writingStats?: WritingStatsSummary;
  maintenanceEnabled?: boolean;
  stats: {
    totalNotes: number;
    totalWords: number;
    totalLinks: number;
    totalTags: number;
    lastUpdated: string | null;
    totalVisitors: number;
  };
}

export function GardenHome({ data }: { data: HomeData }) {
  const { recent, featured, tags, onThisDay, writingStats, maintenanceEnabled, stats } = data;
  const lastUpdated = stats.lastUpdated
    ? new Date(stats.lastUpdated).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="garden-fade-in">
      {/* Obsidian Docs-style Page Header */}
      <section className="border-b border-border pb-8">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-heading sm:text-[2.6rem] leading-tight">
          garden
        </h1>
        <p className="mt-4 max-w-2xl text-base text-foreground/90 leading-relaxed sm:text-[17px]">
          Not a blog. Not a wiki. Just a digital garden where ideas are planted, revisited, and connected over time. Wander the paths between thoughts, or explore the interactive graph in the sidebar.
        </p>

        {/* Maintenance & Update Notice */}
        <MaintenanceNotice initialEnabled={maintenanceEnabled ?? false} />

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <WanderButton featuredSlug={featured[0]?.slug} />
          <SearchTrigger className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-garden/50 hover:bg-surface-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            Search notes
          </SearchTrigger>
        </div>

        {/* Compact Obsidian-style metadata strip */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-muted-foreground">
          <span>
            <strong className="font-semibold text-foreground">{stats.totalNotes}</strong> notes
          </span>
          <span className="text-border">·</span>
          <span>
            <strong className="font-semibold text-foreground">{stats.totalWords.toLocaleString()}</strong> words
          </span>
          <span className="text-border">·</span>
          <span>
            <strong className="font-semibold text-foreground">{stats.totalLinks}</strong> links
          </span>
          <span className="text-border">·</span>
          <span>
            <strong className="font-semibold text-foreground">{stats.totalTags}</strong> tags
          </span>
          <span className="text-border">·</span>
          <span>
            <strong className="font-semibold text-foreground">{stats.totalVisitors.toLocaleString()}</strong> views
          </span>
          {lastUpdated && (
            <>
              <span className="text-border">·</span>
              <span>last tended {lastUpdated}</span>
            </>
          )}
        </div>
      </section>

      <div className="pt-8 space-y-12">
        {/* On this day (or recently tended fallback) */}
        <section id="recently-tended" className="scroll-mt-20">
          <OnThisDay notes={onThisDay} fallback={recent} />
        </section>

        {/* Writing Rhythm & Streak Widget */}
        {writingStats && (
          <section id="writing-rhythm" className="scroll-mt-20">
            <WritingRhythmWidget stats={writingStats} />
          </section>
        )}

        {/* Featured */}
        {featured.length > 0 && (
          <section id="featured" className="scroll-mt-20">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-2">
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-heading">
                <BookOpen className="h-4 w-4 text-garden" />
                Featured
              </h2>
              <GardenLink
                href="/?view=index&page=1"
                className="inline-flex items-center gap-1 text-sm text-garden hover:underline"
              >
                all notes <ArrowRight className="h-3.5 w-3.5" />
              </GardenLink>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {featured.map((n) => (
                <NoteCard key={n.slug} note={n} />
              ))}
            </div>
          </section>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <section id="tags" className="scroll-mt-20">
            <h2 className="mb-4 flex items-center gap-2 border-b border-border pb-2 font-serif text-xl font-semibold text-heading">
              <Sprout className="h-4 w-4 text-garden" />
              Tags
            </h2>
            <TagCloud tags={tags} />
          </section>
        )}
      </div>
    </div>
  );
}
