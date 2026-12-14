---
title: "How Posting Actually Works"
description: "A plain-English walkthrough of the environment — where notes live, what the publish command does, and how a note goes from Obsidian to xnocode.vercel.app."
author: Ridoy
visibility: public
date: 2024-09-05
tags: [reference, setup, guide, environment]
updatedAt: 2026-12-14
aliases: ["How Posting Actually Works"]
---

This note explains **exactly** how posting works in **Vault** (`xnocode/vault`). No jargon — just the actual flow.

## The big picture

There are **two stages**: LOCAL (preview on your computer) and LIVE (deploy to `https://xnocode.vercel.app`).

```text
LOCAL (your computer):
┌─────────────┐     ┌──────────────┐     ┌─────────────────────────┐
│  You write  │ ──> │   content/   │ ──> │ src/data/ +             │
│  in Obsidian│     │  (markdown)  │     │ public/notes/<slug>.json│
└─────────────┘     └──────────────┘     └─────────────────────────┘
                      ↑                      ↑
                      │                      │
                 You save files        bun run publish
                                        ↓
                     ┌──────────────┐
                     │  localhost:  │  ← bun run dev
                     │  3000        │
                     └──────────────┘

LIVE (the internet):
┌───────────────┐     ┌──────────────┐     ┌──────────────┐
│ bun run deploy│ ──> │   GitHub     │ ──> │   Vercel     │
│  (git push)   │     │ xnocode/vault│     │  (auto-build │
│               │     │              │     │   + deploy)  │
└───────────────┘     └──────────────┘     └──────────────┘
                                                  ↓
                                            ┌───────────────────┐
                                            │ xnocode.vercel.app│
                                            │     (HTTPS)       │
                                            └───────────────────┘
```

**Local** is for you — write, preview, iterate. **Live** is for readers — push to GitHub, Vercel builds and deploys automatically.

## Step 1: You write a note

You create a markdown file in the `content/` folder. It can be anywhere — `content/notes/mynote.md`, `content/essays/mynote.md`, even `content/mynote.md`.

The file has two parts: **frontmatter** (metadata at the top) and **body** (the actual content).

```markdown
---
title: "My First Note"
description: "What this note is about."
visibility: public
author: Ridoy
date: 2026-12-14
tags: [essay, personal]
---

This is where you write your note. You can use **bold**, *italic*,
[[wikilinks]], ==highlights==, callouts, code blocks, everything.
```

> [!tip] Visibility
> Set `visibility: public` (or omit `visibility`) to publish a note.
> Set `visibility: private` to keep a note out of the website and out of git.

## Step 2: You run the publish command

Open your terminal and run:

```bash
bun run publish
```

This is what happens (in order):

1. **Scan** — the script looks through every `.md` file in `content/`
2. **Filter** — it skips any note with `visibility: private` (they are never published to the site)
3. **Parse** — it reads the YAML frontmatter (title, tags, date, series, books, etc.)
4. **Render** — it converts markdown to HTML (wikilinks, callouts, code, math, mermaid, transclusions, ink, contribution graphs)
5. **Links** — it figures out which notes link to which (for backlinks and the knowledge graph)
6. **Assets** — it copies images, audio, video, PDFs to `public/content-assets/`
7. **Export** — it writes `src/data/notes.json`, `public/notes/<slug>.json`, `task-analytics.json`, and `keep-the-rhythm.json` (and optionally mirrors public notes to PostgreSQL if `DATABASE_URL` is configured)

## Step 3: You preview locally

```bash
bun run dev
```

This starts the Next.js dev server at `http://localhost:3000`. Open it in your browser to see your site. Every time you edit a note and re-run `bun run publish`, the site updates.

> [!tip] Two terminals
> Keep two terminal windows open:
> - Terminal 1: `bun run publish:watch` (auto re-publishes when you save)
> - Terminal 2: `bun run dev` (runs the website)

## Step 4: You deploy to the live site

Run the one-command deploy script:

```bash
bun run deploy
```

This runs `publish`, `export-tasks`, `sync-drafts` (which keeps `visibility: private` files out of git), `sync-hermes-index`, commits, and pushes to `git@github.com:xnocode/vault.git`. Vercel then builds and deploys automatically to `https://xnocode.vercel.app`.

## What makes a note "published" vs "private"

| Frontmatter | What happens |
|-------------|-------------|
| `visibility: public` (or omitted) | ✅ Published — exported to static JSON and visible on the website |
| `visibility: private` (or `private: true`) | 🔒 Private — skipped by `bun run publish`, excluded from git, never appears on the site |

## Where everything lives

| Path | What's there |
|------|-------------|
| `content/` | Your Obsidian vault — all markdown files |
| `content/assets/` | Images, audio, video, PDFs referenced by notes |
| `content/Ink/` | Obsidian Ink drawings (`.drawing` / `.writing` files) |
| `src/data/notes.json` | Compiled note summaries, graph, tags, and series (generated by `bun run publish`) |
| `public/notes/<slug>.json` | Individual pre-rendered note payloads loaded on demand |
| `public/content-assets/` | Copied media files (generated by `bun run publish`) |
| `scripts/publish.ts` | The publish script — reads `content/`, writes static JSON |
| `src/` | The website code (Next.js App Router) |

## How prev/next navigation works

At the bottom of every note, there's a **Previous** and **Next** button. There are two ways to control which notes they point to:

### Option A: Automatic (by date) — default

If you don't set `prev` or `next` in frontmatter, the buttons follow **publish date order**. Notes with earlier dates are "previous", later dates are "next".

### Option B: Manual (in Obsidian frontmatter)

You can explicitly set which note comes before/after by adding `prev` and `next` to the frontmatter:

```yaml
---
title: "My Essay"
description: "Part 2 of my series."
visibility: public
author: Ridoy
date: 2026-12-14
tags: [essay, series]
prev: "My First Essay"     ← the note that comes before this one
next: "My Third Essay"     ← the note that comes after this one
---
```

The values are **note titles** (not filenames). When you set `prev` or `next`, those override the date-based order for this note.

## How related notes & backlinks work

- **Related notes** are computed automatically from shared tags, 2-hop links, and shared outgoing links.
- **Backlinks** ("Linked from this note") show every public note that links to the current note via `[[Title]]`, along with sentence context.

## Common mistakes

> [!warning] "I published but my note doesn't show up"
> Check: does the frontmatter have `visibility: private`? Private notes are intentionally skipped and never published.

> [!warning] "I edited a note but the website didn't change"
> Run `bun run publish` again (or keep `bun run publish:watch` running). The website reads from the generated JSON files, not raw markdown.

> [!warning] "My image doesn't load"
> Images go in `content/assets/` and are referenced as `![[filename.png]]`. Run `bun run publish` to copy them to `public/content-assets/`.

## See also

- [[Setup Guide]] — full setup & Vercel deployment instructions
- [[Code Execution Playground]] — test the Run button
- [[Media Embeds Reference]] — test images, audio, video, PDF, ink
- [[Contribution Graph]] — test the heatmap
- [[Callouts Reference]] — all callout types
