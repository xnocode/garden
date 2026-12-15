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

// Per-folder / per-subfolder order numbering starting at 1.
// Only checks notes in the current folder; if the chosen order collides,
// shifts only the contiguous collision chain [parsedOrder, cursor - 1] by +1.
const curFolder = tp.file.folder(true);
let subMax = 0;
let hasNumbered = false;
const folderNumbered = [];

for (const f of app.vault.getMarkdownFiles()) {
  if (f.path.includes("Templates") || f.path === tp.file.path(true)) continue;
  const folder = f.parent?.path ?? "";
  if (folder !== curFolder) continue;

  const fm = app.metadataCache.getFileCache(f)?.frontmatter;
  if (!fm) continue;
  const raw = fm.order ?? fm.seriesOrder ?? fm.seriesNumber ?? fm.series_order ?? fm.serial;
  const num = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isNaN(num) && raw !== null && raw !== undefined && raw !== "") {
    hasNumbered = true;
    if (num > subMax) subMax = num;
    folderNumbered.push({ file: f, order: num });
  }
}

const defaultOrder = hasNumbered ? String(subMax + 1) : "";
const orderInput = await tp.system.prompt("Order number (empty = alphabetical)", defaultOrder);
const parsedOrder =
  orderInput && orderInput.trim() !== "" && !Number.isNaN(Number(orderInput.trim()))
    ? Number(orderInput.trim())
    : null;

if (parsedOrder !== null) {
  const existingOrders = new Set(folderNumbered.map((item) => item.order));
  if (existingOrders.has(parsedOrder)) {
    let cursor = parsedOrder;
    while (existingOrders.has(cursor)) {
      cursor++;
    }
    const toShift = folderNumbered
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
    new Notice(`Shifted ${toShift.length} note(s) by +1 in ${curFolder || "vault"}`);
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
