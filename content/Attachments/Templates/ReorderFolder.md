<%*
const curFolder = tp.file.folder(true);
const mode = await tp.system.suggester(
  [
    "1. Compact note order numbers in this folder (1, 2, 3...)",
    "2. Change this subfolder / sub-subfolder order (shifts siblings)",
  ],
  ["notes", "folder"]
);

if (mode === "notes") {
  const targetFolder = await tp.system.prompt("Folder to compact (1, 2, 3...)", curFolder);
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
} else if (mode === "folder") {
  if (!curFolder || !curFolder.includes("/")) {
    new Notice("Top-level folders always sort A-Z.");
  } else {
    const orderFilePath = "_folder-order.json";
    let folderMap = {};
    const existingOrderFile = app.vault.getAbstractFileByPath(orderFilePath);
    if (existingOrderFile) {
      try {
        const rawMap = JSON.parse(await app.vault.read(existingOrderFile));
        for (const [k, v] of Object.entries(rawMap)) {
          if (app.vault.getAbstractFileByPath(k)) {
            folderMap[k] = v;
          }
        }
      } catch {
        folderMap = {};
      }
    }
    const curVal = curFolder in folderMap ? String(folderMap[curFolder]) : "";
    const newInput = await tp.system.prompt(`New order for "${curFolder}" (empty = remove)`, curVal);
    if (newInput !== null) {
      const trimmed = newInput.trim();
      if (trimmed === "") {
        delete folderMap[curFolder];
      } else if (!Number.isNaN(Number(trimmed))) {
        const nextOrder = Number(trimmed);
        const parentPrefix = curFolder.slice(0, curFolder.lastIndexOf("/") + 1);
        const siblings = Object.entries(folderMap).filter(([k]) => {
          if (k === curFolder || !k.startsWith(parentPrefix)) return false;
          return !k.slice(parentPrefix.length).includes("/");
        });
        const used = new Set(siblings.map(([, v]) => Number(v)));
        if (used.has(nextOrder)) {
          let cursor = nextOrder;
          while (used.has(cursor)) cursor++;
          for (const [k, v] of siblings) {
            const num = Number(v);
            if (num >= nextOrder && num < cursor) {
              folderMap[k] = num + 1;
            }
          }
        }
        folderMap[curFolder] = nextOrder;
      }
      const serialized = JSON.stringify(folderMap, null, 2) + "\n";
      if (existingOrderFile) {
        await app.vault.modify(existingOrderFile, serialized);
      } else {
        await app.vault.create(orderFilePath, serialized);
      }
      new Notice(`Updated subfolder order for ${curFolder}`);
    }
  }
}
-%>
