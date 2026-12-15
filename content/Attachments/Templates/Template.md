<%*
const rawTitle = tp.file.title;
const isUntitled = !rawTitle || rawTitle === "Untitled";

const cleanTitle = !isUntitled
  ? rawTitle
      .replace(/-and-/gi, " & ")
      .replace(/-/g, " ")
      .replace(/\b(ai|ml|dsa|os|cse|ui|ux|api|pdf|html|css|js|ts)\b/gi, m => m.toUpperCase())
      .replace(/\b[a-z]/g, c => c.toUpperCase())
  : "";

// Folder-aware order numbering across the parent folder's subfolders.
// Suggests subMax + 1 (or parentMax + 1 if empty). If the chosen order
// collides with an existing note in the same parent folder, shifts all
// notes with order >= chosenOrder up by +1 via processFrontMatter.
const curFolder = tp.file.folder(true);
const parentFolder = curFolder.includes("/") ? curFolder.split("/")[0] : curFolder;

let subMax = 0;
let parentMax = 0;
let hasSubNumbered = false;
let hasParentNumbered = false;
const siblingNumbered = [];

for (const f of app.vault.getMarkdownFiles()) {
  if (f.path.includes("Templates") || f.path === tp.file.path(true)) continue;
  const folder = f.parent?.path ?? "";
  const inSameParent = parentFolder
    ? folder === parentFolder || folder.startsWith(parentFolder + "/")
    : folder === curFolder;
  if (!inSameParent) continue;

  const fm = app.metadataCache.getFileCache(f)?.frontmatter;
  if (!fm) continue;
  const raw = fm.order ?? fm.seriesOrder ?? fm.seriesNumber ?? fm.series_order ?? fm.serial;
  const num = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isNaN(num) && raw !== null && raw !== undefined && raw !== "") {
    hasParentNumbered = true;
    if (num > parentMax) parentMax = num;
    if (folder === curFolder) {
      hasSubNumbered = true;
      if (num > subMax) subMax = num;
    }
    siblingNumbered.push({ file: f, order: num });
  }
}

const defaultOrder = hasSubNumbered
  ? String(subMax + 1)
  : hasParentNumbered
  ? String(parentMax + 1)
  : "";

const orderInput = await tp.system.prompt("Order number (empty = alphabetical)", defaultOrder);
const parsedOrder =
  orderInput && orderInput.trim() !== "" && !Number.isNaN(Number(orderInput.trim()))
    ? Number(orderInput.trim())
    : null;

if (parsedOrder !== null) {
  const existingOrders = new Set(siblingNumbered.map((item) => item.order));
  if (existingOrders.has(parsedOrder)) {
    let cursor = parsedOrder;
    while (existingOrders.has(cursor)) {
      cursor++;
    }
    // Only shift the contiguous collision chain [parsedOrder, cursor - 1]
    const toShift = siblingNumbered
      .filter((item) => item.order >= parsedOrder && item.order < cursor)
      .sort((a, b) => b.order - a.order);
    for (const item of toShift) {
      await app.fileManager.processFrontMatter(item.file, (fm) => {
        fm.order = item.order + 1;
        delete fm.seriesOrder;
        delete fm.seriesNumber;
        delete fm.series_order;
      });
    }
    new Notice(`Shifted ${toShift.length} note(s) by +1 in ${parentFolder || "folder"}`);
  }
}
-%>
---
title: "<% cleanTitle %>"
author: Ridoy
visibility: public
date: <% tp.file.creation_date("YYYY-MM-DD") %>
updatedAt: <% tp.file.last_modified_date("YYYY-MM-DD") %>
tags: []<% parsedOrder !== null ? `\norder: ${parsedOrder}` : "" %>
---
