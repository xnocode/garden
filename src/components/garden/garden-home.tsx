/**
 * Copyright (c) 2026 xnocode. All rights reserved.
 * Source-Available License applies. See LICENSE file in repository root.
 */
"use client";

import { useEffect, useState } from "react";
import { GardenLink } from "./garden-link";
import type { NoteSummary, TagInfo, GraphData } from "@/lib/notes";
import { TagCloud } from "./tag-cloud";
import type { WritingStatsSummary } from "@/lib/writing-stats";

interface HomeData {
  recent: NoteSummary[];
  featured: NoteSummary[];
  tags: TagInfo[];
  graph: GraphData;
  onThisDay: NoteSummary[];
  writingStats?: WritingStatsSummary;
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
  const { recent, featured, tags, stats } = data;
  const [views, setViews] = useState<number>(stats.totalVisitors);

  useEffect(() => {
    let active = true;
    fetch("/api/analytics")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (active && typeof d?.totalVisitors === "number" && d.totalVisitors > 0) {
          setViews(d.totalVisitors);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="garden-fade-in garden-prose max-w-[72ch]">
      <h1>xnocode</h1>
      <p>
        Welcome to xnocode — a living collection of notes, essays, and ideas grown in Obsidian. Wander through the{" "}
        <GardenLink href="/?view=index&page=1" className="text-garden hover:underline">
          full index
        </GardenLink>{" "}
        ({stats.totalNotes} notes, {stats.totalWords.toLocaleString()} words
        {views > 0 ? `, ${views.toLocaleString()} views` : ""}) or explore the interactive graph in the right sidebar.
      </p>

      {/* Featured */}
      {featured.length > 0 && (
        <section id="featured" className="scroll-mt-10">
          <h2>Featured</h2>
          <p>Selected notes and starting points across the garden.</p>
          <ul>
            {featured.map((n) => (
              <li key={n.slug}>
                <GardenLink
                  href={`/?p=${encodeURIComponent(n.slug)}`}
                  className="text-garden hover:underline font-medium"
                >
                  {n.title}
                </GardenLink>
                {n.description ? (
                  <span className="text-muted-foreground"> — {n.description}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Recently tended */}
      {recent.length > 0 && (
        <section id="recently-tended" className="scroll-mt-10">
          <h2>Recently tended</h2>
          <p>Notes most recently updated or planted.</p>
          <ul>
            {recent.map((n) => (
              <li key={n.slug}>
                <GardenLink
                  href={`/?p=${encodeURIComponent(n.slug)}`}
                  className="text-garden hover:underline font-medium"
                >
                  {n.title}
                </GardenLink>
                {n.description ? (
                  <span className="text-muted-foreground"> — {n.description}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Explore */}
      <section id="explore" className="scroll-mt-10">
        <h2>Explore</h2>
        <p>Browse the garden by index, manuscripts, writing activity, or tasks.</p>
        <ul>
          <li>
            <GardenLink href="/?view=index&page=1" className="text-garden hover:underline">
              All notes
            </GardenLink>{" "}
            <span className="text-muted-foreground">— Paginated directory of all {stats.totalNotes} notes</span>
          </li>
          <li>
            <GardenLink href="/?p=books" className="text-garden hover:underline">
              Manuscripts &amp; Notebooks
            </GardenLink>{" "}
            <span className="text-muted-foreground">— Handwritten notebooks and study PDFs</span>
          </li>
          <li>
            <GardenLink href="/?view=rhythm" className="text-garden hover:underline">
              Writing rhythm
            </GardenLink>{" "}
            <span className="text-muted-foreground">— Activity streaks and contribution history</span>
          </li>
          <li>
            <GardenLink href="/?view=tasks" className="text-garden hover:underline">
              Taskwarrior
            </GardenLink>{" "}
            <span className="text-muted-foreground">— Active tasks and study progress</span>
          </li>
        </ul>
      </section>

      {/* Tags */}
      {tags.length > 0 && (
        <section id="tags" className="scroll-mt-10">
          <h2>Tags</h2>
          <div className="not-prose mt-4">
            <TagCloud tags={tags} />
          </div>
        </section>
      )}
    </div>
  );
}
