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

const curFolder = tp.file.folder(true);

// --- 1. Subfolder / sub-subfolder order (stored in _folder-order.json) ---
if (curFolder && curFolder.includes("/")) {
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

  if (!(curFolder in folderMap)) {
    const parentPrefix = curFolder.slice(0, curFolder.lastIndexOf("/") + 1);
    const siblings = Object.entries(folderMap).filter(([k]) => {
      if (!k.startsWith(parentPrefix)) return false;
      const rest = k.slice(parentPrefix.length);
      return !rest.includes("/");
    });
    const maxSib = siblings.reduce((m, [, v]) => Math.max(m, Number(v) || 0), 0);
    const sug = siblings.length > 0 ? String(maxSib + 1) : "1";
    const sfInput = await tp.system.prompt(`Subfolder order for "${curFolder}" (empty = A-Z)`, sug);
    const sfOrder = sfInput && sfInput.trim() !== "" && !Number.isNaN(Number(sfInput.trim()))
      ? Number(sfInput.trim())
      : null;

    if (sfOrder !== null) {
      const used = new Set(siblings.map(([, v]) => Number(v)));
      if (used.has(sfOrder)) {
        let cursor = sfOrder;
        while (used.has(cursor)) cursor++;
        for (const [k, v] of siblings) {
          const num = Number(v);
          if (num >= sfOrder && num < cursor) {
            folderMap[k] = num + 1;
          }
        }
      }
      folderMap[curFolder] = sfOrder;
      const serialized = JSON.stringify(folderMap, null, 2) + "\n";
      if (existingOrderFile) {
        await app.vault.modify(existingOrderFile, serialized);
      } else {
        await app.vault.create(orderFilePath, serialized);
      }
    }
  }
}

// --- 2. Note order inside current folder (starts at 1 per folder) ---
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
const orderInput = await tp.system.prompt("Note order number (empty = alphabetical)", defaultOrder);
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
