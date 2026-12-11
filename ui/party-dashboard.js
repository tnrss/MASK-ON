/**
 * party-dashboard.js
 * GM live party view — renders session info, player cards, event log, and broadcast input.
 * All data is passed in; this module has no Firestore dependency of its own.
 */

const LABEL_ORDER = ['danger', 'freak', 'savior', 'superior', 'mundane', 'soldier'];
const LABEL_ABBR = { danger: 'D', freak: 'Fr', savior: 'Sa', superior: 'Su', mundane: 'Mu', soldier: 'So' };
const CONDITION_ORDER = ['afraid', 'angry', 'guilty', 'hopeless', 'insecure'];

function formatLabel(val) {
  const n = Number(val ?? 0);
  return n >= 0 ? `+${n}` : `${n}`;
}

function timeAgo(timestamp) {
  if (!timestamp) return '';
  try {
    const date = typeof timestamp.toDate === 'function' ? timestamp.toDate() : new Date(timestamp);
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 10) return 'just now';
    if (seconds < 60) return `${seconds}s ago`;
    const mins = Math.floor(seconds / 60);
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  } catch {
    return '';
  }
}

function isPresent(lastSeen) {
  if (!lastSeen) return false;
  try {
    const date = typeof lastSeen.toDate === 'function' ? lastSeen.toDate() : new Date(lastSeen);
    return (Date.now() - date.getTime()) < 3 * 60 * 1000;
  } catch {
    return false;
  }
}

function tierClass(tier) {
  if (tier === '10+') return 'good';
  if (tier === '7-9') return 'warn';
  return 'bad';
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

// ─── Main render entry point ─────────────────────────────────────────────────

export function renderPartyDashboard({
  container,
  players,
  events,
  sessionCode,
  role,
  deviceId,
  teamPool,
  onBroadcast,
  onTeamAdjust,
  onEnterBattle,
  onTeamHelp,
  onPrompt,
}) {
  if (!container) return;
  const previousBroadcast = container.querySelector('.gmBroadcastInput');
  const broadcastDraft = previousBroadcast?.value || '';
  const broadcastFocused = previousBroadcast === document.activeElement;
  const broadcastCursor = previousBroadcast?.selectionStart;
  const previousHelpTarget = container.querySelector('.teamHelpTarget')?.value;
  const promptDrafts = new Map();
  for (const card of container.querySelectorAll('.playerCard')) {
    const details = card.querySelector('.playerPromptControls');
    if (!details) continue;
    const fields = Array.from(details.querySelectorAll('select, input'));
    promptDrafts.set(card.dataset.playerId, {
      open: details.open,
      values: fields.map((field) => field.value),
      focused: fields.indexOf(document.activeElement),
    });
  }
  container.replaceChildren();

  // Session header: code + player count
  const header = el('div', 'partyHeader');
  const codeRow = el('div', 'partyCodeRow');
  codeRow.appendChild(el('span', 'partyCodeLabel', 'Session Code'));
  codeRow.appendChild(el('span', 'partyCode', sessionCode || '—'));
  header.appendChild(codeRow);

  const countText = players.length === 0
    ? 'No players connected yet'
    : `${players.length} player${players.length === 1 ? '' : 's'} connected`;
  header.appendChild(el('div', 'partyCount', countText));

  if (sessionCode) {
    const team = el('div', 'sharedTeamDashboard');
    const teamValue = el('strong', 'sharedTeamValue', String(Math.max(0, Number(teamPool) || 0)));
    team.appendChild(el('span', 'sharedTeamLabel', 'Shared Team'));
    team.appendChild(teamValue);

    const addTeam = el('button', 'btn secondary', '+1 Team');
    addTeam.type = 'button';
    addTeam.addEventListener('click', () => onTeamAdjust?.(1, 'manual'));
    const removeTeam = el('button', 'btn secondary', '-1 Team');
    removeTeam.type = 'button';
    removeTeam.addEventListener('click', () => onTeamAdjust?.(-1, 'manual'));
    team.appendChild(addTeam);
    team.appendChild(removeTeam);

    if (typeof onEnterBattle === 'function') {
      const enterBattle = el('button', 'btn secondary', 'Enter Battle');
      enterBattle.type = 'button';
      enterBattle.addEventListener('click', onEnterBattle);
      team.appendChild(enterBattle);
    }
    const helpLabel = el('label', 'field small');
    helpLabel.appendChild(el('span', '', 'Help Teammate'));
    const helpTarget = el('select', 'teamHelpTarget');
    const targets = players.filter((player) => player.id !== deviceId);
    for (const player of targets) {
      const option = el('option', '', player.displayName || 'Player');
      option.value = player.id;
      helpTarget.appendChild(option);
    }
    if (targets.some((player) => player.id === previousHelpTarget)) helpTarget.value = previousHelpTarget;
    helpLabel.appendChild(helpTarget);
    team.appendChild(helpLabel);
    const help = el('button', 'btn secondary', 'Spend 1 to Help');
    help.type = 'button';
    help.disabled = targets.length === 0;
    help.addEventListener('click', () => {
      const target = targets.find((player) => player.id === helpTarget.value);
      if (target) onTeamHelp?.(target);
    });
    team.appendChild(help);
    container.appendChild(team);
  }

  container.appendChild(header);
  container.appendChild(el('h3', '', 'Party Roster'));
  if (players.length === 0) {
    container.appendChild(el('div', 'partyEmpty', 'Share the session code — players appear here when they join.'));
  } else {
    const grid = el('div', 'playerGrid');
    for (const player of players) {
      grid.appendChild(makePlayerCard(player, { role, deviceId, onPrompt }));
    }
    container.appendChild(grid);
  }

  const logSection = el('div', 'eventLogSection');
  logSection.appendChild(el('h3', 'eventLogTitle', 'Live Activity & Broadcast Feed'));
  // GM broadcast input
  if (role === 'gm' && typeof onBroadcast === 'function') {
    const broadcastArea = el('div', 'gmBroadcastArea');
    broadcastArea.appendChild(el('div', 'gmBroadcastLabel', 'Broadcast to players'));
    const row = el('div', 'gmBroadcastRow');
    const input = el('input', 'gmBroadcastInput');
    input.type = 'text';
    input.placeholder = 'Hard move, scene description, announcement…';
    input.value = broadcastDraft;
    const btn = el('button', 'btn secondary', 'Send');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const msg = input.value.trim();
      if (!msg) return;
      onBroadcast(msg);
      input.value = '';
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') btn.click();
    });
    row.appendChild(input);
    row.appendChild(btn);
    broadcastArea.appendChild(row);
    logSection.appendChild(broadcastArea);
  }

  // Recent event log
  const activityEvents = events.filter((event) => [
    'roll', 'gm_broadcast', 'team_spend', 'team_change', 'character_update',
  ].includes(event.type));
  if (activityEvents.length > 0) {
    const log = el('div', 'eventLog');
    for (const event of activityEvents.slice(0, 25)) {
      log.appendChild(makeEventEntry(event));
    }
    logSection.appendChild(log);
  } else {
    logSection.appendChild(el('p', 'hint', 'No activity yet.'));
  }
  container.appendChild(logSection);
  for (const card of container.querySelectorAll('.playerCard')) {
    const draft = promptDrafts.get(card.dataset.playerId);
    const details = card.querySelector('.playerPromptControls');
    if (!draft || !details) continue;
    details.open = draft.open;
    const fields = Array.from(details.querySelectorAll('select, input'));
    fields.forEach((field, index) => { field.value = draft.values[index] || ''; });
    fields[0]?.dispatchEvent(new Event('change'));
    if (draft.focused >= 0) fields[draft.focused]?.focus();
  }
  if (broadcastFocused) {
    const input = container.querySelector('.gmBroadcastInput');
    input?.focus();
    if (input && broadcastCursor != null) input.setSelectionRange(broadcastCursor, broadcastCursor);
  }
}

// ─── Player card ─────────────────────────────────────────────────────────────

function makePlayerCard(player, { role, onPrompt }) {
  const card = el('div', 'playerCard');
  card.dataset.playerId = player.id;

  // Header: presence dot + name + playbook
  const header = el('div', 'playerCardHeader');
  header.appendChild(el('span', isPresent(player.lastSeen) ? 'presenceDot active' : 'presenceDot'));
  header.appendChild(el('span', 'playerName', player.displayName || 'Unknown Player'));
  if (player.playbookName) {
    header.appendChild(el('span', 'playerPlaybook', player.playbookName));
  }
  card.appendChild(header);

  // Labels
  const labels = player.labels || {};
  const visibleLabels = LABEL_ORDER.filter((k) => labels[k] != null);
  if (visibleLabels.length > 0) {
    const row = el('div', 'playerLabels');
    for (const key of visibleLabels) {
      const chip = el('span', 'labelChip');
      const abbr = el('span', 'labelChipKey', LABEL_ABBR[key] || key);
      const val = el('span', 'labelChipVal', formatLabel(labels[key]));
      chip.appendChild(abbr);
      chip.appendChild(val);
      row.appendChild(chip);
    }
    card.appendChild(row);
  }

  // Conditions
  const conditions = player.conditions || {};
  const marked = CONDITION_ORDER.filter((k) => conditions[k]);
  const condRow = el('div', 'playerConditions');
  if (marked.length === 0) {
    condRow.appendChild(el('span', 'conditionPill empty', 'No conditions'));
  } else {
    for (const key of marked) {
      const label = key.charAt(0).toUpperCase() + key.slice(1);
      condRow.appendChild(el('span', `conditionPill ${key}`, label));
    }
  }
  card.appendChild(condRow);

  // Potential track
  const track = Array.isArray(player.potentialTrack) ? player.potentialTrack : [];
  const potRow = el('div', 'playerPotential');
  potRow.appendChild(el('span', 'potLabel', 'Potential'));
  for (let i = 0; i < 5; i += 1) {
    potRow.appendChild(el('span', track[i] ? 'potDot filled' : 'potDot'));
  }
  card.appendChild(potRow);

  if (role === 'gm' && typeof onPrompt === 'function') {
    card.appendChild(makePromptControls(player, onPrompt));
  }

  return card;
}

function makePromptControls(player, onPrompt) {
  const details = el('details', 'playerPromptControls');
  details.appendChild(el('summary', '', 'Prompt Player'));

  const type = document.createElement('select');
  type.className = 'promptType';
  for (const [value, label] of [
    ['inflict_condition', 'Inflict Condition'],
    ['shift_labels', 'Shift Labels'],
    ['prompt_roll', 'Prompt Roll'],
  ]) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    type.appendChild(option);
  }

  const condition = document.createElement('select');
  condition.className = 'promptCondition';
  for (const [value, label] of [['afraid', 'Afraid'], ['angry', 'Angry'], ['guilty', 'Guilty'], ['hopeless', 'Hopeless'], ['insecure', 'Insecure']]) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    condition.appendChild(option);
  }

  const up = document.createElement('select');
  up.className = 'promptLabelUp';
  const down = document.createElement('select');
  down.className = 'promptLabelDown';
  const targetLabels = LABEL_ORDER.filter((key) => player.labels?.[key] != null);
  for (const [value, label] of targetLabels.map((key) => [key, key.charAt(0).toUpperCase() + key.slice(1)])) {
    for (const select of [up, down]) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      select.appendChild(option);
    }
  }
  if (down.options.length > 1) down.selectedIndex = 1;

  const move = document.createElement('select');
  move.className = 'promptMove';
  for (const [value, label] of [
    ['take_a_powerful_blow', 'Take a Powerful Blow'],
    ['reject_influence', "Reject Someone's Influence"],
  ]) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    move.appendChild(option);
  }

  const reason = document.createElement('input');
  reason.className = 'promptReason';
  reason.type = 'text';
  reason.placeholder = 'Optional reason';

  const conditionWrap = el('label', 'field');
  conditionWrap.appendChild(el('span', '', 'Condition'));
  conditionWrap.appendChild(condition);
  const labelWrap = el('div', 'promptLabelFields');
  labelWrap.appendChild(el('span', 'muted', 'Shift up / down'));
  labelWrap.appendChild(up);
  labelWrap.appendChild(down);
  const moveWrap = el('label', 'field');
  moveWrap.appendChild(el('span', '', 'Roll'));
  moveWrap.appendChild(move);
  const npcName = document.createElement('input');
  npcName.className = 'promptNpcName';
  npcName.type = 'text';
  npcName.placeholder = 'Optional NPC name';

  const refresh = () => {
    conditionWrap.hidden = type.value !== 'inflict_condition';
    labelWrap.hidden = type.value !== 'shift_labels';
    moveWrap.hidden = type.value !== 'prompt_roll';
    npcName.hidden = type.value !== 'prompt_roll';
    reason.hidden = type.value === 'prompt_roll';
  };
  type.addEventListener('change', refresh);
  refresh();

  const send = el('button', 'btn secondary', 'Send Prompt');
  send.type = 'button';
  send.addEventListener('click', () => {
    const common = { reason: reason.value.trim() };
    if (type.value === 'inflict_condition') onPrompt(player, type.value, { ...common, condition: condition.value });
    else if (type.value === 'shift_labels') onPrompt(player, type.value, { ...common, upLabel: up.value, downLabel: down.value });
    else onPrompt(player, type.value, { moveId: move.value, npcName: npcName.value.trim() });
    reason.value = '';
  });

  details.appendChild(type);
  details.appendChild(conditionWrap);
  details.appendChild(labelWrap);
  details.appendChild(moveWrap);
  details.appendChild(npcName);
  details.appendChild(reason);
  details.appendChild(send);
  return details;
}

// ─── Event log entry ─────────────────────────────────────────────────────────

function makeEventEntry(event) {
  if (event.type === 'team_spend') {
    const data = event.data || {};
    const text = data.spendType === 'help'
      ? `${event.fromDisplayName || 'Player'} spent Team to help ${data.targetName || 'a teammate'} (+1 forward)`
      : `${event.fromDisplayName || 'Player'} spent Team selfishly (+1 to their roll)`;
    return el('div', 'eventEntry teamSpend', text);
  }

  if (event.type === 'team_change') {
    const data = event.data || {};
    const sign = Number(data.delta || 0) > 0 ? '+' : '';
    return el('div', 'eventEntry teamChange', `${event.fromDisplayName || 'Player'} changed shared Team ${sign}${data.delta || 0} (pool ${data.teamPool ?? '?'})`);
  }

  if (event.type === 'character_update') {
    return el('div', 'eventEntry', `${event.fromDisplayName || 'Player'}: ${event.data?.message || 'updated their character'}`);
  }

  if (event.type === 'gm_broadcast') {
    const entry = el('div', 'eventEntry broadcast');
    entry.textContent = `📣 ${(event.data?.message || '').toString()}`;
    return entry;
  }

  if (event.type === 'roll') {
    const d = event.data || {};
    const entry = el('div', 'eventEntry roll');

    const who = el('span', 'eventWho', event.fromDisplayName || 'Player');
    const sep = el('span', 'eventSep', ': ');
    const move = el('span', 'eventMove', d.moveName || 'Roll');
    const arrow = el('span', 'eventArrow', ' → ');
    const tier = el('span', `eventTier ${tierClass(d.tier)}`, d.tier || '?');

    entry.appendChild(who);
    entry.appendChild(sep);
    entry.appendChild(move);
    entry.appendChild(arrow);
    entry.appendChild(tier);

    if (event.timestamp) {
      entry.appendChild(el('span', 'eventTime', timeAgo(event.timestamp)));
    }
    return entry;
  }

  // Fallback for unknown event types
  const entry = el('div', 'eventEntry');
  entry.textContent = event.type || 'event';
  return entry;
}
