import { defineMdastPlugin } from 'satteri';
import mermaid from 'mermaid';
import plex from './plex-widths.json' with { type: 'json' };

// Colors are in src/styles/blocks.css and colors.css. Here are only the sizes and the font that the labels are measured in.
const axis = { labelFontSize: 15, titleFontSize: 15, showTick: false };
mermaid.initialize({
  fontFamily: 'IBM Plex Sans Variable',
  fontSize: 15,
  flowchart: { wrappingWidth: 240 },
  xyChart: { width: 400, height: 300, xAxis: axis, yAxis: { ...axis, showAxisLine: false } },
  fontTables: [plex],
  deterministic: true,
});

/** A ```mermaid block. It is drawn at build time. Readers download no diagram script. */
export const mermaidPlugin = defineMdastPlugin({
  name: 'mermaid',
  code: async (node) => {
    if (node.lang !== 'mermaid') return;
    if (!/^\s*accDescr\b/m.test(node.value)) throw new Error(`A diagram needs an accDescr line, its words for a screen reader:\n${node.value}`);
    // With no id of ours, every id in the drawing starts with a hash of its source.
    await mermaid.prepare(node.value);
    return { raw: mermaid.renderSync(node.value).svg, mdxExpressions: false };
  },
});
