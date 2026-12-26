/** Runs in the browser: the "copy link" control of an essay, and a copy button on every code block. */
async function copy(button: HTMLElement, text: string, fallback: () => void) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = button.dataset.done!;
    setTimeout(() => { button.textContent = button.dataset.label!; }, 1600);
  } catch { fallback(); }
}
for (const b of document.querySelectorAll<HTMLElement>('.share')) {
  const link = b.dataset.link!;
  // With no access to the clipboard, show the address selected, ready to copy by hand.
  b.addEventListener('click', () => copy(b, link, () => { b.textContent = link; getSelection()?.selectAllChildren(b); }));
}
for (const box of document.querySelectorAll<HTMLElement>('.code')) {
  const pre = box.querySelector('pre')!, words = box.closest<HTMLElement>('[data-copy]')!.dataset;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'copy'; b.textContent = b.dataset.label = words.copy!; b.dataset.done = words.copied!;
  b.addEventListener('click', () => copy(b, pre.innerText.trimEnd(), () => getSelection()?.selectAllChildren(pre)));
  box.append(b);
}
