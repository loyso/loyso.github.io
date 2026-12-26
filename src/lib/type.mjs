import { defineMdastPlugin } from 'satteri';

const name = /[A-Z][A-Za-z]*-\d[\w.]*\w|[A-Z][A-Za-z]*-\d/g;
// Raw HTML loses the spaces at its ends, so those are written as entities.
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/^ | $/g, '&#32;').replace(/^\u00a0|\u00a0$/g, '&nbsp;');

/** Russian lines don't end on a one-letter word and don't start with a dash. Both are held by a no-break space. */
export const tie = (s) => s.replace(/(?<![\p{L}\d])([авикосуяАВИКОСУЯ]) (?=\S|$)/gu, '$1\u00a0').replace(/(?<=\S|^) (?=— )/g, '\u00a0');

/** Small typesetting in the text of an essay: the ties above, and names like GPT-6.3 kept on one line, because browsers break them after the hyphen. */
export const typePlugin = defineMdastPlugin({
  name: 'type',
  text: (node) => {
    const text = escape(/[а-яё]/i.test(node.value) ? tie(node.value) : node.value);
    const raw = text.replace(name, '<span class="name">$&</span>');
    if (raw !== escape(node.value)) return { raw, mdxExpressions: false };
  },
});
