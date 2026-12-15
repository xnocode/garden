<p align="center">
  <img src="public/logo.svg" alt="xnocode Vault" width="88" height="88" />
</p>

<h1 align="center">xnocode — Obsidian Vault</h1>

<p align="center">
  A personal knowledge base written in <strong>Obsidian</strong> and published as a fast, static-first web vault — live at <a href="https://xnocode.vercel.app">xnocode.vercel.app</a>.
</p>

---

## How It Works

All notes live inside `content/` as plain Markdown files managed directly in **Obsidian**. When ready to publish, `scripts/publish.ts` compiles every `visibility: public` note into static JSON payloads (`src/data/notes.json` and `public/notes/<slug>.json`), builds the knowledge graph and backlinks, and serves them through a `force-static` Next.js App Router shell with zero server round-trips on navigation.

Notes marked `visibility: private` (or `private: true`) are skipped during publishing, excluded from git via `scripts/sync-drafts.ts`, and never appear on the live site.

## Features

- **Obsidian-First Authoring** — supports Obsidian wikilinks (`[[filename|Display]]`), embeds & section transclusions (`![[note#heading]]`), callouts, highlights, LaTeX math (KaTeX), Mermaid diagrams, and Shiki syntax highlighting.
- **Clean Path Routing & Explorer** — notes resolve at clean URLs (`/Folder/note`) with an Obsidian Publish-inspired folder tree (main folders A–Z, subfolders and notes ordered by `seriesOrder`) and automatic active-note highlighting.
- **Navigation & Discovery** — sticky **On this page** heading outline, **Links to this page** backlinks with hover preview popovers, an interactive force-directed **Knowledge Graph**, and `⌘K` instant search + AI Q&A.
- **Manuscripts & Code Playground** — 3D standing notebook gallery (`Manuscripts/books`) with cloud PDF preview and an interactive code execution playground.
- **Read-Only Web Experience** — distraction-free dark/light UI with read-only checkboxes controlled from Obsidian and Google Analytics 4 view tracking.

## Tech Stack

- **Authoring:** [Obsidian](https://obsidian.md) (`content/`)
- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4, shadcn/ui, Lucide Icons
- **Runtime & Deployment:** Bun, Vercel (`xnocode.vercel.app`)

## Local Setup & Commands

```bash
# Install dependencies
bun install

# Compile public notes from content/ into static JSON
bun run publish

# Watch content/ and auto-republish on save in Obsidian
bun run publish:watch

# Start the local dev server at http://localhost:3000
bun run dev

# Publish, sync private exclusions & Hermes index, commit, and push to Vercel
bun run deploy
```

## Project Structure

```text
content/          # Obsidian vault (Markdown notes, assets/, Templates/)
scripts/          # Publish pipeline (publish.ts, deploy.ts, sync-drafts.ts)
src/
  app/            # Next.js App Router shell & API routes (search, ai-search, run, analytics)
  components/     # Vault UI (Explorer, NoteView, Graph, CommandPalette, BooksGallery)
  data/           # Generated static index (notes.json)
  lib/            # Markdown parser, graph/backlink builders, GA4 analytics
public/
  notes/          # Per-note lazy-loaded JSON payloads
  content-assets/ # Copied media embeds from content/
```

## License

Private repository — all rights reserved.
