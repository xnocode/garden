/**
 * renumber.ts — Compact order numbers (1, 2, 3...) across a folder and its subfolders.
 * Usage: bun run renumber Python
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import matter from "gray-matter";

const target = process.argv[2];
if (!target) {
  console.error("Usage: bun run renumber <Folder>");
  process.exit(1);
}

const CONTENT_DIR = join(process.cwd(), "content");
const ROOT = join(CONTENT_DIR, target);

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory() && !e.name.startsWith(".")) out.push(...(await walk(p)));
    else if (e.isFile() && e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

const files = await walk(ROOT);
const numbered: Array<{ path: string; order: number; raw: string }> = [];

for (const f of files) {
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
