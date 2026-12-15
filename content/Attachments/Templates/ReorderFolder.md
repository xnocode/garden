<%*
// Run this template inside any subfolder in Obsidian to compact its order
// numbers to 1, 2, 3... (closes gaps after deleting notes).
const curFolder = tp.file.folder(true);
const targetFolder = await tp.system.prompt("Subfolder to compact (1, 2, 3...)", curFolder);

if (targetFolder && targetFolder.trim()) {
  const cleanFolder = targetFolder.trim().replace(/^\/+|\/+$/g, "");
  const items = [];
  for (const f of app.vault.getMarkdownFiles()) {
    if (f.path.includes("Templates")) continue;
    const folder = f.parent?.path ?? "";
    if (folder !== cleanFolder) continue;
    const fm = app.metadataCache.getFileCache(f)?.frontmatter;
    if (!fm) continue;
    const raw = fm.order ?? fm.seriesOrder ?? fm.seriesNumber ?? fm.series_order ?? fm.serial;
    const num = typeof raw === "number" ? raw : Number(raw);
    if (!Number.isNaN(num) && raw !== null && raw !== undefined && raw !== "") {
      items.push({ file: f, order: num });
    }
  }
  items.sort((a, b) => a.order - b.order || a.file.name.localeCompare(b.file.name));
  let changed = 0;
  for (let i = 0; i < items.length; i++) {
    const expected = i + 1;
    if (items[i].order !== expected) {
      await app.fileManager.processFrontMatter(items[i].file, (fm) => {
        fm.order = expected;
        delete fm.seriesOrder;
      });
      changed++;
    }
  }
  new Notice(`Compacted ${items.length} note(s) in ${cleanFolder} (${changed} updated)`);
}
-%>
