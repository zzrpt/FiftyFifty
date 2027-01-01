import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { fallbackNotice } from '../../components/fallback.js';
import { evaluate } from '../../../core/requirements.js';
import * as worker from '../../../platform/service-worker.js';
import { labSection } from './section.js';

export function serviceWorkerSection({ t, environment, features }) {
  const check = evaluate(features.offline, environment());
  if (!check.ok) {
    return { element: labSection(t('lab.sw'), fallbackNotice({ t, missing: check.missing, works: [{ label: t('nav.play'), href: '#/play' }] })) };
  }

  const status = h('p', { role: 'status' });
  const version = h('p', { class: 'muted' });
  const error = h('p', { role: 'alert' });
  let alive = true;

  const refresh = async () => {
    const current = await worker.getStatus();
    if (!alive) return;
    status.textContent = t('lab.sw.status', { state: t(`lab.sw.state.${current.state}`) });
    version.textContent = t('lab.sw.version', { version: current.version ?? '–' });
  };
  const run = (action) => async () => {
    error.textContent = '';
    try {
      await action();
      await refresh();
    } catch (failure) {
      error.textContent = t('lab.sw.failed', { message: failure.message });
    }
  };
  run(() => {})();

  return {
    element: labSection(t('lab.sw'),
      h('p', {}, t('lab.sw.help')),
      status,
      version,
      h('div', { class: 'row' },
        button({ label: t('lab.sw.install'), onClick: run(() => worker.register(refresh)) }),
        button({ label: t('lab.sw.check'), onClick: run(worker.checkForUpdate) }),
        button({ label: t('lab.sw.apply'), onClick: run(worker.applyUpdate) }),
        button({ label: t('lab.sw.remove'), onClick: run(worker.unregister) })),
      error),
    destroy: () => { alive = false; },
  };
}
