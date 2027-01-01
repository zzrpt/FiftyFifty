/**
 * Panels live in history state, so Back closes the panel before changing screen (SCR-002).
 * @param {Record<string, () => {title: string, closeLabel: string, content: unknown}>} definitions
 * @param {(options: {onRequestClose: () => void}) => {open: Function, render: Function, close: Function}} createSheet
 */
export function createPanels(definitions, createSheet) {
  let current = null;

  const close = () => {
    if (history.state?.panel) history.back();
  };

  const sync = () => {
    const name = history.state?.panel;
    if (current && current.name !== name) {
      current.sheet.close();
      current = null;
    }
    if (!current && Object.hasOwn(definitions, name ?? '')) {
      const sheet = createSheet({ onRequestClose: close });
      current = { name, sheet };
      sheet.render(definitions[name]());
      sheet.open();
    }
  };

  window.addEventListener('popstate', sync);

  return {
    open(name) {
      if (history.state?.panel === name) return;
      history.pushState({ panel: name }, '');
      sync();
    },
    refresh() {
      if (current) current.sheet.render(definitions[current.name]());
    },
    close,
    sync,
  };
}
