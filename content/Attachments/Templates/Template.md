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

// Folder-based order number: if notes in the current folder use order numbers,
// suggest max + 1; otherwise leave empty for A–Z sorting.
const curFolder = tp.file.folder(true);
let maxOrder = 0;
let hasNumberedNotes = false;

for (const f of app.vault.getMarkdownFiles()) {
  if (f.path.includes("Templates") || f.path === tp.file.path(true)) continue;
  const folder = f.parent?.path ?? "";
  if (folder !== curFolder) continue;
  const fm = app.metadataCache.getFileCache(f)?.frontmatter;
  if (!fm) continue;
  const raw = fm.order ?? fm.seriesOrder ?? fm.seriesNumber ?? fm.series_order ?? fm.serial;
  const num = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isNaN(num) && raw !== null && raw !== undefined && raw !== "") {
    hasNumberedNotes = true;
    if (num > maxOrder) maxOrder = num;
  }
}

const defaultOrder = hasNumberedNotes ? String(maxOrder + 1) : "";
const orderInput = await tp.system.prompt("Order number (empty = alphabetical)", defaultOrder);
const parsedOrder = orderInput && orderInput.trim() !== "" && !Number.isNaN(Number(orderInput.trim()))
  ? Number(orderInput.trim())
  : null;
-%>
---
title: "<% cleanTitle %>"
aliases: <% cleanTitle ? `["${cleanTitle}"]` : "[]" %>
description: ""
author: Ridoy
visibility: public
date: <% tp.file.creation_date("YYYY-MM-DD") %>
updatedAt: <% tp.file.last_modified_date("YYYY-MM-DD") %>
tags: []<% parsedOrder !== null ? `\norder: ${parsedOrder}` : "" %>
---
