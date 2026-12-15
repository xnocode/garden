---
title: "Setup Guide — Local + Vercel Deployment"
description: "Step-by-step guide to run Vault locally, publish notes from the terminal, and deploy live on Vercel."
author: Ridoy
visibility: public
date: 2024-09-04
tags: [reference, setup, deployment, guide]
updatedAt: 2026-12-14
aliases: ["Setup Guide — Local + Vercel Deployment", "Setup Guide"]
---

This guide shows how **Vault** (`xnocode/vault`) is set up locally, how notes are published from `content/`, and how the site deploys to **Vercel** at `https://xnocode.vercel.app`.

## Prerequisites

Install these on your machine:

1. **Node.js** (v20+) — from [nodejs.org](https://nodejs.org)
2. **Bun** — from [bun.sh](https://bun.sh)
3. **Git** — from [git-scm.com](https://git-scm.com)
4. **Obsidian** — from [obsidian.md](https://obsidian.md) (open `content/` as your vault)

## Part 1: Local Setup

### Step 1: Clone and install

```bash
git clone git@github.com:xnocode/vault.git
cd vault
bun install
```

### Step 2: Optional PostgreSQL setup

The public site is **static-first** (it reads from generated JSON files in `src/data/` and `public/notes/`). If you also use database-backed features (comments, drafts, or optional DB mirroring), configure `DATABASE_URL` in `.env` and push the Prisma schema:

```bash
bun run db:push
```

### Step 3: Write notes in Obsidian

Open `content/` as an Obsidian vault. Every note uses YAML frontmatter:

```yaml
---
title: "My Note"
description: "A short summary."
visibility: public
author: Ridoy
date: 2026-12-14
tags: [essay, thinking]
---

The body of the note…
```

> [!warning] Visibility rules
> - `visibility: public` (or omitted) → published to the website.
> - `visibility: private` → **never published** to the website, skipped by `bun run publish`, and excluded from git.

### Step 4: Publish your notes

From the terminal:

```bash
bun run publish
```

This scans `content/`, skips any `visibility: private` notes, renders `public` notes to HTML, exports `src/data/notes.json` and `public/notes/<slug>.json`, copies media assets to `public/content-assets/`, and refreshes the Hermes file index.

### Step 5: Preview locally

```bash
bun run dev
```

Open `http://localhost:3000` to preview the site.

### Step 6: Auto-publish while writing

```bash
bun run publish:watch
```

This re-publishes automatically every time you save a note in Obsidian. Keep this running in one terminal and `bun run dev` in another.

## Part 2: Deploy Live (Vercel)

### One-command deploy

```bash
bun run deploy
```

`scripts/deploy.ts` runs:
1. `git pull --rebase`
2. `bun run publish` (compiles public notes into `src/data/` and `public/notes/`)
3. `export-tasks` & `sync-drafts` (keeps `visibility: private` notes out of git)
4. `sync-hermes-index`
5. `git add -A && git commit && git push`

Pushing to `main` on `github.com/xnocode/vault` triggers **Vercel** to build and deploy automatically to:

```text
https://xnocode.vercel.app
```

### Environment variables on Vercel

Configure these in **Vercel Dashboard → `vault` → Settings → Environment Variables** as needed:
- `NEXTAUTH_SECRET` — session signing secret
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — admin sign-in credentials
- `DATABASE_URL` — PostgreSQL connection string (if using comments / drafts / Taskwarrior APIs)
- `GEMINI_API_KEY` — AI search & Telegram OCR (optional)
- `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` — Telegram bot webhook (optional)

## Part 3: Quick Reference

| Command | What it does |
|---------|-------------|
| `bun run dev` | Start local dev server at `localhost:3000` |
| `bun run publish` | Compile `visibility: public` notes to static JSON (`src/data/` + `public/notes/`) |
| `bun run publish:watch` | Auto re-publish on file save |
| `bun run deploy` | Publish, sync, commit, and push to `origin/main` |
| `bun run db:push` | Sync Prisma schema to PostgreSQL |
| `bun run hermes:sync` | Refresh `~/.hermes/skills/vault-codebase-reference/references/file-index.md` |

## Part 4: Obsidian Plugins & Features

This site renders output from:

| Feature / Plugin | Syntax | What it renders |
|------------------|--------|-----------------|
| [Obsidian Ink](https://github.com/daledesilva/obsidian_ink) | ` ```handdrawn-ink ` / ` ```handwritten-ink ` | Ink drawings as preview images |
| [Contribution Graph](https://github.com/vran-dev/obsidian-contribution-graph) | ` ```contributionGraph ` | GitHub-style heatmap |
| Mermaid | ` ```mermaid ` | Flowcharts, sequence diagrams |
| KaTeX Math | `$...$` / `$$...$$` | Math equations |
| Code Execution | ` ```python ` / ` ```js ` / etc. | Interactive Run button |
| Wikilinks & Transclusions | `[[Note]]`, `![[Note#heading]]` | Links, hover previews, backlinks, and embeds |
| Callouts | `> [!note]`, `> [!tip]`, etc. | Styled & collapsible callouts |

> [!tip] Need help?
> Check [[how-posting-works|How Posting Actually Works]] for the publishing pipeline, or [[welcome-to-the-vault|Welcome to the Vault]] for navigation tips.
