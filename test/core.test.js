import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { setGameData } from '../data.js';
import * as data from '../data.js';
import * as roll from '../roll.js';
import * as mechanics from '../mechanics.js';
import * as stateModule from '../state.js';
import { validateLocalPdf } from '../local-reference.js';
import { createCharacterLibrary, LIBRARY_KEY, LEGACY_BACKUP_KEY } from '../character-library.js';
import { characterPdfFields, wrapPdfText, createCharacterPdf } from '../character-pdf.js';
import { getSheetMoves } from '../sheet-moves.js';
import { PLAYBOOK_SHEETS, normalizePlaybookFields, joinedPartnerMoves } from '../playbook-sheet.js';
import * as pdfLib from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {
  LABEL_MIN,
  LABEL_MAX,
  formatPlaybookId,
  GM_SESSION1_PLAYBOOK_PROMPTS,
  BEACON_DRIVE_IDS,
  PLAYBOOK_METADATA,
  PLAYBOOK_BACKSTORY_QUESTIONS,
  PLAYBOOK_NARRATIVE_PROMPTS,
  PLAYBOOK_ADVANCEMENT_EXTRAS,
  PLAYBOOK_TEAM_MOVES,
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

test('badgeForTier returns expected shapes for normal and inverted moves', () => {
  assert.deepEqual(roll.badgeForTier('10+'), { cls: 'good', text: '10+' });
  assert.deepEqual(roll.badgeForTier('7-9'), { cls: 'warn', text: '7–9' });
  assert.deepEqual(roll.badgeForTier('6-'), { cls: 'bad', text: '6 or less' });
  assert.deepEqual(roll.badgeForTier('10+', { inverted: true }), { cls: 'bad', text: '10+ (Severe)' });
  assert.deepEqual(roll.badgeForTier('7-9', { inverted: true }), { cls: 'warn', text: '7–9 (Glancing)' });
  assert.deepEqual(roll.badgeForTier('6-', { inverted: true }), { cls: 'good', text: '6 or less (Stand Strong)' });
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

test('sheet lists selected and unlocked borrowed moves with case-insensitive filtering', () => {
  const character = {
    playbook: 'the_beacon',
    selectedMoves: ['suck_it_up', 'no_filter'],
    otherPlaybookMoves: [{ playbookId: 'the_bull', moveId: 'punch_everyone' }],
  };
  const borrowed = rulesFixture.playbooks.the_bull.playbook_moves[0];
  character.otherPlaybookMoves[0].moveId = borrowed.id;
  const moves = getSheetMoves(character, rulesFixture, 1);
  assert.equal(moves.length, 3);
  assert.equal(moves[2].id, `other::the_bull::${borrowed.id}`);
  assert.equal(getSheetMoves(character, rulesFixture, 0).length, 2);
  assert.deepEqual(getSheetMoves(character, rulesFixture, 1, 'sUcK').map((move) => move.id), ['suck_it_up']);
  assert.deepEqual(getSheetMoves(character, rulesFixture, 1, 'not a move'), []);
});

test('local PDF reference validates the file header', async () => {
  await validateLocalPdf(new Blob(['%PDF-1.7\n']));
  await assert.rejects(validateLocalPdf(new Blob(['not a PDF'])), /PDF header/);
  await assert.rejects(validateLocalPdf(new Blob([])), /non-empty PDF/);
  await assert.rejects(validateLocalPdf(null), /non-empty PDF/);
});

test('all 20 playbook sheet configurations preserve custom fields and export them', async () => {
  assert.equal(Object.keys(PLAYBOOK_SHEETS).length, 20);
  for (const [id, sheet] of Object.entries(PLAYBOOK_SHEETS)) {
    assert.ok(sheet.title && sheet.focus && sheet.fields.length >= 2);
    const [key, label] = sheet.fields[0];
    const value = `Custom ${id}`;
    const character = stateModule.sanitizeExternalState({ playbook: id, playbookFields: { [id]: { [key]: value, invalid: 'ignored' } } });
    assert.deepEqual(character.playbookFields[id], { [key]: value });
    assert.ok(characterPdfFields(character, id).some((field) => field.name === label && field.value === value));
  }
  assert.deepEqual(normalizePlaybookFields({ unknown: { x: 'x' } }), {});
  const fontBytes = readFileSync(new URL('../vendor/pdf/DejaVuSans.ttf', import.meta.url));
  for (const id of Object.keys(PLAYBOOK_SHEETS)) {
    const character = stateModule.sanitizeExternalState({ playbook: id, characterName: id });
    const bytes = await createCharacterPdf({ character, playbookName: id, pdfLib, fontkit, fontBytes });
    assert.ok((await pdfLib.PDFDocument.load(bytes)).getPageCount() >= 1);
  }
});

test('every catalog move has an original functional summary and every roll has tier outcomes', () => {
  for (const group of [rulesFixture.basic_moves, rulesFixture.adult_moves]) {
    for (const move of Object.values(group)) {
      assert.ok(move.description);
      assert.deepEqual(Object.keys(move.results), ['10+', '7-9', '6-']);
    }
  }
  for (const playbook of Object.values(rulesFixture.playbooks)) {
    for (const move of playbook.playbook_moves || []) {
      assert.ok(move.description);
      if (move.type === 'roll') assert.deepEqual(Object.keys(move.results), ['10+', '7-9', '6-']);
    }
  }
});

test('Joined partner moves are limited to eligible playbooks and remain selectable as rolls', () => {
  const character = stateModule.sanitizeExternalState({
    playbook: 'the_joined', joined: { partnerPlaybook: 'the_delinquent', partnerMoves: ['are_you_watching_closely', 'criminal_mind', 'extra'] },
  });

  assert.deepEqual(character.joined.partnerMoves, ['are_you_watching_closely', 'criminal_mind']);
  const moves = joinedPartnerMoves(character, rulesFixture);
  assert.deepEqual(moves.map((move) => move.id), ['joined::the_delinquent::are_you_watching_closely', 'joined::the_delinquent::criminal_mind']);
  assert.equal(getSheetMoves(character, rulesFixture, 0).length, 2);
  assert.deepEqual(joinedPartnerMoves({ ...character, joined: { ...character.joined, partnerPlaybook: 'the_beacon' } }, rulesFixture), []);
});

test('corrected reference moves expose their actual roll and override mechanics', () => {
  const beacon = rulesFixture.playbooks.the_beacon.playbook_moves;
  assert.equal(beacon.find((move) => move.id === 'straight_up_creepin').type, 'roll');
  assert.equal(beacon.find((move) => move.id === 'suck_it_up').type, 'passive');
  assert.equal(beacon.find((move) => move.id === 'strike_a_blow').type, 'roll');
  const janus = rulesFixture.playbooks.the_janus.playbook_moves;
  assert.equal(janus.find((move) => move.id === 'mild_mannered').label, 'mundane');
  const outsider = rulesFixture.playbooks.the_outsider.playbook_moves;
  assert.equal(outsider.find((move) => move.id === 'belong_in_two_worlds').type, 'roll');
  const protege = rulesFixture.playbooks.the_protege.playbook_moves;
  assert.equal(protege.find((move) => move.id === 'fireside_chat').type, 'roll');
});

test('PDF snapshot excludes GM data and preserves nested fields and long text', async () => {
  const character = { characterName: 'Élodie', notes: 'long note '.repeat(1200), gm: { secret: 'private' }, bull: { roles: ['Defender'] } };
  const fields = characterPdfFields(character, 'The Bull');
  assert.ok(fields.some((field) => field.value === 'Defender'));
  assert.ok(!JSON.stringify(fields).includes('private'));
  assert.deepEqual(wrapPdfText('abcde\nxy', (s) => s.length, 3), ['abc', 'de', 'xy']);
  const fontBytes = readFileSync(new URL('../vendor/pdf/DejaVuSans.ttf', import.meta.url));
  const bytes = await createCharacterPdf({ character, playbookName: 'The Bull', pdfLib, fontkit, fontBytes });
  const pdf = await pdfLib.PDFDocument.load(bytes);
  assert.ok(pdf.getPageCount() > 1);
  await assert.rejects(createCharacterPdf({
    character: { notes: '🦄' }, playbookName: 'The Bull', pdfLib, fontkit, fontBytes,
  }), /cannot display/);
});

test('character library migrates, switches, preserves GM data, and detects conflicts', () => {
  const values = new Map([['legacy', JSON.stringify({ characterName: 'First' })]]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  let id = 0;
  const library = createCharacterLibrary(storage, 'legacy', () => `id-${++id}`);
  const first = { characterName: 'First', gm: { notes: 'shared' }, notes: 'original' };
  assert.deepEqual(library.load(first), first);
  assert.equal(values.get(LEGACY_BACKUP_KEY), values.get('legacy'));
  library.add({ characterName: 'Second', gm: { notes: 'old' }, notes: 'second' });
  assert.equal(library.list().length, 2);
  const selected = library.switchTo('id-1', { characterName: 'Second', gm: { notes: 'new' }, notes: 'edited' });
  assert.equal(selected.notes, 'original');
  assert.deepEqual(selected.gm, { notes: 'new' });
  const restored = createCharacterLibrary(storage, 'legacy', () => `id-${++id}`);
  assert.deepEqual(restored.load({}), selected);
  const beforeFailedSwitch = values.get(LIBRARY_KEY);
  assert.throws(() => restored.switchTo('id-2', selected, () => { throw new Error('Unsupported character'); }), /Unsupported/);
  assert.equal(values.get(LIBRARY_KEY), beforeFailedSwitch);
  assert.throws(() => restored.remove('id-1'), /active character/);
  restored.remove('id-2');
  assert.equal(restored.list().length, 1);
  assert.throws(() => library.save(first), /another tab/);
  assert.ok(values.has(LIBRARY_KEY));
});

test('character library refuses invalid data and failed writes without replacing it', () => {
  const values = new Map([[LIBRARY_KEY, '{"version":99}']]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  const library = createCharacterLibrary(storage, 'legacy', () => 'id');
  assert.throws(() => library.load({}), /invalid or unsupported/);
  assert.equal(values.get(LIBRARY_KEY), '{"version":99}');

  values.delete(LIBRARY_KEY);
  const valid = createCharacterLibrary(storage, 'legacy', () => 'id');
  valid.load({ characterName: 'Saved' });
  const saved = values.get(LIBRARY_KEY);
  storage.setItem = () => { throw new Error('Storage quota exceeded'); };
  assert.throws(() => valid.save({ characterName: 'Unsaved' }), /quota/);
  assert.equal(values.get(LIBRARY_KEY), saved);
  assert.equal(valid.active().characterName, 'Saved');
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

test('unsupported newer character files are rejected before saving', () => {
  assert.doesNotThrow(() => stateModule.assertSupportedCharacterVersion({ version: 1 }));
  assert.doesNotThrow(() => stateModule.assertSupportedCharacterVersion({}));
  assert.throws(() => stateModule.assertSupportedCharacterVersion({ version: 2 }), /newer than supported/);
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

test('Star, Newborn, Innocent, and Joined state survives normalization round-trips', () => {
  const star = stateModule.sanitizeExternalState({
    playbook: 'the_star',
    star: {
      audience: {
        loves: { just_like_them: true, charming_well_spoken_smart: true },
        advantages: ['pr_agent', 'wider_audience'],
        demands: ['frequent_drama', 'novelty'],
      },
    },
  });
  assert.deepEqual(star.star.audience, {
    loves: { just_like_them: true, charming_well_spoken_smart: true },
    advantages: ['pr_agent', 'wider_audience'],
    demands: ['frequent_drama', 'novelty'],
  });
  stateModule.ensurePlaybookDataDefaults(star);
  assert.deepEqual(star.star.audience.advantages, ['pr_agent', 'wider_audience']);

  const newborn = stateModule.sanitizeExternalState({
    playbook: 'the_newborn',
    newborn: {
      lessons: [{ text: 'learning to be human' }, { lesson: 'never betray friends' }],
      creator: 'Dr. Vance',
      creatorSupport: [true, false, true, false],
      damaged: true,
    },
  });
  assert.equal(newborn.newborn.lessons[0].text, 'learning to be human');
  assert.equal(newborn.newborn.lessons[1].text, 'never betray friends');
  assert.equal(newborn.newborn.creator, 'Dr. Vance');
  assert.deepEqual(newborn.newborn.creatorSupport, [true, false, true, false]);
  assert.equal(newborn.newborn.damaged, true);

  const innocent = stateModule.sanitizeExternalState({
    playbook: 'the_innocent',
    innocent: {
      timePeriod: 'silver_generation',
      futureSelf: 'Iron Sovereign',
      futureSteps: ['lost_someone', 'killed_someone'],
      struckSteps: ['lost_someone', 'unselected_step'],
      pathReplacements: ['replace_provoke_someone'],
      isNpcAntagonist: true,
    },
  });
  assert.equal(innocent.innocent.timePeriod, 'silver_generation');
  assert.deepEqual(innocent.innocent.futureSteps, ['lost_someone', 'killed_someone']);
  assert.deepEqual(innocent.innocent.struckSteps, ['lost_someone']);
  assert.deepEqual(innocent.innocent.pathReplacements, ['replace_provoke_someone']);
  assert.equal(innocent.innocent.isNpcAntagonist, true);
});

test('canonical Masks overrides, Influence +1, Newborn Damaged, Nova Burn, and Innocent Path moves work', () => {
  // Unleash Your Powers 10+ succeeds cleanly
  assert.ok(!/unstable|temporary/i.test(data.gameData.basic_moves.unleash_your_powers.results['10+']));

  // Influence +1 applies to targeted moves including Reject Influence, not Take a Powerful Blow
  resetState();
  const withInf = roll.getRollContext('directly_engage_a_threat', { hasInfluenceOverTarget: true });
  assert.equal(withInf.influenceBonus, 1);
  assert.equal(withInf.totalModifier, 1);
  const rejectWithInf = roll.getRollContext('reject_influence', { hasInfluenceOverTarget: true });
  assert.equal(rejectWithInf.influenceBonus, 1);
  assert.equal(rejectWithInf.totalModifier, 1);
  const blowWithInf = roll.getRollContext('take_a_powerful_blow', { hasInfluenceOverTarget: true });
  assert.equal(blowWithInf.influenceBonus, 0);

  // Scoped not_so_different: Reformed gets Danger on Provoke, Outsider does not
  resetState();
  stateModule.state.playbook = 'the_reformed';
  stateModule.state.selectedMoves = ['not_so_different'];
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('provoke_someone')).choices, ['superior', 'danger']);

  resetState();
  stateModule.state.playbook = 'the_outsider';
  stateModule.state.selectedMoves = ['not_so_different'];
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('provoke_someone')).choices, ['superior']);

  // Bogus overrides removed
  resetState();
  stateModule.state.playbook = 'the_beacon';
  stateModule.state.selectedMoves = ['cmon_lucky', 'straight_up_creepin'];
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('comfort_or_support')).choices, ['mundane']);
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('pierce_the_mask')).choices, ['mundane']);

  // Protégé mentor embodies/denies dynamic overrides
  resetState();
  stateModule.state.playbook = 'the_protege';
  stateModule.state.selectedMoves = ['heroic_tradition', 'venting'];
  stateModule.state.playbookFields = { the_protege: { embodies: 'savior', denies: 'danger' } };
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('comfort_or_support')).choices, ['mundane', 'savior']);
  stateModule.state.conditions.angry = true;
  stateModule.state.playbookFields.the_protege.denies = 'freak';
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('directly_engage_a_threat')).choices, ['danger', 'freak']);

  // Newborn Damaged condition adds +1 to Take a Powerful Blow
  resetState();
  stateModule.state.playbook = 'the_newborn';
  stateModule.state.selectedMoves = ['damage'];
  stateModule.state.newborn = { damaged: true };
  stateModule.state.conditions.afraid = true;
  assert.equal(roll.getRollContext('take_a_powerful_blow').totalModifier, 2);

  // Nova Burn roll & flare overrides
  resetState();
  stateModule.state.playbook = 'the_nova';
  stateModule.state.conditions.angry = true;
  stateModule.state.conditions.guilty = true;
  stateModule.state.nova = { burn: 0, flares: [{ id: 'reality_storm', checked: true }, { id: 'shielding', checked: true }] };
  assert.equal(roll.getRollContext('nova_charge_burn').totalModifier, 2);
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('directly_engage_a_threat')).choices, ['danger', 'freak']);
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('defend_someone')).choices, ['savior', 'freak']);

  // Innocent Spit in the Face & See it their way
  resetState();
  stateModule.state.playbook = 'the_innocent';
  stateModule.state.selectedMoves = ['see_it_their_way'];
  assert.deepEqual(roll.getLabelOverrideInfo(roll.getMoveById('reject_influence')).choices, ['none', 'savior']);
  assert.equal(roll.getRollContext('innocent::spit_in_the_face').totalModifier, 2);

  // Canonical Reject Influence combined outcomes
  const targetChar = {
    forwardMod: 0,
    potentialTrack: [false, false, false, false, false],
    influenceOverMe: [{ id: 'i1', name: 'Mentor', isAdult: true, notes: '' }],
  };
  assert.equal(mechanics.applyRejectInfluenceOutcome(targetChar, 'mark_potential'), true);
  assert.equal(targetChar.potentialTrack[0], true);
  assert.equal(mechanics.applyRejectInfluenceOutcome(targetChar, 'cancel_and_forward', { targetId: 'i1' }), true);
  assert.deepEqual(targetChar.influenceOverMe, []);
  assert.equal(targetChar.forwardMod, 1);
});

test('all 20 playbooks have tailored metadata, prompts, advancements, and clean playbook-scoped PDF export', () => {
  const ids = Object.keys(rulesFixture.playbooks);
  assert.equal(ids.length, 20);
  const firstQuestions = new Set();
  for (const id of ids) {
    assert.ok(PLAYBOOK_METADATA[id]?.tagline, `missing tagline for ${id}`);
    assert.ok(PLAYBOOK_METADATA[id]?.source, `missing source for ${id}`);
    assert.ok(Array.isArray(PLAYBOOK_METADATA[id]?.abilities) && PLAYBOOK_METADATA[id].abilities.length >= 4, `missing abilities for ${id}`);
    assert.equal(PLAYBOOK_BACKSTORY_QUESTIONS[id]?.length, 5, `missing backstory questions for ${id}`);
    firstQuestions.add(PLAYBOOK_BACKSTORY_QUESTIONS[id][0]);
    assert.ok(PLAYBOOK_NARRATIVE_PROMPTS[id]?.teamHistoryPrompt, `missing teamHistoryPrompt for ${id}`);
    assert.ok(Array.isArray(PLAYBOOK_ADVANCEMENT_EXTRAS[id]) && PLAYBOOK_ADVANCEMENT_EXTRAS[id].length >= 1, `missing advancements for ${id}`);
  }
  assert.ok(firstQuestions.size >= 15, 'backstory questions should be distinct per playbook');

  // Adult move slot tracking
  const adultChar = stateModule.sanitizeExternalState({
    playbook: 'the_beacon',
    advancements: { standard: [true, true, true, true, true, false, false], adult: [false, false, true, false, false, false] },
    unlockedAdultMoves: ['empathize', 'stand_up_for_something', 'wield_your_powers'],
  });
  assert.equal(stateModule.adultMoveSlots(adultChar), 1);
  assert.deepEqual(adultChar.unlockedAdultMoves, ['empathize', 'stand_up_for_something']);

  // Playbook-scoped PDF export excludes other playbooks' empty trackers and resolves move names
  const beaconChar = stateModule.sanitizeExternalState({
    playbook: 'the_beacon',
    characterName: 'Spark',
    selectedMoves: ['straight_up_creepin'],
    beacon: { activeDriveIds: ['lead_team_successfully_in_battle'], struckDriveIds: [], strikeReward: 'potential' },
  });
  const pdfFields = characterPdfFields(beaconChar, 'The Beacon', rulesFixture);
  const serialized = JSON.stringify(pdfFields);
  assert.ok(serialized.includes("Straight. Up. Creepin'."), 'PDF should include human-readable move name');
  assert.ok(!serialized.includes('Scion /'), 'PDF should exclude unrelated Scion tracker');
  assert.ok(!serialized.includes('Doomed /'), 'PDF should exclude unrelated Doomed tracker');
  assert.ok(!serialized.includes('Bull /'), 'PDF should exclude unrelated Bull tracker');
});

test('all 20 playbooks define Team Moves and full character library backup/restore round-trips cleanly', () => {
  for (const id of Object.keys(rulesFixture.playbooks)) {
    assert.ok(PLAYBOOK_TEAM_MOVES[id]?.celebration, `missing celebration Team Move for ${id}`);
    assert.ok(PLAYBOOK_TEAM_MOVES[id]?.vulnerability, `missing vulnerability Team Move for ${id}`);
  }

  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  let seq = 0;
  const lib = createCharacterLibrary(storage, 'legacy', () => `char-${++seq}`);
  lib.load(stateModule.sanitizeExternalState({ characterName: 'Spark', playbook: 'the_beacon' }));
  lib.add(stateModule.sanitizeExternalState({ characterName: 'Titan', playbook: 'the_bull' }));

  const backup = lib.exportLibrary();
  assert.equal(backup.format, 'mask-on-library');
  assert.equal(backup.characters.length, 2);

  // Restore into a fresh storage instance
  const store2 = new Map();
  const storage2 = {
    getItem: (k) => (store2.has(k) ? store2.get(k) : null),
    setItem: (k, v) => store2.set(k, String(v)),
  };
  let seq2 = 0;
  const lib2 = createCharacterLibrary(storage2, 'legacy', () => `restored-${++seq2}`);
  lib2.load(stateModule.sanitizeExternalState({ characterName: 'Temp', playbook: 'the_nova' }));
  const active = lib2.importLibrary(backup, (c) => stateModule.sanitizeExternalState(c));
  assert.equal(active.characterName, 'Titan');
  assert.equal(lib2.list().length, 2);
  assert.throws(() => lib2.importLibrary({ version: 99, characters: [] }), /Invalid library backup/);
});
