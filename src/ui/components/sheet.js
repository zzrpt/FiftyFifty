import { h } from '../dom.js';
import { button } from './button.js';

let sequence = 0;

/**
 * Modal sheet or dialog. It never closes itself: it asks through `onRequestClose`,
 * so browser history stays the single source of truth.
 */
export function createSheet({ onRequestClose }) {
  sequence += 1;
  const titleId = `sheet-title-${sequence}`;
  const dialog = h('dialog', { class: 'sheet', 'aria-labelledby': titleId });
  let opener = null;
  let closing = false;

  const focusKeyOf = (element) => element?.getAttribute?.('data-focus-key');
  const findByKey = (root, key) => key && root.querySelector(`[data-focus-key="${key}"]`);

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    onRequestClose();
  });
  // Browsers may force a dialog shut after repeated Escape presses.
  dialog.addEventListener('close', () => { if (!closing) onRequestClose(); });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) onRequestClose(); });

  return {
    open() {
      opener = document.activeElement;
      document.body.append(dialog);
      dialog.showModal();
    },
    /** Replaces the content, keeping scroll position and focus. */
    render({ title, closeLabel, content }) {
      const focused = focusKeyOf(document.activeElement);
      const scroll = dialog.querySelector('.sheet__body')?.scrollTop ?? 0;
      const body = h('div', { class: 'sheet__body' }, content);
      dialog.replaceChildren(
        h('div', { class: 'sheet__header' },
          h('h2', { id: titleId }, title),
          button({ label: closeLabel, iconName: 'close', iconOnly: true, variant: 'quiet', onClick: onRequestClose, focusKey: 'sheet-close' })),
        body,
      );
      body.scrollTop = scroll;
      findByKey(dialog, focused)?.focus();
    },
    close() {
      closing = true;
      dialog.close();
      dialog.remove();
      // The opener may have been re-rendered, for example after a language change.
      const target = opener?.isConnected ? opener : findByKey(document, focusKeyOf(opener));
      target?.focus();
    },
  };
}
