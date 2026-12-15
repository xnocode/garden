/**
 * renumber.ts — Compact order numbers (1, 2, 3...) per subfolder.
 * Usage: bun run renumber Python/Operators
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import matter from "gray-matter";

const target = process.argv[2];
if (!target) {
  console.error("Usage: bun run renumber <FolderOrSubfolder>");
  process.exit(1);
}

const CONTENT_DIR = join(process.cwd(), "content");
const ROOT = join(CONTENT_DIR, target);

const entries = await readdir(ROOT, { withFileTypes: true });
const numbered: Array<{ path: string; order: number; raw: string }> = [];

for (const e of entries) {
  if (!e.isFile() || !e.name.endsWith(".md")) continue;
  const f = join(ROOT, e.name);
  const raw = await readFile(f, "utf8");
  const { data } = matter(raw);
  const rawOrder = data.order ?? data.seriesOrder ?? data.seriesNumber ?? data.series_order ?? data.serial;
  const num = typeof rawOrder === "number" ? rawOrder : Number(rawOrder);
  if (!Number.isNaN(num) && rawOrder !== null && rawOrder !== undefined && rawOrder !== "") {
    numbered.push({ path: f, order: num, raw });
  }
}

numbered.sort((a, b) => a.order - b.order || a.path.localeCompare(b.path));

let updated = 0;
for (let i = 0; i < numbered.length; i++) {
  const expected = i + 1;
  const item = numbered[i];
  if (item.order !== expected) {
    const next = item.raw.replace(
      /^(order|seriesOrder)\s*:\s*.*$/m,
      `order: ${expected}`
    );
    await writeFile(item.path, next, "utf8");
    console.log(`  ${relative(CONTENT_DIR, item.path)}: ${item.order} -> ${expected}`);
    updated++;
  }
}

console.log(`✓ Compacted ${numbered.length} note(s) in ${target} (${updated} updated)`);
