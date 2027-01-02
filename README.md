# loyso.github.io

Essays on engineering, systems, research and ideas, at [loyso.github.io](https://loyso.github.io/). This file says how the site is built and changed, for people and for agents. How it looks and behaves is in [DESIGN.md](DESIGN.md).

## Stack

[Astro](https://astro.build) and MDX make plain HTML and CSS at build time. No framework runs in the page. Its few lines of script switch the theme and copy links and code. Formulas, diagrams, covers and link pictures are made during the build. GitHub Pages serves the result.

## How it works

The site has two halves, English and Russian, each with its own index and RSS feed.

| Language | Index | Feed | An essay's file |
| --- | --- | --- | --- |
| English | `/` | `/rss.xml` | `index.mdx` |
| Russian | `/ru/` | `/ru/rss.xml` | `index.ru.mdx` |

- The next build puts a new essay into the index, the feed and the sitemap of its language. Nothing has to be registered by hand.
- With both files, each page gets the en · ru switch to the other. With one, there is no switch.
- To follow a language, take the small "en rss" or "ru rss" at the foot of its index and add that address to a feed reader. A feed carries titles, descriptions and links, not full texts.
- Drafts appear in none of these.

## Run

```sh
npm ci                   # Node 22.23 or newer
npm run dev              # live reload; drafts are visible
npm run check            # types, text contrast, DESIGN.md colors and scroll rules
npm run build            # the site as it will be published, in dist/; fails on a dead link inside it
npm run preview          # serves dist/
```

## Add an essay

Make a folder in `src/content/writing/`. Its name is the address: `my-essay` is served at `/my-essay/`. Use small Latin letters, digits and hyphens. The build stops on a malformed name and on one that another page already has.

Put an `index.mdx` in it for English, an `index.ru.mdx` for Russian, or both:

```mdx
---
title: The title
description: One or two sentences for feeds and link previews.
date: 2027-01-15
topic: systems        # engineering, systems, research or ideas
updated: 2027-02-01   # optional
by: Someone Else      # optional: the author of a piece by someone else
source: A Book (1919) # optional: where that piece comes from
cover: reactor        # optional: interlock, monolith, gears or reactor
draft: true           # optional: leaves the essay out of the built site
---
```

- With both files, the topic and the cover come from `index.mdx`.
- A misspelled field, a day that doesn't exist or a file with another name stops the build.
- When two essays share a day, give the later one a time: `date: 2027-01-15T12:00:00Z`.
- Days are counted in UTC, so a time with a zone, like `T03:00:00+05:00`, can show the day before.
- A future date doesn't wait: the essay is published at once and stays on top until that day.
- This repository is public, so anyone can read a draft here.
- Blocks that need no import: `<Side>`, `<Callout title="…">`, `<Figure caption="…">`, footnotes `[^name]`, formulas between `$$` and `$$`, tables and fenced code. A figure can be `wide`, `big` (the whole window) or `plain` (no panel).
- A formula stands inside a line, or on lines of its own to be centered. A single `$` is just a dollar.
- A picture is `![what it shows](./file.png)`, with the file in the essay's folder. The build shrinks it and writes its size into the page.
- A drawing that has words or follows the theme is an SVG file imported at the top: `import Map from './map.svg'`, then `<Map />` inside a `<Figure>`. It uses the site's colors, like `var(--text)`, and says what it shows in `aria-label`.
- A diagram is a fenced block of [Mermaid](https://mermaid.js.org), usually inside a `<Figure>`. Its second line is `accDescr: what it shows`. Boxes and arrows take a color by name: `A["Model"]:::violet`, and for an arrow `A no@--> B` with `class no red`. The colors are blue, violet, orange, green, red and teal.
- Lines of a chart are green, violet and orange, in this order. Name them under it: `<p class="legend"><span class="green">solver</span></p>`.
- A part to open is `<details>` with a `<summary>`. Leave an empty line before its text.
- An interactive figure is a component in the essay's own folder, imported at the top of its file.

## Where things are

| What | Where |
| --- | --- |
| Name, description, topics | `src/site.config.ts` |
| Fields of an essay | `src/content.config.ts` |
| Addresses, and names an essay can't have | `src/lib/addresses.ts` |
| Which essays are built, and in what order | `src/lib/essays.ts` |
| Labels and dates in both languages | `src/lib/words.ts` |
| Feeds | `src/lib/feed.ts` |
| Pages | `src/pages/`, with their layouts in `src/layouts/` |
| Essay blocks | `src/components/` |
| Colors | `src/styles/colors.css` |
| Layout and type | `src/styles/`, one file per subject, listed in `global.css` |
| Russian line breaks, names kept whole | `src/lib/type.mjs` |
| Addresses of headings, labels of footnotes | `src/lib/headings.mjs` |
| Formulas | `src/lib/math.mjs` |
| Diagrams | `src/lib/mermaid.mjs`. `plex-widths.json` beside it holds the widths of the letters, made by `npx mermaid font-table` |
| Covers | `src/art/machines.ts` |
| Link pictures | `src/lib/share.ts` |

## Principles for changes

- **Simple, no hacks.** Use what the browser already does before writing code. Every rule lives in one place.
- **The build does the work, not the reader's browser.** A page works with scripts turned off.
- **Scrolling is left alone.** No listeners for scrolling, the wheel or touch, and no scroll containers around the page.
- **Nothing from other sites** is requested by a page.
- **Addresses are promises.** A published one doesn't change.
- **Covers are promises too.** Changing `src/art/machines.ts` or the seed redraws the covers of published essays.
- **The later decision wins.** When one changes, change DESIGN.md with the code, and remove what it replaces.
- **Fewer packages.** Add one only when the platform can't do the job.

## Publish

Every push to `main` builds and publishes the site, through `.github/workflows/deploy.yml`. It runs the same checks first, and a failure leaves the old site in place. Before a push:

1. `npm ci`, `npm run check` and `npm run build` pass.
2. Both indexes and an essay in each language look right in light and dark, on a wide screen and at 320 px.
3. No draft is in `dist/`, and nothing private is in the commit.

Settings > Pages > Source must be "GitHub Actions".
