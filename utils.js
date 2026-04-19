import { LABEL_MIN, LABEL_MAX } from './constants.js';

export function clampLabel(n) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(LABEL_MIN, Math.min(LABEL_MAX, n));
}

export function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}