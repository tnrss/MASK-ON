import { state } from './state.js';
import { clampLabel, isPlainObject } from './utils.js';

export { clampLabel, isPlainObject };

export function safeFilename(name) {
  const base = (name || 'character').toString().trim() || 'character';
  return base.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
}

export function getMarkedConditionCount() {
  return Object.values(state.conditions).filter(Boolean).length;
}
