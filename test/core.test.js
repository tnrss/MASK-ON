import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { setGameData } from '../data.js';
import * as data from '../data.js';
import * as roll from '../roll.js';
import * as mechanics from '../mechanics.js';
import * as stateModule from '../state.js';
import {
  LABEL_MIN,
  LABEL_MAX,
  formatPlaybookId,
  GM_SESSION1_PLAYBOOK_PROMPTS,
  BEACON_DRIVE_IDS,
} from '../constants.js';

const rulesFixture = JSON.parse(readFileSync(new URL('../masks_game_data.json', import.meta.url), 'utf8'));

function resetState() {
  const state = stateModule.state;
  state.playbook = '';
  state.selectedMoves = [];
  state.conditions = { afraid: false, angry: false, guilty: false, hopeless: false, insecure: false };
  state.labels = { danger: 0, freak: 0, savior: 0, superior: 0, mundane: 0 };
  state.labelChoiceByBasicMove = {};
  state.bull = { roles: [], heartTarget: false };
  state.janus = {};
  state.harbinger = {};
  state.soldier = {};
}

test.before(() => {
  setGameData(structuredClone(rulesFixture));
});

test('tierForTotal resolves boundary tiers', () => {
  assert.equal(roll.tierForTotal(6), '6-');
  assert.equal(roll.tierForTotal(7), '7-9');
  assert.equal(roll.tierForTotal(9), '7-9');
  assert.equal(roll.tierForTotal(10), '10+');
});

test('badgeForTier returns expected shapes', () => {
  assert.deepEqual(roll.badgeForTier('10+'), { cls: 'good', text: '10+' });
  assert.deepEqual(roll.badgeForTier('7-9'), { cls: 'warn', text: '7–9' });
  assert.deepEqual(roll.badgeForTier('6-'), { cls: 'bad', text: '6 or less' });
});

test('roll2d6 returns a two-d6 result shape', () => {
  const result = roll.roll2d6();
  assert.equal(typeof result.sum, 'number');
  assert.equal(typeof result.d1, 'number');
  assert.equal(typeof result.d2, 'number');
  assert.equal(result.sum, result.d1 + result.d2);
  assert.ok(result.d1 >= 1 && result.d1 <= 6);
  assert.ok(result.d2 >= 1 && result.d2 <= 6);
});

test('label shifts honor overrides and special moves', () => {
  resetState();
  const move = { id: 'directly_engage_a_threat', label: 'danger', category: 'basic' };
  assert.equal(roll.getActiveLabelForMove(move).labelKey, 'danger');

  stateModule.state.selectedMoves = ['strike_a_blow'];
  assert.ok(['danger', 'savior'].includes(roll.getActiveLabelForMove(move).labelKey));

  assert.deepEqual(roll.getActiveLabelForMove({ id: 'take_a_powerful_blow', label: 'none' }), { labelKey: 'conditions_count', source: 'conditions' });
  assert.deepEqual(roll.getActiveLabelForMove({ id: 'reject_influence', label: 'none' }), { labelKey: 'none', source: 'none' });
});

test('condition penalties use only their designated basic moves', () => {
  const expectedMoves = {
    afraid: ['directly_engage_a_threat'],
    angry: ['comfort_or_support', 'pierce_the_mask'],
    guilty: ['provoke_someone', 'assess_the_situation'],
    hopeless: ['unleash_your_powers'],
    insecure: ['defend_someone', 'reject_influence'],
  };

  for (const [condition, moveIds] of Object.entries(expectedMoves)) {
    assert.deepEqual(data.gameData.system.conditions[condition].penalty_moves, moveIds);
    resetState();
    stateModule.state.conditions[condition] = true;
    for (const moveId of moveIds) {
      assert.deepEqual(roll.computeConditionPenalty(moveId), {
        total: -2,
        breakdown: [{ condition, value: -2 }],
      });
    }
    for (const otherMove of Object.keys(data.gameData.basic_moves)) {
      if (!moveIds.includes(otherMove)) assert.equal(roll.computeConditionPenalty(otherMove).total, 0);
    }
  }

  resetState();
  stateModule.state.conditions.insecure = true;
  assert.equal(roll.computeConditionPenalty('reject_influence').total, -2);
  const rejectContext = roll.getRollContext('reject_influence');
  assert.equal(rejectContext.labelMod, 0);
  assert.equal(rejectContext.penaltyInfo.total, -2);
  assert.equal(rejectContext.totalModifier, -2);
});

test('active roll context combines modifiers without clamping the total', () => {
  resetState();
  stateModule.state.labels.danger = 99;
  stateModule.state.conditions.afraid = true;

  const context = roll.getRollContext('directly_engage_a_threat', {
    forward: 1,
    manualOngoing: 2,
    otherMod: -1,
    teamPool: 1,
    wantSpendTeam: true,
  });

  assert.equal(context.labelMod, 3);
  assert.equal(context.penaltyInfo.total, -2);
  assert.equal(context.teamBonus, 1);
  assert.equal(context.totalModifier, 4);

  const uncappedContext = roll.getRollContext('directly_engage_a_threat', { otherMod: 100 });
  assert.equal(uncappedContext.totalModifier, 101);
});

test('Take a Powerful Blow adds the number of marked Conditions and no Label', () => {
  resetState();
  stateModule.state.conditions = { afraid: true, angry: true, guilty: true, hopeless: true, insecure: true };

  const context = roll.getRollContext('take_a_powerful_blow');

  assert.equal(context.labelKey, 'conditions_count');
  assert.equal(context.labelMod, 5);
  assert.equal(context.totalModifier, 5);
  assert.equal(roll.tierForTotal(7 + context.totalModifier), '10+');
});

test('condition penalty values stay flat at -2 with no aggregate cap', () => {
  resetState();
  stateModule.state.conditions.afraid = true;
  stateModule.state.conditions.hopeless = true;
  const originalHopelessMoves = data.gameData.system.conditions.hopeless.penalty_moves;
  const originalAfraidValue = data.gameData.system.conditions.afraid.penalty_value;
  const originalHopelessValue = data.gameData.system.conditions.hopeless.penalty_value;
  try {
    assert.equal(roll.computeConditionPenalty('unleash_your_powers').total, -2);
    data.gameData.system.conditions.hopeless.penalty_moves = ['directly_engage_a_threat'];
    data.gameData.system.conditions.afraid.penalty_value = -9;
    data.gameData.system.conditions.hopeless.penalty_value = -7;
    assert.equal(roll.computeConditionPenalty('directly_engage_a_threat').total, -4);
  } finally {
    data.gameData.system.conditions.hopeless.penalty_moves = originalHopelessMoves;
    data.gameData.system.conditions.afraid.penalty_value = originalAfraidValue;
    data.gameData.system.conditions.hopeless.penalty_value = originalHopelessValue;
  }
});

test('move bonuses and ongoing bonuses stay deterministic', () => {
  resetState();
  stateModule.state.playbook = 'the_delinquent';
  stateModule.state.selectedMoves = ['i_dont_care_what_you_think'];
  assert.equal(roll.computeMoveBonuses('reject_influence').total, 2);

  resetState();
  stateModule.state.playbook = 'the_nomad';
  assert.equal(roll.computeMoveBonuses('reject_influence').total, -2);

  resetState();
  assert.equal(roll.computeOngoingBonuses().total, 0);
});

test('shared helpers clamp and normalize safely', () => {
  assert.equal(mechanics.clampLabel(5), LABEL_MAX);
  assert.equal(mechanics.clampLabel(-5), LABEL_MIN);
  assert.equal(mechanics.clampLabel(NaN), 0);
  assert.equal(mechanics.clampLabel(Infinity), 0);
  assert.equal(mechanics.clampLabel(LABEL_MIN), LABEL_MIN);
  assert.equal(mechanics.clampLabel(LABEL_MAX), LABEL_MAX);

  const exported = stateModule.stateForExport();
  assert.equal(exported.version, 1);
  assert.notStrictEqual(exported, stateModule.state);
  exported.labels.danger = 99;
  assert.notEqual(stateModule.state.labels.danger, 99);
});

test('sanitizeExternalState normalizes legacy payloads', () => {
  const normalized = stateModule.sanitizeExternalState({
    version: '2',
    labels: { danger: 99, superior: -99 },
    conditions: { afraid: 1, insecure: 0 },
    selectedMoves: ['keep', 3, null],
    teamPool: '4.8',
    ongoingMod: '7',
    playbook: 'the_soldier',
    diceMode: 'manual',
    labelChoiceByBasicMove: { directly_engage_a_threat: 'danger' },
  });

  assert.equal(normalized.version, 2);
  assert.equal(normalized.labels.danger, 3);
  assert.equal(normalized.labels.superior, -2);
  assert.equal(normalized.conditions.afraid, true);
  assert.equal(normalized.conditions.insecure, false);
  assert.deepEqual(normalized.selectedMoves, ['keep']);
  assert.equal(normalized.teamPool, 4);
  assert.equal(normalized.ongoingMod, 7);
  assert.equal(normalized.playbook, 'the_soldier');
  assert.equal(normalized.diceMode, 'manual');
  assert.deepEqual(normalized.labelChoiceByBasicMove, { directly_engage_a_threat: 'danger' });
});

test('ensurePlaybookDataDefaults fills playbook trackers', () => {
  const target = {
    playbook: 'the_bull',
    creation: { playbookId: 123, addOneLabel: null, addOneDone: 0 },
    beacon: { drives: [{ text: 'Lead the team successfully in battle', checked: true }], strikeReward: 'influence' },
    brain: { shame: 'shame' },
    bull: { role: 'Enabler', roles: ['Enabler', 'Invalid'] },
    doomed: {
      doomsigns: [{ text: 'Dark Visions', checked: true }, { text: 'Custom Doom', checked: true }],
      sanctuary: { features: ['one'], downsides: ['down'], notes: 123 },
    },
    harbinger: { connectingDots: 'legacy notes', connections: [{ name: 1, futureRole: 2 }] },
    janus: { obligations: [{ name: 'Duty', boxes: [1, 0, 1, 0, 1] }] },
    joined: { influence: 'less', copiedPartner: 1, shifted: '' },
    legacy: { legacyName: 'Old Guard', legacyMembers: ['A', 'B', 'C'] },
    newborn: { lessons: ['first', { mentor: 1, lesson: 2 }] },
  };

  stateModule.ensurePlaybookDataDefaults(target);

  assert.equal(target.creation.playbookId, 'the_bull');
  assert.equal(target.creation.addOneLabel, 'danger');
  assert.equal(target.creation.addOneDone, false);
  assert.deepEqual(target.beacon.activeDriveIds, ['lead_team_successfully_in_battle']);
  assert.equal(target.beacon.strikeReward, 'take_influence');
  assert.equal(target.brain.shameType, 'shame');
  assert.equal(target.bull.roles[0], 'Enabler');
  assert.equal(target.doomed.doomsigns.darkVisions, true);
  assert.ok(target.doomed.doomsigns.custom.includes('Custom Doom'));
  assert.equal(target.doomed.sanctuary.notes, '123');
  assert.equal(target.harbinger.notes, 'legacy notes');
  assert.equal(target.harbinger.connections.length, 4);
  assert.equal(target.janus.obligations.length, 3);
  assert.equal(target.joined.influence, 'less');
  assert.equal(target.legacy.name, 'Old Guard');
  assert.equal(target.newborn.lessons.length, 4);
});

test('constants helpers stay stable', () => {
  assert.equal(formatPlaybookId('the_soldier'), 'Soldier');
  assert.equal(formatPlaybookId(''), '');
  assert.ok(Array.isArray(GM_SESSION1_PLAYBOOK_PROMPTS));
  assert.ok(BEACON_DRIVE_IDS instanceof Set);
});

test('sanitizeExternalState rejects non-objects and normalizes malformed fields', () => {
  assert.throws(() => stateModule.sanitizeExternalState(null), /JSON object/);
  assert.throws(() => stateModule.sanitizeExternalState([]), /JSON object/);

  const normalized = stateModule.sanitizeExternalState({
    version: 'Infinity',
    labels: { danger: 'Infinity', freak: -100 },
    conditions: { afraid: 'false' },
    selectedMoves: ['valid', {}, null],
    teamPool: '-5',
    ongoingMod: 'not-a-number',
    diceMode: 'unknown',
    labelChoiceByBasicMove: [],
  });

  assert.equal(normalized.version, 0);
  assert.equal(normalized.labels.danger, 0);
  assert.equal(normalized.labels.freak, LABEL_MIN);
  assert.equal(normalized.conditions.afraid, false);
  assert.deepEqual(normalized.selectedMoves, ['valid']);
  assert.equal(normalized.teamPool, 0);
  assert.equal(normalized.ongoingMod, 0);
  assert.equal(normalized.diceMode, 'virtual');
  assert.deepEqual(normalized.labelChoiceByBasicMove, {});
});

test('label shift plans enforce caps and locked Labels', () => {
  const capped = mechanics.planLabelShift(
    { danger: 3, freak: 0 },
    [],
    'danger',
    'freak',
  );
  assert.equal(capped.ok, true);
  assert.equal(capped.needsCondition, true);
  assert.deepEqual(capped.cappedLabels, [{ key: 'danger', value: 3 }]);
  assert.deepEqual(capped.labels, { danger: 3, freak: -1 });

  const locked = mechanics.planLabelShift(
    { danger: 0, freak: 0 },
    ['danger'],
    'danger',
    'freak',
  );
  assert.deepEqual(locked, { ok: false, reason: 'locked' });

  const bottomCap = mechanics.planLabelShift(
    { danger: 0, freak: -2 },
    [],
    'danger',
    'freak',
  );
  assert.deepEqual(bottomCap.cappedLabels, [{ key: 'freak', value: -2 }]);
  assert.deepEqual(bottomCap.labels, { danger: 1, freak: -2 });
});

test('manual 2d6 total accepts only valid sums and potential marks once', () => {
  assert.equal(mechanics.normalizeManualDiceTotal('2'), 2);
  assert.equal(mechanics.normalizeManualDiceTotal('12'), 12);
  assert.equal(mechanics.normalizeManualDiceTotal('1'), null);
  assert.equal(mechanics.normalizeManualDiceTotal('13'), null);
  assert.equal(mechanics.normalizeManualDiceTotal('2.5'), null);

  const marked = mechanics.markPotentialTrack([false, false, false, false, false]);
  assert.equal(marked.didMark, true);
  assert.deepEqual(marked.track, [true, false, false, false, false]);
  assert.deepEqual(mechanics.markPotentialTrack(marked.track).track, [true, true, false, false, false]);
  assert.equal(mechanics.markPotentialTrack([true, true, true, true, true]).full, true);
});

test('structured Influence outcome helpers mutate only the target state', () => {
  const character = {
    forwardMod: 0,
    conditions: { afraid: true, angry: false, guilty: false, hopeless: false, insecure: false },
    influenceOverMe: [{ id: 'adult-1', name: 'Mentor', isAdult: true, notes: '' }],
  };
  assert.equal(mechanics.applyRejectInfluenceOutcome(character, 'forward'), true);
  assert.equal(character.forwardMod, 1);
  assert.equal(mechanics.applyRejectInfluenceOutcome(character, 'clear_condition', { conditionKey: 'afraid' }), true);
  assert.equal(character.conditions.afraid, false);
  assert.equal(mechanics.applyRejectInfluenceOutcome(character, 'cancel_influence', { targetId: 'adult-1' }), true);
  assert.deepEqual(character.influenceOverMe, []);
  assert.equal(mechanics.applyRejectInfluenceOutcome(character, 'cancel_influence', { targetId: 'missing' }), false);
});

test('advancement helpers gate Adult Moves and lift playbook move slots', () => {
  const character = {
    advancements: { standard: [true, true, true, false], adult: [false, false, false, false] },
    houseRulesAdultMoveOverride: false,
  };
  assert.equal(stateModule.hasAdultMoveAccess(character), false);
  assert.equal(stateModule.extraPlaybookMoveSlots(character), 2);
  assert.equal(stateModule.extraOtherPlaybookMoveSlots(character), 1);
  character.advancements.adult[2] = true;
  assert.equal(stateModule.hasAdultMoveAccess(character), true);
  character.advancements.adult[2] = false;
  character.houseRulesAdultMoveOverride = true;
  assert.equal(stateModule.hasAdultMoveAccess(character), true);
});

test('sanitizeExternalState adds safe defaults for legacy table-play state', () => {
  const legacy = stateModule.sanitizeExternalState({
    playbook: 'the_beacon',
    influenceNotes: 'Legacy free-text Influence notes',
  });
  assert.equal(legacy.influenceNotes, 'Legacy free-text Influence notes');
  assert.deepEqual(legacy.influenceOverMe, []);
  assert.deepEqual(legacy.influenceIHave, []);
  assert.deepEqual(legacy.lockedLabels, []);
  assert.deepEqual(legacy.momentOfTruth, {
    unlocked: false,
    used: false,
    unlockedSecond: false,
    usedSecond: false,
    customText: '',
  });
  assert.equal(legacy.forwardMod, 0);
  assert.equal(legacy.houseRulesAdultMoveOverride, false);
  assert.deepEqual(legacy.otherPlaybookMoves, []);
  assert.deepEqual(legacy.advancementChoices, { labelLockApplied: false, lockedLabel: '', bonusLabel: '' });
  assert.deepEqual(legacy.endOfSession, {
    completedAt: '',
    closerExplanation: '',
    selfImageExplanation: '',
    awayExplanation: '',
  });

  const updated = stateModule.sanitizeExternalState({
    momentOfTruth: { unlocked: true, used: true, customText: 'Use the playbook text.' },
    lockedLabels: ['danger', 'not_a_label'],
  });
  assert.deepEqual(updated.momentOfTruth, {
    unlocked: true,
    used: true,
    unlockedSecond: false,
    usedSecond: false,
    customText: 'Use the playbook text.',
  });
  assert.deepEqual(updated.lockedLabels, ['danger']);
});