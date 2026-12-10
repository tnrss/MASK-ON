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

export function renderPartyDashboard({ container, players, events, sessionCode, role, onBroadcast }) {
  if (!container) return;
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
  container.appendChild(header);

  // GM broadcast input
  if (role === 'gm' && typeof onBroadcast === 'function') {
    const broadcastArea = el('div', 'gmBroadcastArea');
    broadcastArea.appendChild(el('div', 'gmBroadcastLabel', 'Broadcast to players'));
    const row = el('div', 'gmBroadcastRow');
    const input = el('input', 'gmBroadcastInput');
    input.type = 'text';
    input.placeholder = 'Hard move, scene description, announcement…';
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
    container.appendChild(broadcastArea);
  }

  // Player cards
  if (players.length === 0) {
    container.appendChild(el('div', 'partyEmpty', 'Share the session code — players appear here when they join.'));
  } else {
    const grid = el('div', 'playerGrid');
    for (const player of players) {
      grid.appendChild(makePlayerCard(player));
    }
    container.appendChild(grid);
  }

  // Recent event log
  const rollEvents = events.filter((e) => e.type === 'roll' || e.type === 'gm_broadcast');
  if (rollEvents.length > 0) {
    const logSection = el('div', 'eventLogSection');
    logSection.appendChild(el('div', 'eventLogTitle', 'Recent Activity'));
    const log = el('div', 'eventLog');
    for (const event of rollEvents.slice(0, 25)) {
      log.appendChild(makeEventEntry(event));
    }
    logSection.appendChild(log);
    container.appendChild(logSection);
  }
}

// ─── Player card ─────────────────────────────────────────────────────────────

function makePlayerCard(player) {
  const card = el('div', 'playerCard');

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

  return card;
}

// ─── Event log entry ─────────────────────────────────────────────────────────

function makeEventEntry(event) {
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
