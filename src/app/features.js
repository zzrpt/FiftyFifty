// Capability registry (LAY-013): every size, input and browser need is declared here.
// Duel minimums are measured with the longest recommended texts (D-029).
export const FEATURES = Object.freeze({
  app: { minWidth: 320 },
  facing: { minWidth: 360, minHeight: 620 },
  sideTouch: { minWidth: 900, minHeight: 560 },
  sideKeyboard: { minWidth: 800, minHeight: 480 },
  offline: { apis: ['serviceWorker'] },
});
