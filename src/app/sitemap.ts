import type { MetadataRoute } from "next";
import notesData from "@/data/notes.json";
import { pathToNoteHref } from "@/lib/note-href";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://xnocode.vercel.app";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
  ];

  const noteRoutes: MetadataRoute.Sitemap = (
    Array.isArray(notesData) ? notesData : []
  ).map((n: { path: string; updatedAt?: string }) => ({
    url: `${baseUrl}${pathToNoteHref(n.path)}`,
    lastModified: n.updatedAt ? new Date(n.updatedAt) : new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...noteRoutes];
}
