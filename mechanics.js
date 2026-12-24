import { state } from './state.js';
import { clampLabel, isPlainObject } from './utils.js';
import { LABEL_MAX, LABEL_MIN } from './constants.js';

export { clampLabel, isPlainObject };

export function safeFilename(name) {
  const base = (name || 'character').toString().trim() || 'character';
  return base.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
}

export function getMarkedConditionCount() {
  return Object.values(state.conditions).filter(Boolean).length;
}

export function planLabelShift(labels, lockedLabels, upKey, downKey) {
  if (!upKey || !downKey || upKey === downKey) return { ok: false, reason: 'invalid' };
  const locked = new Set(Array.isArray(lockedLabels) ? lockedLabels : []);
  if (locked.has(upKey) || locked.has(downKey)) return { ok: false, reason: 'locked' };

  const upValue = clampLabel(Number(labels?.[upKey] ?? 0));
  const downValue = clampLabel(Number(labels?.[downKey] ?? 0));
  const upCapped = upValue + 1 > LABEL_MAX;
  const downCapped = downValue - 1 < LABEL_MIN;
  return {
    ok: true,
    needsCondition: upCapped || downCapped,
    cappedLabels: [
      ...(upCapped ? [{ key: upKey, value: LABEL_MAX }] : []),
      ...(downCapped ? [{ key: downKey, value: LABEL_MIN }] : []),
    ],
    labels: {
      [upKey]: upCapped ? upValue : upValue + 1,
      [downKey]: downCapped ? downValue : downValue - 1,
    },
  };
}

export function normalizeManualDiceTotal(value) {
  const total = Number(value);
  return Number.isInteger(total) && total >= 2 && total <= 12 ? total : null;
}

export function markPotentialTrack(track) {
  const next = Array.isArray(track) ? track.slice(0, 5).map(Boolean) : [];
  while (next.length < 5) next.push(false);
  const index = next.findIndex((marked) => !marked);
  if (index < 0) return { track: next, didMark: false, full: true };
  next[index] = true;
  return { track: next, didMark: true, full: false };
}

export function applyRejectInfluenceOutcome(targetState, choice, { targetId, conditionKey } = {}) {
  if (!targetState || typeof targetState !== 'object') return false;
  if (choice === 'forward') {
    targetState.forwardMod = (Number(targetState.forwardMod) || 0) + 1;
    return true;
  }
  if (choice === 'mark_potential') {
    const result = markPotentialTrack(targetState.potentialTrack);
    if (!result.didMark) return false;
    targetState.potentialTrack = result.track;
    return true;
  }
  if (choice === 'clear_condition' && targetState.conditions?.[conditionKey]) {
    targetState.conditions[conditionKey] = false;
    return true;
  }
  if (choice === 'mark_condition' && conditionKey && !targetState.conditions?.[conditionKey]) {
    targetState.conditions[conditionKey] = true;
    return true;
  }
  if (choice === 'cancel_influence' && targetId) {
    const entries = Array.isArray(targetState.influenceOverMe) ? targetState.influenceOverMe : [];
    const next = entries.filter((entry) => entry.id !== targetId);
    if (next.length === entries.length) return false;
    targetState.influenceOverMe = next;
    return true;
  }
  if (choice === 'cancel_and_forward') {
    if (targetId) {
      const entries = Array.isArray(targetState.influenceOverMe) ? targetState.influenceOverMe : [];
      targetState.influenceOverMe = entries.filter((entry) => entry.id !== targetId);
    }
    targetState.forwardMod = (Number(targetState.forwardMod) || 0) + 1;
    return true;
  }
  return false;
}
