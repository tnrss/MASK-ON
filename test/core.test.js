import test from 'node:test';
import assert from 'node:assert/strict';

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

const rulesFixture = {
  system: {
    conditions: {
      afraid: { name: 'Afraid', penalty_moves: ['directly_engage_a_threat', 'unleash_your_powers'], penalty_value: -2 },
      angry: { name: 'Angry', penalty_moves: ['comfort_or_support', 'pierce_the_mask'], penalty_value: -2 },
      guilty: { name: 'Guilty', penalty_moves: ['provoke_someone', 'assess_the_situation'], penalty_value: -2 },
      hopeless: { name: 'Hopeless', penalty_moves: ['unleash_your_powers'], penalty_value: -2 },
      insecure: { name: 'Insecure', penalty_moves: ['defend_someone', 'reject_influence'], penalty_value: -2 },
    },
  },
  basic_moves: {
    directly_engage_a_threat: { name: 'Directly Engage a Threat', label: 'danger' },
    unleash_your_powers: { name: 'Unleash Your Powers', label: 'freak' },
    comfort_or_support: { name: 'Comfort or Support', label: 'mundane' },
    pierce_the_mask: { name: 'Pierce the Mask', label: 'mundane' },
    provoke_someone: { name: 'Provoke Someone', label: 'danger' },
    assess_the_situation: { name: 'Assess the Situation', label: 'freak' },
    defend_someone: { name: 'Defend Someone', label: 'savior' },
    reject_influence: { name: 'Reject Influence', label: 'none' },
  },
  adult_moves: {},
  playbooks: {
    the_bull: {
      playbook_moves: [],
    },
  },
};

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

test('condition penalties stack and cap at -3', () => {
  resetState();
  stateModule.state.conditions.afraid = true;
  assert.equal(roll.computeConditionPenalty('directly_engage_a_threat').total, -2);

  stateModule.state.conditions.hopeless = true;
  assert.equal(roll.computeConditionPenalty('unleash_your_powers').total, -3);

  const originalConditions = data.gameData.system.conditions;
  try {
    data.gameData.system.conditions = {
      ...originalConditions,
      cap_one: { name: 'Cap One', penalty_moves: ['cap_test_move'], penalty_value: -2 },
      cap_two: { name: 'Cap Two', penalty_moves: ['cap_test_move'], penalty_value: -2 },
      cap_three: { name: 'Cap Three', penalty_moves: ['cap_test_move'], penalty_value: -2 },
      cap_four: { name: 'Cap Four', penalty_moves: ['cap_test_move'], penalty_value: -2 },
      cap_five: { name: 'Cap Five', penalty_moves: ['cap_test_move'], penalty_value: -2 },
      cap_six: { name: 'Cap Six', penalty_moves: ['cap_test_move'], penalty_value: -2 },
      cap_seven: { name: 'Cap Seven', penalty_moves: ['cap_test_move'], penalty_value: -2 },
      cap_eight: { name: 'Cap Eight', penalty_moves: ['cap_test_move'], penalty_value: -2 },
      cap_nine: { name: 'Cap Nine', penalty_moves: ['cap_test_move'], penalty_value: -2 },
    };

    stateModule.state.conditions = {
      cap_one: true,
      cap_two: true,
      cap_three: true,
      cap_four: true,
      cap_five: true,
      cap_six: true,
      cap_seven: true,
      cap_eight: true,
      cap_nine: true,
    };

    assert.equal(roll.computeConditionPenalty('cap_test_move').total, -3);
  } finally {
    data.gameData.system.conditions = originalConditions;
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