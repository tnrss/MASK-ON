export const ctx = {};

export function initUiContext(els, cbs) {
  ctx.els = els;
  Object.assign(ctx, cbs);
}
