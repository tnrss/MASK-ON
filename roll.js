import { state } from './state.js';
import { gameData } from './data.js';
import {
  SPECIAL_MOVES,
  NOVA_BURN_MOVE,
  INNOCENT_PATH_MOVES,
  BASIC_MOVE_LABEL_OVERRIDES,
} from './constants.js';
import { clampLabel } from './utils.js';
import { getMarkedConditionCount } from './mechanics.js';
import { joinedPartnerMoves } from './playbook-sheet.js';

const CORE_LABEL_KEYS = ['danger', 'freak', 'savior', 'superior', 'mundane'];

function hasSelectedMove(moveId, requiredPlaybookId = null) {
  const inOwn = Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes(moveId)
    && (!requiredPlaybookId || state.playbook === requiredPlaybookId);
  if (inOwn) return true;
  const inOther = Array.isArray(state.otherPlaybookMoves)
    && state.otherPlaybookMoves.some((entry) => entry.moveId === moveId
      && (!requiredPlaybookId || entry.playbookId === requiredPlaybookId));
  return inOther;
}

function getProtegeMentorLabel(fieldKey) {
  const raw = String(state.playbookFields?.the_protege?.[fieldKey] || '').trim().toLowerCase();
  return CORE_LABEL_KEYS.includes(raw) ? raw : '';
}

function hasNovaFlare(flareId) {
  if (state.playbook !== 'the_nova') return false;
  return Array.isArray(state.nova?.flares)
    && state.nova.flares.some((f) => f?.id === flareId && Boolean(f.checked));
}

export function getMoveNameById(moveId) {
  if (!gameData) return moveId;
  if (gameData.basic_moves?.[moveId]?.name) return gameData.basic_moves[moveId].name;
  if (moveId === 'reject_influence') return "Reject Someone's Influence";
  if (moveId === 'take_a_powerful_blow') return 'Take a Powerful Blow';
  if (moveId === NOVA_BURN_MOVE.id) return NOVA_BURN_MOVE.name;
  return moveId;
}

export function getMoveById(actionId) {
  if (!actionId) return null;
  if (SPECIAL_MOVES[actionId]) return SPECIAL_MOVES[actionId];
  if (actionId === NOVA_BURN_MOVE.id && state.playbook === 'the_nova') return NOVA_BURN_MOVE;

  for (const pathMove of Object.values(INNOCENT_PATH_MOVES)) {
    if (pathMove.id === actionId) return pathMove;
  }

  if (actionId.startsWith('joined::')) {
    const move = joinedPartnerMoves(state, gameData).find((item) => item.id === actionId);
    return move ? { ...move, sourceMoveId: actionId.split('::')[2], category: 'playbook' } : null;
  }

  if (actionId.startsWith('other::')) {
    const [, playbookId, moveId] = actionId.split('::');
    const selected = (state.otherPlaybookMoves || []).some((entry) => entry.playbookId === playbookId && entry.moveId === moveId);
    if (!selected) return null;
    const move = gameData?.playbooks?.[playbookId]?.playbook_moves?.find((item) => item.id === moveId);
    if (move) return { ...move, id: actionId, sourceMoveId: moveId, category: 'playbook' };
    return null;
  }

  const bm = gameData?.basic_moves?.[actionId];
  if (bm) return { id: actionId, ...bm, category: 'basic' };

  const am = gameData?.adult_moves?.[actionId];
  if (am) return { id: actionId, ...am, category: 'adult' };

  const pb = gameData?.playbooks?.[state.playbook];
  const pbm = (pb?.playbook_moves || []).find((m) => m.id === actionId);
  if (pbm) return { ...pbm, id: pbm.id, category: 'playbook' };

  return null;
}

export function computeConditionPenalty(actionId) {
  if (!gameData) return { total: 0, breakdown: [] };

  const conds = gameData.system?.conditions || {};
  let total = 0;
  const breakdown = [];

  for (const [key, marked] of Object.entries(state.conditions)) {
    if (!marked) continue;
    const c = conds[key];
    const moves = c?.penalty_moves || [];
    if (moves.includes(actionId)) {
      total -= 2;
      breakdown.push({ condition: key, value: -2 });
    }
  }

  return { total, breakdown };
}

export function computeMoveBonuses(actionId) {
  let total = 0;
  const breakdown = [];

  // Delinquent: "I don't care what you think!" — +2 to Reject Influence.
  if (actionId === 'reject_influence' && hasSelectedMove('i_dont_care_what_you_think')) {
    total += 2;
    breakdown.push({ value: 2, source: "I don't care what you think!" });
  }

  // Nomad: Putting Down Roots — reject Influence at -2 by default.
  if (actionId === 'reject_influence' && state.playbook === 'the_nomad') {
    total -= 2;
    breakdown.push({ value: -2, source: 'Putting Down Roots' });
  }

  // Newborn: Damage — while Damaged is marked, take +1 to Take a Powerful Blow (higher is worse).
  if (actionId === 'take_a_powerful_blow' && hasSelectedMove('damage') && Boolean(state.newborn?.damaged)) {
    total += 1;
    breakdown.push({ value: 1, source: 'Damaged' });
  }

  // Innocent: Spit in the Face — flat +2.
  const move = getMoveById(actionId);
  if (move?.flatBonus) {
    total += Number(move.flatBonus);
    breakdown.push({ value: Number(move.flatBonus), source: move.name });
  }

  return { total, breakdown };
}

export function computeOngoingBonuses() {
  let total = 0;
  const breakdown = [];

  // Janus: Game face — +1 ongoing toward your committed goal while active.
  if (state.playbook === 'the_janus'
    && Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes('game_face')
    && Boolean(state.janus?.gameFaceActive)) {
    total += 1;
    breakdown.push({ value: 1, source: 'Game face' });
  }

  // Harbinger: 21st century studies — +1 ongoing while acting on answers.
  if (state.playbook === 'the_harbinger'
    && Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes('twenty_first_century_studies')
    && Boolean(state.harbinger?.futureStudiesActive)) {
    total += 1;
    breakdown.push({ value: 1, source: '21st century studies' });
  }

  // Soldier: It kinda feels personal — +1 ongoing vs the betrayer while active.
  if (state.playbook === 'the_soldier'
    && Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes('it_kinda_feels_personal')
    && Boolean(state.soldier?.personalOngoing)) {
    total += 1;
    breakdown.push({ value: 1, source: 'It kinda feels personal' });
  }

  // Soldier: Ask for Resources (10+) — +1 ongoing to deploying them while active.
  if (state.playbook === 'the_soldier'
    && Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes('ask_for_resources')
    && Boolean(state.soldier?.resourcesOngoing)) {
    total += 1;
    breakdown.push({ value: 1, source: 'Ask for Resources' });
  }

  return { total, breakdown };
}

export function getLabelOverrideInfo(move) {
  if (!move) return { choices: ['none'], sources: [] };

  if (move.id === 'take_a_powerful_blow' || move.id === NOVA_BURN_MOVE.id) {
    return { choices: ['conditions_count'], sources: ['conditions'] };
  }

  if (move.id === 'fireside_chat' || move.sourceMoveId === 'fireside_chat') {
    const label = getProtegeMentorLabel('embodies');
    return { choices: [label || 'none'], sources: ['mentor'] };
  }

  const base = move.label || 'none';
  const choices = [base];
  const sources = [];

  const addChoice = (labelKey, sourceName) => {
    if (!labelKey) return;
    if (!choices.includes(labelKey)) choices.push(labelKey);
    if (sourceName && !sources.includes(sourceName)) sources.push(sourceName);
  };

  for (const o of BASIC_MOVE_LABEL_OVERRIDES) {
    if (o.basicMoveId !== move.id) continue;
    if (!hasSelectedMove(o.modifierMoveId, o.playbookId || null)) continue;
    for (const choice of o.choices) addChoice(choice, o.modifierMoveId);
  }

  // Protégé dynamic mentor-label overrides
  if (move.id === 'comfort_or_support' && hasSelectedMove('heroic_tradition')) {
    const embodies = getProtegeMentorLabel('embodies');
    if (embodies) addChoice(embodies, 'heroic_tradition');
  }
  if (move.id === 'directly_engage_a_threat' && hasSelectedMove('venting') && Boolean(state.conditions?.angry)) {
    const denies = getProtegeMentorLabel('denies');
    if (denies) addChoice(denies, 'venting');
  }

  // Nova Flare label overrides (spend 1 Burn)
  if (move.id === 'directly_engage_a_threat' && hasNovaFlare('reality_storm')) {
    addChoice('freak', 'flare:Reality storm (1 Burn)');
  }
  if (move.id === 'defend_someone' && hasNovaFlare('shielding')) {
    addChoice('freak', 'flare:Shielding (1 Burn)');
  }

  // Bull's Heart role overrides
  const bullRoles = Array.isArray(state.bull?.roles) ? state.bull.roles : [];
  const bullHeartTarget = state.playbook === 'the_bull' && Boolean(state.bull?.heartTarget);
  if (bullHeartTarget && bullRoles.includes('Defender') && move.id === 'defend_someone') {
    addChoice('danger', "Bull's Heart: Defender");
  }
  if (bullHeartTarget && bullRoles.includes('Enabler') && move.id === 'provoke_someone') {
    addChoice('danger', "Bull's Heart: Enabler");
  }

  // Soldier: when acting on orders, you can use Soldier instead of the normal label.
  const canOfferSoldier = state.playbook === 'the_soldier'
    && base !== 'none'
    && base !== 'conditions_count'
    && base !== 'soldier'
    && move.id !== 'reject_influence';
  if (canOfferSoldier) addChoice('soldier', 'soldier_override');

  return { choices, sources };
}

export function getActiveLabelForMove(move) {
  if (!move) return { labelKey: 'none', source: 'none' };

  if (move.id === 'take_a_powerful_blow' || move.id === NOVA_BURN_MOVE.id) {
    return { labelKey: 'conditions_count', source: 'conditions' };
  }

  if (move.id === 'fireside_chat' || move.sourceMoveId === 'fireside_chat') {
    const label = getProtegeMentorLabel('embodies');
    return { labelKey: label || 'none', source: 'mentor' };
  }

  const base = move.label || 'none';
  const { choices, sources } = getLabelOverrideInfo(move);

  const picked = state.labelChoiceByBasicMove?.[move.id];
  const labelKey = choices.includes(picked) ? picked : choices[0];

  if (labelKey === 'soldier' && state.playbook === 'the_soldier' && base !== 'soldier') {
    return { labelKey, source: 'soldier_override' };
  }
  if (labelKey !== base && sources.length) {
    return { labelKey, source: `move:${sources.join('+')}` };
  }
  return { labelKey, source: labelKey === 'none' ? 'none' : 'base' };
}

export function getRollContext(actionId, {
  forward = 0,
  manualOngoing = state.ongoingMod,
  otherMod = 0,
  bullHeartBonus = 0,
  hasInfluenceOverTarget = false,
  teamPool = state.teamPool,
  wantSpendTeam = false,
  wantPlus2 = false,
} = {}) {
  const move = getMoveById(actionId);
  if (!move) return null;

  const { labelKey } = getActiveLabelForMove(move);
  const labelMod = labelKey === 'conditions_count'
    ? getMarkedConditionCount()
    : (labelKey === 'none' ? 0 : clampLabel(Number(state.labels[labelKey] ?? 0)));

  const penaltyInfo = computeConditionPenalty(actionId);
  const bonusInfo = computeMoveBonuses(actionId);
  const ongoingInfo = computeOngoingBonuses();
  const normalizedForward = Number(forward) || 0;
  const normalizedManualOngoing = Number(manualOngoing) || 0;
  const ongoing = normalizedManualOngoing + ongoingInfo.total;
  const normalizedOtherMod = Number(otherMod) || 0;
  const normalizedBullHeartBonus = Number(bullHeartBonus) || 0;
  const influenceBonus = Boolean(hasInfluenceOverTarget) && actionId !== 'take_a_powerful_blow' && actionId !== NOVA_BURN_MOVE.id ? 1 : 0;
  const normalizedTeamPool = Math.max(0, Number(teamPool) || 0);

  const hasTroublemaker = hasSelectedMove('troublemaker');
  const hasWontLetYouDown = hasSelectedMove('wont_let_you_down');
  const usePlus2 = Boolean(wantPlus2) && (hasTroublemaker || hasWontLetYouDown);
  const desiredTeamBonus = usePlus2 ? 2 : 1;
  const teamCost = usePlus2 && hasWontLetYouDown && !hasTroublemaker ? 2 : 1;
  const spendTeam = Boolean(wantSpendTeam) && normalizedTeamPool >= teamCost;
  const teamBonus = spendTeam ? desiredTeamBonus : 0;

  const totalModifier = labelMod
    + penaltyInfo.total
    + bonusInfo.total
    + ongoing
    + normalizedForward
    + teamBonus
    + normalizedBullHeartBonus
    + influenceBonus
    + normalizedOtherMod;

  return {
    actionId,
    move,
    labelKey,
    labelMod,
    penaltyInfo,
    bonusInfo,
    forward: normalizedForward,
    ongoingInfo,
    manualOngoing: normalizedManualOngoing,
    ongoing,
    otherMod: normalizedOtherMod,
    bullHeartBonus: normalizedBullHeartBonus,
    influenceBonus,
    hasInfluenceOverTarget: Boolean(hasInfluenceOverTarget),
    teamPool: normalizedTeamPool,
    wantSpendTeam: Boolean(wantSpendTeam),
    desiredTeamBonus,
    teamCost,
    spendTeam,
    teamBonus,
    totalModifier,
  };
}

export function roll2d6() {
  const d1 = 1 + Math.floor(Math.random() * 6);
  const d2 = 1 + Math.floor(Math.random() * 6);
  return { sum: d1 + d2, d1, d2 };
}

export function tierForTotal(n) {
  if (n >= 10) return '10+';
  if (n >= 7) return '7-9';
  return '6-';
}

export function badgeForTier(tier, { inverted = false } = {}) {
  if (inverted) {
    if (tier === '10+') return { cls: 'bad', text: '10+ (Severe)' };
    if (tier === '7-9') return { cls: 'warn', text: '7–9 (Glancing)' };
    return { cls: 'good', text: '6 or less (Stand Strong)' };
  }
  if (tier === '10+') return { cls: 'good', text: '10+' };
  if (tier === '7-9') return { cls: 'warn', text: '7–9' };
  return { cls: 'bad', text: '6 or less' };
}
