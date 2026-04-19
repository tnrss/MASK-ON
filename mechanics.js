import { LABEL_MIN, LABEL_MAX } from './constants.js';
import { state } from './state.js';

export function clampLabel(n) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(LABEL_MIN, Math.min(LABEL_MAX, n));
}

export function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function safeFilename(name) {
  const base = (name || 'character').toString().trim() || 'character';
  return base.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
}

export function getMarkedConditionCount() {
  return Object.values(state.conditions).filter(Boolean).length;
}
