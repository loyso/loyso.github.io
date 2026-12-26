import GithubSlugger from 'github-slugger';
import { defineHastPlugin } from 'satteri';
import { words } from './words.ts';

const wordsOf = (ctx) => words[ctx.fileURL?.pathname.endsWith('.ru.mdx') ? 'ru' : 'en'];

/** Gives every heading its address, and footnotes their labels in the essay's language. */
export const headingPlugin = () => {
  const slugger = new GithubSlugger();
  return defineHastPlugin({
    name: 'headings',
    element: [
      {
        filter: ['h2', 'h3', 'h4', 'h5', 'h6'],
        visit(node, ctx) {
          if (node.properties.id === 'footnote-label') ctx.setField(node, 'children', [{ type: 'text', value: wordsOf(ctx).notes }]);
          // The no-break spaces from type.mjs would vanish from the address and glue two words together.
          else ctx.setProperty(node, 'id', slugger.slug(ctx.textContent(node).replace(/\u00a0/g, ' ')));
        },
      },
      {
        filter: ['a'],
        visit(node, ctx) {
          const label = node.properties.ariaLabel;
          if (node.properties.dataFootnoteBackref !== undefined && label) ctx.setProperty(node, 'ariaLabel', label.replace('Back to reference', wordsOf(ctx).backToNote));
        },
      },
    ],
  });
};
