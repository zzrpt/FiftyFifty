import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { labSection } from './section.js';

function safeAreas() {
  const probe = h('div', { class: 'safe-probe' });
  document.body.append(probe);
  const style = getComputedStyle(probe);
  const values = [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft];
  probe.remove();
  return values.map((value) => Math.round(parseFloat(value))).join(', ');
}

function rows(t, env) {
  const yesNo = (value) => t(value ? 'lab.device.yes' : 'lab.device.no');
  return [
    [t('lab.device.viewport'), `${env.width} × ${env.height}`],
    [t('lab.device.ratio'), String(Math.round(env.pixelRatio * 100) / 100)],
    [t('lab.device.orientation'), t(env.portrait ? 'lab.device.portrait' : 'lab.device.landscape')],
    [t('lab.device.pointer'), t(env.coarse ? 'lab.device.touch' : 'lab.device.fine')],
    [t('lab.device.hover'), yesNo(env.hover)],
    [t('lab.device.safe'), safeAreas()],
    [t('lab.device.languages'), env.languages.join(', ')],
    [t('lab.device.features'), Object.entries(env.apis).map(([name, value]) => `${name}: ${yesNo(value)}`).join(', ')],
  ];
}

export function deviceSection({ t, environment, watchEnvironment }) {
  const list = h('dl', { class: 'lab__facts' });
  const status = h('span', { role: 'status' });
  const update = () => {
    list.replaceChildren(...rows(t, environment()).map(([term, value]) => h('div', {}, h('dt', { class: 'muted' }, term), h('dd', {}, value))));
  };
  const copy = async () => {
    const report = rows(t, environment()).map(([term, value]) => `${term}: ${value}`).join('\n');
    try {
      await navigator.clipboard.writeText(`${report}\n${navigator.userAgent}`);
      status.textContent = t('lab.device.copied');
    } catch {
      status.textContent = t('lab.device.copyFailed');
    }
  };
  // The view is not in the document yet; safe areas need it to be.
  const first = requestAnimationFrame(update);
  const unwatch = watchEnvironment(update);

  return {
    element: labSection(t('lab.device'), list, h('div', { class: 'row' }, button({ label: t('lab.device.copy'), onClick: copy }), status)),
    destroy: () => {
      cancelAnimationFrame(first);
      unwatch();
    },
  };
}
