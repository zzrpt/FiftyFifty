/**
 * @typedef {{minWidth?: number, minHeight?: number, apis?: string[]}} Needs
 * @typedef {{width: number, height: number, coarse: boolean, apis: Record<string, boolean>}} Env
 * @typedef {{kind: 'width'|'height'|'api', need: number|string, fix: 'rotate'|'enlarge'|'device'|'browser'}} Missing
 */

/**
 * @param {Needs} needs
 * @param {Env} env
 * @returns {{ok: boolean, missing: Missing[]}}
 */
export function evaluate(needs, env) {
  const { minWidth = 0, minHeight = 0, apis = [] } = needs;
  const missing = [];
  const rotationFits = env.height >= minWidth && env.width >= minHeight;
  const sizeFix = !env.coarse ? 'enlarge' : rotationFits ? 'rotate' : 'device';

  if (env.width < minWidth) missing.push({ kind: 'width', need: minWidth, fix: sizeFix });
  if (env.height < minHeight) missing.push({ kind: 'height', need: minHeight, fix: sizeFix });
  for (const api of apis) {
    if (!env.apis[api]) missing.push({ kind: 'api', need: api, fix: 'browser' });
  }
  return { ok: missing.length === 0, missing };
}
