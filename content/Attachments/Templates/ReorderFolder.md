<%*
// Run this template inside any numbered folder/subfolder in Obsidian to compact
// order numbers (closes -1 gaps after deleting notes) while keeping subfolder
// order intact.
const curFolder = tp.file.folder(true);
const defaultRoot = curFolder.includes("/") ? curFolder.split("/")[0] : curFolder;
const targetRoot = await tp.system.prompt("Folder to compact order numbers (e.g. Python)", defaultRoot);

if (targetRoot && targetRoot.trim()) {
  const root = targetRoot.trim().replace(/^\/+|\/+$/g, "");
  const items = [];
  for (const f of app.vault.getMarkdownFiles()) {
    if (f.path.includes("Templates")) continue;
    const folder = f.parent?.path ?? "";
    if (folder !== root && !folder.startsWith(root + "/")) continue;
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
  new Notice(`Compacted ${items.length} note(s) in ${root} (${changed} updated)`);
}
-%>
