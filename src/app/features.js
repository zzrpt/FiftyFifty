// Capability registry (LAY-013): every size, input and browser need is declared here.
// Duel setups are added with their measured minimums in release 0.2.
export const FEATURES = Object.freeze({
  app: { minWidth: 320 },
  offline: { apis: ['serviceWorker'] },
});
