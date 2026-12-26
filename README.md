# loyso.github.io

Engineering, systems, research and ideas. Built with [Astro](https://astro.build), published by GitHub Pages.

## Work on it

```sh
npm install
npm run dev              # local site with live reload; drafts are visible
npm run build            # the site as it will be published, in dist/
npm run check            # types, and text contrast in every palette
npm run build:palettes   # one page with every palette and cover to compare, in preview/
```

## Add an article

Make a folder in `src/content/writing/`. Its name becomes the address: `my-article` is served at `/writing/my-article/`.
Put an `index.mdx` in it:

```mdx
---
title: The title
description: One or two sentences. Shown in lists, feeds and link previews.
date: 2027-01-15
topic: systems        # engineering, systems, research or ideas
lang: en              # or ru: sets the date, labels and contents heading
translation: my-ru    # optional: the folder of the same piece in the other language
cover: reactor        # optional: another machine than the site's gears
draft: true           # optional: leaves the piece out of the published site
---
```

This repository is public, so a draft is hidden from the site but can be read here.
Articles are numbered in date order. A backdated piece renumbers the ones after it.

Building blocks, no import needed: `<Side>`, `<Callout title="…">`, `<Figure caption="…" wide>`,
footnotes `[^name]`, math `$…$` and `$$…$$`, tables, and fenced code.
An interactive figure is a component in the article's own folder, imported at the top of its `index.mdx`.

## Change the look

| What | Where |
| --- | --- |
| Name, description, palette, covers, topics | `src/site.config.ts` |
| Colors, light and dark | `src/styles/palettes.css` |
| Layout and type | `src/styles/global.css` |
| Machines on the covers | `src/art/machines.ts` |

## Publishing

Every push to `main` builds and publishes the site, once Settings > Pages > Source is set to "GitHub Actions".
