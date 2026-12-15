---
title: "Composing with Transclusions"
description: "Transclusions let you compose notes from other notes — pulling in a section here, an image there, without copy-paste. A demonstration of building on what you've already written."
author: Ridoy
visibility: public
date: 2024-08-03
tags: [reference, embeds, composition, vault]
updatedAt: 2026-07-23
aliases: ["Composing with Transclusions"]
---

Transclusion is the idea that you don't have to copy content to reuse it. You just point at it. When the source changes, every place that transcludes it updates too. Ted Nelson coined the term in 1980 — it's older than the web.

In an Obsidian vault, transclusion means: instead of quoting a paragraph from another note, you embed it. The reader sees the content inline, but it lives in one place. ==Single source of truth, many presentations.==

Here's the "Standard callouts" section from the [[callouts-reference|Callouts Reference]], inlined directly:

![[callouts-reference#Standard callouts|Callouts Reference]]

And here's the opening of the [[index|The Vault]] note, to set context:

![[index|The Vault]]

You can also transclude a specific block by its `^blockid`. Here's the "atomicity" principle from the [[zettelkasten-method|Zettelkasten Method]]:

![[zettelkasten-method#^atomicity|Zettelkasten Method]]

Notice how each transclusion gets its own framed container with a link back to the source. That link is the contract — it says "this content came from there, and if you want the full context, go look."

> [!tip] When to transclude vs. link
> - **Link** when the reader needs to navigate — "for more, see X."
> - **Transclude** when the reader needs the content *here*, in this context, but it belongs to another note.
> - **Copy** almost never. If you're copying, you're creating a maintenance burden.

The [[embeds-and-transclusions|Embeds and Transclusions]] reference covers the full syntax. The key forms:
- `![[Note]]` — embed the whole note
- `![[Note#heading]]` — embed just a section (shown above)
- `![[image.png]]` — embed an image asset

Composition is the payoff. Once you have a few dozen notes, new notes become assemblies of existing ones — you write the connective tissue, and transclusions provide the substance. It's how [[compounding-knowledge|knowledge compounds]]: the same idea serves many arguments.

See [[embeds-and-transclusions|Embeds and Transclusions]], [[links-are-thoughts|Links Are Thoughts]], [[the-map-is-not-the-territory|The Map Is Not the Territory]].
