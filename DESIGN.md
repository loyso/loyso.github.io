---
version: alpha
name: loyso
description: A two-language home for essays. Concrete, square and quiet, so that the text is what you see.
colors:
  primary: "{colors.light.accent}"
  on-topic: "#000000"
  light:
    bg: "#e8eae0"
    surface: "#dadcd2"
    text: "#1b211e"
    muted: "#505550"
    accent: "#a33e12"
    second: "#2f5f66"
    engineering: "#d2571e"
    systems: "#7fb0a0"
    research: "#e8be2a"
    ideas: "#4f7f86"
    concrete: "#b4b5aa"
    shade: "#16201c"
  dark:
    bg: "#161b19"
    surface: "#282e2b"
    text: "#d6dbd0"
    muted: "#9fa49c"
    accent: "#f08a4b"
    second: "#8fc4ca"
    engineering: "#d9622a"
    systems: "#86b8a7"
    research: "#ebc43a"
    ideas: "#5b8f96"
    concrete: "#858880"
    shade: "#0a0f0d"
typography:
  meta: { fontFamily: IBM Plex Sans, fontSize: 1rem, fontWeight: 400, lineHeight: 1.6 }
  code: { fontFamily: JetBrains Mono, fontSize: 0.90625rem, fontWeight: 400, lineHeight: 1.65 }
  sm:
    title: { fontFamily: Sofia Sans Extra Condensed, fontSize: 2.75rem, fontWeight: 800, lineHeight: 0.94 }
    index-title: { fontFamily: Sofia Sans Extra Condensed, fontSize: 2rem, fontWeight: 800, lineHeight: 1 }
    heading: { fontFamily: Sofia Sans Extra Condensed, fontSize: 2.25rem, fontWeight: 800, lineHeight: 0.98 }
    subheading: { fontFamily: Sofia Sans Extra Condensed, fontSize: 1.75rem, fontWeight: 800, lineHeight: 0.98 }
    body: { fontFamily: IBM Plex Sans, fontSize: 1.125rem, fontWeight: 400, lineHeight: 1.65 }
  lg:
    title: { fontFamily: Sofia Sans Extra Condensed, fontSize: 4.75rem, fontWeight: 800, lineHeight: 0.94 }
    index-title: { fontFamily: Sofia Sans Extra Condensed, fontSize: 2.75rem, fontWeight: 800, lineHeight: 1 }
    heading: { fontFamily: Sofia Sans Extra Condensed, fontSize: 2.625rem, fontWeight: 800, lineHeight: 0.98 }
    subheading: { fontFamily: Sofia Sans Extra Condensed, fontSize: 1.9375rem, fontWeight: 800, lineHeight: 0.98 }
    body: { fontFamily: IBM Plex Sans, fontSize: 1.1875rem, fontWeight: 400, lineHeight: 1.7 }
spacing:
  column: 680px
  gutter: 20px
  paragraph: 1.2em
  line: 2px
rounded:
  none: 0px
motion:
  surface-enter: { duration: 180ms, timingFunction: ease }
components:
  page: { backgroundColor: "{colors.light.bg}", textColor: "{colors.light.text}", typography: "{typography.lg.body}", width: "{spacing.column}" }
  language-switch: { textColor: "{colors.light.muted}", typography: "{typography.meta}" }
  theme-switch: { textColor: "{colors.light.muted}", size: 44px }
  code-block: { backgroundColor: "{colors.light.surface}", textColor: "{colors.light.text}", typography: "{typography.code}", rounded: "{rounded.none}" }
  table-head: { backgroundColor: "{colors.light.engineering}", textColor: "{colors.on-topic}" }
---

# Design

The site's look and behavior, for people and for agents. The format is [DESIGN.md](https://github.com/google-labs-code/design.md). The code is the source of the values above, and `npm run check` fails when the colors here and in `src/styles/colors.css` differ. How the site is built is in the [README](README.md).

## Overview

A home for essays on engineering, systems, research and ideas. The page should disappear and leave the text.

- Technological, brutalist, cubist, industrial. Square corners, straight lines, flat color.
- Two layers. The first is a plain index: title, date, topic. Each essay is a page of its own.
- An essay is one continuous text, with a way back to the index and a link to copy at its end.
- When in doubt, leave it out.

## Colors

The palette is Reactor 4: concrete, soot, rust and warning paint.

- Light and dark have the same names. Components above point to the light value; in the dark theme they take the dark one.
- The reader's system picks the theme. One small switch overrides it, and choosing the system's own theme again forgets the override. A saved theme never flashes the other one.
- The page is concrete gray, never white or black. The dark theme is softened at both ends, so that letters don't glow.
- Each topic has a color: engineering is orange, systems green, research yellow, ideas blue. It leads the cover and the heads of tables. It is never the color of text.
- `accent` is for links. `second` is for a second line in a figure and for strings in code.
- Diagrams are the one place for pastels: six pairs of a fill and a line, the same in both themes, with dark words on the fill.
- All text has a contrast of at least 4.5 to 1 in both themes.

## Typography

- Text, dates and tables are IBM Plex Sans. Titles and headings are Sofia Sans Extra Condensed. Code is JetBrains Mono. All three have Cyrillic and are served by this site.
- `sm` is a phone, up to 600 px wide. The title and the index titles grow smoothly between the two sizes.
- All text sizes are in rem, so everything follows the size the reader has set in the browser. Titles stop growing before a phone runs out of width.
- A heading has about four times as much room above it as below, so it belongs to the text it opens.
- Lines are left-aligned and ragged. Titles are balanced, and paragraphs don't end on a lonely word.
- Russian lines don't end on a one-letter word and don't start with a dash. Long Russian words are hyphenated on phones.

## Layout

- One centered column of 680 px, about 72 characters a line. A phone keeps a 20 px margin on each side, and nothing sticks out sideways at 320 px.
- Only a figure marked `wide` and side notes leave the column, on wide screens. A figure marked `big` takes the whole window. Below 1200 px it moves sideways in its panel, and a line above it shows it whole. Wide tables, code and formulas move sideways in a box of their own.

**Addresses.** English has no prefix. Russian starts with `/ru/`. Everything after it is the same.

| Page | English | Russian |
| --- | --- | --- |
| Index | `/` | `/ru/` |
| Essay | `/my-essay/` | `/ru/my-essay/` |
| Feed | `/rss.xml` | `/ru/rss.xml` |
| Link picture | `/my-essay/og.png` | `/ru/my-essay/og.png` |

- An essay's address is its title in kebab case. People share it, so it doesn't change.
- Each index lists only the essays that exist in its language, newest first. The way back from an essay leads to the index of its language.
- A heading has an address too, made from its words: `#my-heading`.
- No redirects by browser language. A link opens the language it was sent in.
- A missing page answers in both languages, because the server has one page for all of them.

## Elevation & Depth

Flat: no shadows, no gradients on surfaces, no blur. Things are set apart by a 2 px line or by `surface`. Depth belongs to the covers alone.

## Shapes

Every corner is square. Lines are 2 px in the color of the text, and hairlines appear only inside tables.

## Motion

- One transition: a 0.18 s fade between pages, done by the browser.
- **Scrolling belongs to the browser.** The document is the only thing that scrolls up and down, and nothing listens to scrolling, the wheel, touch or a CSS scroll timeline. That leaves scrolling to the compositor, off the main thread.
- Readers who ask for less motion don't get the fade.

## Components

- **Language switch:** "en · ru", in small lowercase letters, at the top of each index and beside the date of an essay that exists in both languages. The language being read is darker and isn't a link. An essay in one language shows no switch.
- **Feed link:** "en rss" at the foot of the English index, "ru rss" at the foot of the Russian one. The feeds are titled "loyso" and "loyso · ru". Essay pages don't show a feed link.
- **One line, one job:** "en · ru" is the only switch, and it changes the whole page, feed included. Following the site has a line of its own.
- **Quiet links:** the switch, the feed link and the end of an essay have no color. They are underlined or darken when found, and the area to tap is about 46 px high.
- **Theme switch:** a half-filled square in the header. It is hidden without scripts, because it can't work.
- **Cover:** a machine built from small cubes, seen from above at an angle. There are four: Interlock (locked frames), Monolith (a concrete tower), Gears, and Reactor (a core in a cage). The address is the seed: it picks the machine, its size, its layout and the order of its colors. So an address always gives the same cover, in both languages and on the link picture. It should show a few large shapes that can be named at a glance.
- **Index row:** title, date and topic between 2 px lines. No covers, because the list reads calmer without them.
- **Building blocks of an essay:** callouts, figures, diagrams, tables, code, formulas, side notes, footnotes and a part that opens on a tap. Side notes sit in the margin on a wide screen and open on a tap elsewhere. Boxes in a diagram have soft corners, so they read as things and not as parts of the page.
- **Picture:** fills the column, with no frame, in its own colors in both themes. It keeps its place while it loads, and its text description says what it shows. It lies in the essay's folder, at least 680 px wide where possible, and the build makes it light.
- **Focus:** a 3 px outline on everything the keyboard reaches. A link hidden in the text turns dark instead. "Skip to content" comes first.
- **Paper:** prints in light colors, without the controls.

## Do's and Don'ts

- Do keep text and links working with scripts turned off.
- Do write every label in both languages.
- Do test a change at 320 px, in both themes and in both languages.
- Don't load anything from other sites: no trackers, no font services, no embeds.
- Don't add scroll listeners, CSS scroll timelines, smooth-scrolling scripts, page flipping or saved reading positions.
- Don't bring back what was tried and dropped: pastel colors, carpet-like patterns, a book serif, a stream of whole posts, tiles, topic pages, contents lists, counters and a reading progress line (CSS `animation-timeline: scroll()` froze scrolling in Chrome Desktop).
