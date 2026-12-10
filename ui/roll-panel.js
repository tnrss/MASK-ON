import {
  SPECIAL_MOVES, BASIC_MOVE_LABEL_OVERRIDES, LABEL_DISPLAY,
  D6_FACE_WORD, POTENTIAL_BOXES,
} from '../constants.js';
import { gameData } from '../data.js';
import { getMarkedConditionCount } from '../mechanics.js';
import { state } from '../state.js';
import {
  getMoveById, getActiveLabelForMove,
  computeConditionPenalty, computeMoveBonuses, computeOngoingBonuses,
  tierForTotal, badgeForTier,
} from '../roll.js';
import { ctx } from './context.js';

function getSelectedActionId() {
  return ctx.els.actionSelector.value || '';
}

function getPlaybookRollMovesSelected() {
  const pb = gameData?.playbooks?.[state.playbook];
  if (!pb) return [];
  const moves = pb.playbook_moves || [];
  return moves
    .filter((m) => state.selectedMoves.includes(m.id))
    .filter((m) => m.type === 'roll');
}

function renderActionSelector() {
  ctx.els.actionSelector.replaceChildren();
  if (!gameData) return;

  const addGroup = (label, items) => {
    const og = document.createElement('optgroup');
    og.label = label;
    for (const item of items) {
      const o = document.createElement('option');
      o.value = item.id;
      o.textContent = item.name;
      og.appendChild(o);
    }
    ctx.els.actionSelector.appendChild(og);
  };

  const basics = Object.entries(gameData.basic_moves || {}).map(([id, m]) => ({ id, name: m.name }));
  const adults = Object.entries(gameData.adult_moves || {}).map(([id, m]) => ({ id, name: m.name }));
  const playbookRolls = getPlaybookRollMovesSelected().map((m) => ({ id: m.id, name: m.name }));
  const specials = Object.values(SPECIAL_MOVES).map((m) => ({ id: m.id, name: m.name }));

  addGroup('Basic Moves', basics);
  addGroup('Playbook Moves', playbookRolls.length ? playbookRolls : [{ id: '', name: '(none selected)' }]);
  addGroup('Adult Moves', adults);
  addGroup('Special Moves', specials);

  // If selection invalid, default to first basic move.
  const chosen = getSelectedActionId();
  const allIds = new Set([...basics, ...playbookRolls, ...adults, ...specials].map((x) => x.id));
  if (!chosen || !allIds.has(chosen)) {
    ctx.els.actionSelector.value = basics[0]?.id ?? '';
  }
}

function renderOverrideArea(move) {
  if (!move) {
    ctx.els.overrideArea.hidden = true;
    ctx.els.overrideArea.replaceChildren();
    return;
  }

  if (move.id === 'take_a_powerful_blow' || move.id === 'reject_influence') {
    ctx.els.overrideArea.hidden = true;
    ctx.els.overrideArea.replaceChildren();
    return;
  }

  const base = (move.category === 'playbook' && move.type === 'roll')
    ? (move.label || 'none')
    : (move.label || 'none');

  const overrides = BASIC_MOVE_LABEL_OVERRIDES.filter((o) => o.basicMoveId === move.id && state.selectedMoves.includes(o.modifierMoveId));

  const bullRoles = Array.isArray(state.bull?.roles) ? state.bull.roles : [];
  const bullHasHeartContext = state.playbook === 'the_bull' && ['defend_someone', 'comfort_or_support', 'pierce_the_mask', 'provoke_someone'].includes(move.id);
  const bullHeartTarget = state.playbook === 'the_bull' && Boolean(state.bull?.heartTarget);

  const bullDefenderRole = bullHeartTarget && bullRoles.includes('Defender') && move.id === 'defend_someone';
  const bullEnablerRole = bullHeartTarget && bullRoles.includes('Enabler') && move.id === 'provoke_someone';

  const bullChoices = (bullDefenderRole || bullEnablerRole) ? [base, 'danger'] : [];

  const baseChoices = overrides.length
    ? Array.from(new Set(overrides.flatMap((o) => o.choices)))
    : (bullChoices.length ? Array.from(new Set(bullChoices.filter((x) => x && x !== 'none'))) : [base]);

  const choices = [...baseChoices];

  const canOfferSoldier = state.playbook === 'the_soldier' && base !== 'none' && base !== 'conditions_count' && base !== 'soldier';
  if (canOfferSoldier && !choices.includes('soldier')) choices.push('soldier');

  const uniq = Array.from(new Set(choices)).filter((k) => k && k !== 'none');
  const showLabelSelector = uniq.length > 1;
  const showBullHeartToggle = bullHasHeartContext;

  if (!showLabelSelector && !showBullHeartToggle) {
    ctx.els.overrideArea.hidden = true;
    ctx.els.overrideArea.replaceChildren();
    return;
  }

  ctx.els.overrideArea.hidden = false;
  ctx.els.overrideArea.replaceChildren();

  const title = document.createElement('div');
  title.className = 'title';

  if (showLabelSelector) {
    if (overrides.length) {
      const names = overrides.map((o) => findPlaybookMoveName(o.modifierMoveId) || o.modifierMoveId);
      const suffix = names.length === 1 ? names[0] : 'multiple selected moves';
      title.textContent = `Label override available (${suffix})`;
    } else if (bullDefenderRole) {
      title.textContent = "Label override available (Bull's Heart: Defender)";
    } else if (bullEnablerRole) {
      title.textContent = "Label override available (Bull's Heart: Enabler)";
    } else {
      title.textContent = 'Label override available';
    }
  } else {
    title.textContent = 'Roll context';
  }

  ctx.els.overrideArea.appendChild(title);

  if (showBullHeartToggle) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = bullHeartTarget;
    cb.addEventListener('change', () => {
      state.bull.heartTarget = cb.checked;
      ctx.saveStateToStorage();
      renderPreRoll();
    });

    const block = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = 'Target is your Love/Rival';

    const desc = document.createElement('div');
    desc.className = 'desc';
    const love = (state.bull?.love ?? '').toString().trim();
    const rival = (state.bull?.rival ?? '').toString().trim();
    desc.textContent = love || rival
      ? `Love: ${love || '(blank)'} · Rival: ${rival || '(blank)'}`
      : "Used for Bull's Heart role effects.";

    block.appendChild(name);
    block.appendChild(desc);

    row.appendChild(cb);
    row.appendChild(block);
    ctx.els.overrideArea.appendChild(row);
  }

  if (showLabelSelector) {
    const row = document.createElement('div');
    row.className = 'row';

    const label = document.createElement('div');
    label.className = 'muted';
    label.textContent = 'Use:';

    const sel = document.createElement('select');
    for (const k of uniq) {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = LABEL_DISPLAY[k] ?? k;
      sel.appendChild(o);
    }

    const current = state.labelChoiceByBasicMove?.[move.id];
    sel.value = uniq.includes(current) ? current : uniq[0];

    sel.addEventListener('change', () => {
      state.labelChoiceByBasicMove = { ...(state.labelChoiceByBasicMove || {}), [move.id]: sel.value };
      ctx.saveStateToStorage();
      renderPreRoll();
    });

    row.appendChild(label);
    row.appendChild(sel);
    ctx.els.overrideArea.appendChild(row);
  }
}

function findPlaybookMoveName(moveId) {
  const pb = gameData?.playbooks?.[state.playbook];
  const m = (pb?.playbook_moves || []).find((x) => x.id === moveId);
  return m?.name;
}

function getRollContext(actionId) {
  const move = getMoveById(actionId);
  if (!move) return null;

  const { labelKey } = getActiveLabelForMove(move);
  const labelMod = labelKey === 'conditions_count'
    ? getMarkedConditionCount()
    : (labelKey === 'none' ? 0 : Number(state.labels[labelKey] ?? 0));

  const penaltyInfo = computeConditionPenalty(actionId);
  const bonusInfo = computeMoveBonuses(actionId);

  const forward = Number(ctx.els.forward?.value || 0) || 0;

  const ongoingInfo = computeOngoingBonuses();
  const manualOngoing = Number(ctx.els.ongoingMod?.value || state.ongoingMod || 0) || 0;
  const ongoing = manualOngoing + ongoingInfo.total;

  const otherMod = Number(ctx.els.otherMod?.value || 0) || 0;
  const bullHeartBonus = ctx.els.bullHeartOngoing?.checked ? 1 : 0;

  const teamPool = Math.max(0, Number(ctx.els.teamPool?.value || 0) || 0);
  const wantSpendTeam = Boolean(ctx.els.spendTeam?.checked);

  const hasTroublemaker = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('troublemaker');
  const hasWontLetYouDown = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('wont_let_you_down');

  const wantPlus2 = Boolean(ctx.els.teamSpendPlus2?.checked) && (hasTroublemaker || hasWontLetYouDown);
  const desiredTeamBonus = wantPlus2 ? 2 : 1;
  const teamCost = wantPlus2 && hasWontLetYouDown && !hasTroublemaker ? 2 : 1;

  const spendTeam = wantSpendTeam && teamPool >= teamCost;
  const teamBonus = spendTeam ? desiredTeamBonus : 0;

  const totalModifier = labelMod
    + penaltyInfo.total
    + bonusInfo.total
    + ongoing
    + forward
    + teamBonus
    + bullHeartBonus
    + otherMod;

  return {
    actionId,
    move,
    labelKey,
    labelMod,
    penaltyInfo,
    bonusInfo,
    forward,
    ongoingInfo,
    manualOngoing,
    ongoing,
    otherMod,
    bullHeartBonus,
    teamPool,
    wantSpendTeam,
    desiredTeamBonus,
    teamCost,
    spendTeam,
    teamBonus,
    totalModifier,
  };
}

function renderPreRoll() {
  if (!gameData) return;

  const actionId = getSelectedActionId();
  const ctx = getRollContext(actionId);
  if (!ctx) {
    const empty = document.createElement('div');
    empty.className = 'muted';
    empty.textContent = 'Select an action to see the math.';
    ctx.els.preRoll.replaceChildren(empty);
    return;
  }

  const move = ctx.move;

  renderOverrideArea(move);

  const parts = [];
  parts.push(`Move: ${move.name}`);
  parts.push(move.description ? `\n${move.description}` : '');

  const labelText = ctx.labelKey === 'conditions_count'
    ? `+${ctx.labelMod} (conditions marked)`
    : (ctx.labelKey === 'none' ? '+0' : `${ctx.labelMod >= 0 ? '+' : ''}${ctx.labelMod} (${LABEL_DISPLAY[ctx.labelKey] ?? ctx.labelKey})`);

  const penaltyText = ctx.penaltyInfo.total === 0
    ? '0'
    : `${ctx.penaltyInfo.total} (${ctx.penaltyInfo.breakdown.map((b) => `${b.condition}`).join(', ')})`;

  const bonusText = ctx.bonusInfo.total === 0
    ? '+0'
    : `${ctx.bonusInfo.total >= 0 ? '+' : ''}${ctx.bonusInfo.total} (${ctx.bonusInfo.breakdown.map((b) => b.source).join(', ')})`;

  const teamText = ctx.wantSpendTeam
    ? (ctx.spendTeam ? `+${ctx.desiredTeamBonus} (spent ${ctx.teamCost} Team)` : `+0 (need ${ctx.teamCost} Team)`)
    : '+0';

  const forwardText = ctx.forward ? `${ctx.forward >= 0 ? '+' : ''}${ctx.forward} (forward)` : '+0';

  const ongoingSources = [];
  if (ctx.manualOngoing) ongoingSources.push('Ongoing Mod');
  for (const br of ctx.ongoingInfo.breakdown) ongoingSources.push(br.source);
  const ongoingText = ctx.ongoing ? `${ctx.ongoing >= 0 ? '+' : ''}${ctx.ongoing} (${ongoingSources.join(', ')})` : '+0';

  const bullHeartText = ctx.bullHeartBonus ? '+1 (Bull’s Heart)' : '+0';
  const otherText = ctx.otherMod ? `${ctx.otherMod >= 0 ? '+' : ''}${ctx.otherMod} (other)` : '+0';

  const formula = [
    'Modifier preview:',
    `${labelText} + (${penaltyText}) + ${bonusText} + ${ongoingText} + ${forwardText} + ${teamText} + ${bullHeartText} + ${otherText}`,
  ].join('\n');

  const pre = document.createElement('pre');
  pre.textContent = `${parts.filter(Boolean).join('\n')}\n\n${formula}`;

  ctx.els.preRoll.replaceChildren();
  ctx.els.preRoll.appendChild(pre);
}

function markPotential() {
  const arr = Array.isArray(state.potentialTrack) ? [...state.potentialTrack] : [];
  while (arr.length < POTENTIAL_BOXES) arr.push(false);
  const track = arr.slice(0, POTENTIAL_BOXES).map(Boolean);

  const idx = track.findIndex((x) => !x);
  if (idx === -1) return { didMark: false, full: true };

  track[idx] = true;
  state.potentialTrack = track;
  ctx.saveStateToStorage();

  ctx.renderPotentialTrack();
  ctx.renderAdvancements();

  return { didMark: true, full: false };
}

function resolveRoll({ diceSum, diceDetailText, d1 = null, d2 = null }) {
  const actionId = getSelectedActionId();
  const ctx = getRollContext(actionId);
  if (!ctx) return;

  const move = ctx.move;
  const total = diceSum + ctx.totalModifier;
  const tier = tierForTotal(total);

  // Consume forward and team spend.
  if (ctx.forward) {
    ctx.els.forward.value = '0';
  }
  if (ctx.wantSpendTeam) {
    ctx.els.spendTeam.checked = false;
    if (ctx.els.teamSpendPlus2) ctx.els.teamSpendPlus2.checked = false;
    if (ctx.spendTeam) {
      const nextPool = Math.max(0, ctx.teamPool - ctx.teamCost);
      state.teamPool = nextPool;
      ctx.els.teamPool.value = String(nextPool);
      ctx.saveStateToStorage();
    }
  }
  if (ctx.bullHeartBonus && ctx.els.bullHeartOngoing) {
    ctx.els.bullHeartOngoing.checked = false;
  }

  renderPreRoll();

  const potentialNotes = [];

  if (tier === '6-') {
    const res = markPotential();
    if (res.didMark) potentialNotes.push('Marked potential.');
    else if (res.full) potentialNotes.push('Potential track is full.');
  }

  const bullRoles = Array.isArray(state.bull?.roles) ? state.bull.roles : [];
  const bullFriendHit = state.playbook === 'the_bull'
    && Boolean(state.bull?.heartTarget)
    && bullRoles.includes('Friend')
    && move.id === 'comfort_or_support'
    && tier !== '6-';

  if (bullFriendHit) {
    const res = markPotential();
    if (res.didMark) potentialNotes.push("Marked potential (Bull’s Heart: Friend).");
    else if (res.full) potentialNotes.push('Potential track is full.');
  }

  const potentialNote = potentialNotes.length ? `\n\n${potentialNotes.join('\n')}` : '';

  const baseResultText = move.results?.[tier] || (tier === '6-' ? 'Miss: The GM makes a hard move.' : '');
  const resultText = `${baseResultText}${potentialNote}`;
  const badge = badgeForTier(tier);

  const headline = document.createElement('div');
  headline.className = 'headline';

  const left = document.createElement('div');
  left.textContent = `${move.name} — Total ${total}`;

  const b = document.createElement('div');
  b.className = `badge ${badge.cls}`;
  b.textContent = badge.text;

  headline.appendChild(left);
  headline.appendChild(b);

  const math = [];
  math.push(diceDetailText);

  if (ctx.labelKey === 'conditions_count') {
    math.push(`+${ctx.labelMod} (conditions marked)`);
  } else if (ctx.labelKey !== 'none') {
    math.push(`${ctx.labelMod >= 0 ? '+' : ''}${ctx.labelMod} (${LABEL_DISPLAY[ctx.labelKey] ?? ctx.labelKey})`);
  }

  for (const br of ctx.penaltyInfo.breakdown) {
    math.push(`${br.value} (${br.condition})`);
  }

  for (const br of ctx.bonusInfo.breakdown) {
    const v = Number(br.value || 0) || 0;
    if (!v) continue;
    math.push(`${v >= 0 ? '+' : ''}${v} (${br.source})`);
  }

  if (ctx.manualOngoing) math.push(`${ctx.manualOngoing >= 0 ? '+' : ''}${ctx.manualOngoing} (Ongoing Mod)`);
  for (const br of ctx.ongoingInfo.breakdown) {
    const v = Number(br.value || 0) || 0;
    if (!v) continue;
    math.push(`${v >= 0 ? '+' : ''}${v} (${br.source})`);
  }

  if (ctx.forward) math.push(`${ctx.forward >= 0 ? '+' : ''}${ctx.forward} (forward)`);
  if (ctx.teamBonus) math.push(`+${ctx.teamBonus} (Team)`);
  if (ctx.bullHeartBonus) math.push('+1 (Bull’s Heart)');
  if (ctx.otherMod) math.push(`${ctx.otherMod >= 0 ? '+' : ''}${ctx.otherMod} (other)`);

  const pre = document.createElement('pre');
  pre.textContent = `${math.join(' ')}\n\n${resultText}`;

  const diceVisual = document.createElement('div');
  diceVisual.className = 'diceVisual';

  const addDieFace = (value) => {
    const faceWord = D6_FACE_WORD[value];
    if (!faceWord) return;
    const img = document.createElement('img');
    img.className = 'diceFace';
    img.src = `./dice_images/dice-six-faces-${faceWord}.svg`;
    img.alt = `Die ${value}`;
    diceVisual.appendChild(img);
  };

  addDieFace(d1);
  addDieFace(d2);

  const mod = document.createElement('span');
  mod.className = 'diceMod';
  mod.textContent = `${ctx.totalModifier >= 0 ? '+' : ''}${ctx.totalModifier}`;
  diceVisual.appendChild(mod);

  ctx.els.resolution.replaceChildren();
  ctx.els.resolution.appendChild(headline);
  if (diceVisual.children.length) ctx.els.resolution.appendChild(diceVisual);
  ctx.els.resolution.appendChild(pre);
}

function renderDiceMode() {
  const radios = Array.from(document.querySelectorAll('input[name="diceMode"]'));
  for (const r of radios) r.checked = (r.value === state.diceMode);

  if (state.diceMode === 'virtual') {
    ctx.els.virtualRoll.hidden = false;
    ctx.els.manualRoll.hidden = true;
  } else {
    ctx.els.virtualRoll.hidden = true;
    ctx.els.manualRoll.hidden = false;
  }
}

export {
  getSelectedActionId, getPlaybookRollMovesSelected,
  renderActionSelector, renderOverrideArea, findPlaybookMoveName,
  getRollContext, renderPreRoll, markPotential, resolveRoll, renderDiceMode,
};
