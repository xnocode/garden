/**
 * export-note-pages.ts — Writes per-note static JSON files to public/notes/<slug>.json
 * so page.tsx doesn't have to embed every note's full HTML in the initial payload.
 * Run automatically at the end of `scripts/publish.ts`.
 */

import { mkdir, readdir, unlink, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { listNotes, getNote } from "../src/lib/notes";

const OUT_DIR = join(process.cwd(), "public", "notes");

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const notes = await listNotes();
  const activeFiles = new Set<string>();

  let count = 0;
  for (const summary of notes) {
    if (summary.visibility === "private") continue;
    const detail = await getNote(summary.slug);
    if (!detail) continue;
    const { content: _content, ...rest } = detail;
    const filename = `${summary.slug}.json`;
    activeFiles.add(filename);
    await writeFile(join(OUT_DIR, filename), JSON.stringify(rest), "utf8");
    count++;
  }

  // Clean stale per-note JSON files
  if (existsSync(OUT_DIR)) {
    for (const file of await readdir(OUT_DIR)) {
      if (file.endsWith(".json") && !activeFiles.has(file)) {
        await unlink(join(OUT_DIR, file));
      }
    }
  }

  console.log(`  exported ${count} per-note JSON file(s) to public/notes/`);
}

main().catch((err) => {
  console.error("  ✗ export-note-pages failed:", err);
  process.exit(1);
});
