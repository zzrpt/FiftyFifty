/**
 * Panels live in history state, so Back closes the panel before changing screen (SCR-002).
 * @param {Record<string, (data: any) => {title: string, closeLabel: string, content: unknown, footer?: unknown}>} definitions
 * @param {(options: {onRequestClose: () => void}) => {open: Function, render: Function, close: Function}} createSheet
 * @param {{onClose?: (name: string) => void}} options
 */
export function createPanels(definitions, createSheet, { onClose = () => {} } = {}) {
  let current = null;

  const close = () => {
    if (history.state?.panel) history.back();
  };

  const draw = () => current.sheet.render(definitions[current.name](current.data));

  const sync = () => {
    const name = history.state?.panel;
    if (current && current.name !== name) {
      const closed = current.name;
      current.sheet.close();
      current = null;
      onClose(closed);
    }
    if (!current && Object.hasOwn(definitions, name ?? '')) {
      const sheet = createSheet({ onRequestClose: close });
      current = { name, sheet, data: history.state.data };
      draw();
      sheet.open();
    }
  };

  window.addEventListener('popstate', sync);

  return {
    close,
    /**
     * Closes without going back, before a navigation that replaces the panel's history entry.
     * WebKit would otherwise carry the panel's state over to the new page.
     */
    discard() {
      history.replaceState(null, '');
      sync();
    },
    /** `data` must be cloneable: it is kept in history, so it survives a reload. */
    open(name, data) {
      if (history.state?.panel === name) return;
      history.pushState({ panel: name, data }, '');
      sync();
    },
    refresh() {
      if (current) draw();
    },
    sync,
  };
}
