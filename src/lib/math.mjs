import { defineMdastPlugin } from 'satteri';
import katex from 'katex';

const html = (tex, displayMode) => ({
  raw: katex.renderToString(tex, { displayMode, throwOnError: true }),
  mdxExpressions: false,
});

/** $inline$ and $$display$$ math, rendered at build time. Readers download no math script. */
export const mathPlugin = defineMdastPlugin({
  name: 'katex',
  inlineMath: (node) => html(node.value, false),
  math: (node) => html(node.value, true),
});
