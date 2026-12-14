# Vault

> Personal digital garden & knowledge base built from an Obsidian vault — live at [xnocode.vercel.app](https://xnocode.vercel.app).

## Overview

Vault turns markdown notes in `content/` into a fast, static-first website with client-side navigation, wikilinks, backlinks, an interactive knowledge graph, LaTeX math, Mermaid diagrams, and a live code runner.

## Features

- **Static-first & instant navigation** — `force-static` shell with client-side routing and on-demand per-note JSON (`/notes/<slug>.json`)
- **Obsidian-flavored markdown** — wikilinks, backlinks, transclusions, callouts, KaTeX math, Mermaid diagrams, Shiki syntax highlighting, and an interactive code runner
- **Discovery & visualization** — interactive knowledge graph, local note graphs, series navigation, tag explorer, writing rhythm heatmap, and command palette search
- **Strict note privacy** — only `visibility: public` notes are published to the website; `private` notes are skipped during publishing and excluded from git
- **Integrations** — Telegram bot webhook, Taskwarrior analytics, AI search, comments, and admin quick-post (admin-only sign-in)

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4, shadcn/ui
- **Runtime & Tooling:** Bun, Prisma (PostgreSQL)

## Commands

```bash
bun run dev      # Start local dev server
bun run publish  # Compile public notes from content/ into src/data/ and public/notes/
bun run deploy   # Publish, sync, commit, and push to origin (auto-deploys on Vercel)
```

## License

Private project — all rights reserved.
