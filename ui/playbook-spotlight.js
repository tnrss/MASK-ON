import {
  LABEL_DISPLAY,
  BEACON_DRIVES,
  DOOMED_DOOMSIGNS,
  NOVA_FLARES,
  NOVA_BURN_MOVE,
  PROTEGE_RESOURCES,
} from '../constants.js';
import { PLAYBOOK_SHEETS } from '../playbook-sheet.js';

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makePill(text, tone = '') {
  return makeEl('span', `spotlightPill${tone ? ` ${tone}` : ''}`, text);
}

/**
 * Renders a compact, interactive "Class Resource" style strip on the Play tab
 * so players can use their playbook's core mechanic without leaving Play.
 */
export function renderPlaybookSpotlight({
  container,
  state,
  gameData,
  onSave,
  onRefresh,
  onOpenPlaybookTab,
  onTriggerAction,
  onMarkPotential,
  onStrikeBeaconDrive,
  onToast,
}) {
  if (!container) return;
  container.replaceChildren();

  const pbId = state.playbook;
  const pb = gameData?.playbooks?.[pbId];
  const sheet = PLAYBOOK_SHEETS[pbId];
  if (!pb || !sheet) return;

  const card = makeEl('div', 'spotlightCard');

  const header = makeEl('div', 'spotlightHeader');
  const titleWrap = makeEl('div', 'spotlightTitleWrap');
  titleWrap.appendChild(makeEl('span', 'spotlightEyebrow', pb.name));
  titleWrap.appendChild(makeEl('strong', 'spotlightTitle', sheet.title));
  header.appendChild(titleWrap);

  const openFullBtn = makeEl('button', 'btn secondary spotlightLink', 'Full Tracker →');
  openFullBtn.type = 'button';
  openFullBtn.addEventListener('click', () => onOpenPlaybookTab?.());
  header.appendChild(openFullBtn);
  card.appendChild(header);

  const body = makeEl('div', 'spotlightBody');

  if (pbId === 'the_nova') {
    const burn = Math.max(0, Number(state.nova?.burn || 0) || 0);
    const burnBar = makeEl('div', 'spotlightRow');
    burnBar.appendChild(makeEl('span', 'spotlightMetricLabel', 'Burn'));
    const dec = makeEl('button', 'btn secondary compactBtn', '−');
    dec.type = 'button';
    dec.setAttribute('aria-label', 'Decrease Burn');
    dec.disabled = burn <= 0;
    dec.addEventListener('click', () => {
      state.nova.burn = Math.max(0, burn - 1);
      onSave?.();
      onRefresh?.();
    });
    const val = makeEl('strong', 'spotlightMetricValue', String(burn));
    const inc = makeEl('button', 'btn secondary compactBtn', '+');
    inc.type = 'button';
    inc.setAttribute('aria-label', 'Increase Burn');
    inc.addEventListener('click', () => {
      state.nova.burn = burn + 1;
      onSave?.();
      onRefresh?.();
    });
    const markedConds = Object.values(state.conditions || {}).filter(Boolean).length;
    const chargeBadge = makePill(`Charge Up: 2d6 +${markedConds}`, 'warn');
    chargeBadge.title = 'Roll 2d6 + marked Conditions to charge up Burn (10+: 3 Burn, 7-9: 3 Burn + mark Condition, 6-: 2 Burn + mark 3 Conditions)';
    const reset = makeEl('button', 'btn secondary compactBtn', 'End Scene (0)');
    reset.type = 'button';
    reset.disabled = burn === 0;
    reset.addEventListener('click', () => {
      state.nova.burn = 0;
      onSave?.();
      onRefresh?.();
      onToast?.('End of scene — Burn cleared.');
    });
    burnBar.append(dec, val, inc, chargeBadge, reset);
    body.appendChild(burnBar);

    const activeFlares = NOVA_FLARES.filter((f) => (state.nova?.flares || []).some((s) => s.id === f.id && s.checked));
    if (activeFlares.length) {
      const flareRow = makeEl('div', 'spotlightChips');
      for (const flare of activeFlares) {
        const [name, ...rest] = flare.text.split(':');
        const cost = flare.id === 'overcharge' ? 2 : 1;
        const btn = makeEl('button', 'btn secondary spotlightChipBtn', `${name.trim()} (${cost} Burn)`);
        btn.type = 'button';
        btn.title = rest.join(':').trim();
        btn.disabled = burn < cost;
        btn.addEventListener('click', () => {
          if ((state.nova?.burn || 0) < cost) {
            onToast?.(`Need ${cost} Burn for ${name.trim()}.`);
            return;
          }
          state.nova.burn = Math.max(0, (state.nova.burn || 0) - cost);
          onSave?.();
          onRefresh?.();
          onToast?.(`Spent ${cost} Burn on ${name.trim()}: ${rest.join(':').trim()}`);
        });
        flareRow.appendChild(btn);
      }
      body.appendChild(flareRow);
    }
  } else if (pbId === 'the_doomed') {
    const doomTrack = Array.isArray(state.doomed?.doomTrack) ? state.doomed.doomTrack : [false, false, false, false, false];
    const markedCount = doomTrack.filter(Boolean).length;
    const row = makeEl('div', 'spotlightRow');
    if (state.doomed?.nemesis) row.appendChild(makePill(`Nemesis: ${state.doomed.nemesis}`, 'warn'));
    row.appendChild(makeEl('span', 'spotlightMetricLabel', `Doom (${markedCount}/5)`));

    const boxes = makeEl('div', 'spotlightBoxes');
    for (let i = 0; i < 5; i += 1) {
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(doomTrack[i]);
      cb.setAttribute('aria-label', `Doom ${i + 1}`);
      cb.addEventListener('change', () => {
        state.doomed.doomTrack[i] = cb.checked;
        onSave?.();
        onRefresh?.();
        if (state.doomed.doomTrack.every(Boolean)) {
          onToast?.('Doom Track full! Clear it and unlock a new Doomsign on the Playbook tab.');
        }
      });
      boxes.appendChild(cb);
    }
    const clearBtn = makeEl('button', 'btn secondary compactBtn', 'Clear Doom');
    clearBtn.type = 'button';
    clearBtn.disabled = markedCount === 0;
    clearBtn.addEventListener('click', () => {
      state.doomed.doomTrack = [false, false, false, false, false];
      onSave?.();
      onRefresh?.();
      onToast?.('Doom Track cleared.');
    });
    row.append(boxes, clearBtn);
    body.appendChild(row);

    const activeSigns = DOOMED_DOOMSIGNS.filter((s) => Boolean(state.doomed?.doomsigns?.[s.key]));
    if (activeSigns.length) {
      const signRow = makeEl('div', 'spotlightChips');
      for (const sign of activeSigns) {
        const btn = makeEl('button', 'btn secondary spotlightChipBtn', `Use ${sign.label} (+1 Doom)`);
        btn.type = 'button';
        btn.title = sign.rulesText;
        btn.addEventListener('click', () => {
          const idx = state.doomed.doomTrack.findIndex((b) => !b);
          if (idx >= 0) {
            state.doomed.doomTrack[idx] = true;
            onSave?.();
            onRefresh?.();
            onToast?.(`Used ${sign.label} (marked Doom).${state.doomed.doomTrack.every(Boolean) ? ' Doom Track is now full!' : ''}`);
          } else {
            onToast?.('Doom Track is already full! Clear it and take a new Doomsign first.');
          }
        });
        signRow.appendChild(btn);
      }
      body.appendChild(signRow);
    }
  } else if (pbId === 'the_beacon') {
    const activeIds = Array.isArray(state.beacon?.activeDriveIds) ? state.beacon.activeDriveIds : [];
    const struckCount = (state.beacon?.struckDriveIds || []).length;
    const summary = makeEl('div', 'spotlightRow');
    summary.appendChild(makePill(`Active Drives: ${activeIds.length}/4`));
    summary.appendChild(makePill(`Completed: ${struckCount}/${BEACON_DRIVES.length}`, 'good'));
    body.appendChild(summary);

    if (activeIds.length) {
      const list = makeEl('div', 'spotlightDriveList');
      for (const id of activeIds) {
        const drive = BEACON_DRIVES.find((d) => d.id === id);
        const item = makeEl('div', 'spotlightDriveItem');
        item.appendChild(makeEl('span', '', drive?.text || id));
        const btn = makeEl('button', 'btn secondary compactBtn', 'Strike');
        btn.type = 'button';
        btn.addEventListener('click', () => onStrikeBeaconDrive?.(id));
        item.appendChild(btn);
        list.appendChild(item);
      }
      body.appendChild(list);
    }
  } else if (pbId === 'the_bull') {
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Love: ${state.bull?.love || '—'}`, 'good'));
    row.appendChild(makePill(`Rival: ${state.bull?.rival || '—'}`, 'bad'));
    for (const role of (state.bull?.roles || [])) row.appendChild(makePill(role));
    body.appendChild(row);

    const controls = makeEl('div', 'spotlightRow');
    const targetToggle = makeEl('label', 'spotlightCheck');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(state.bull?.heartTarget);
    cb.addEventListener('change', () => {
      state.bull.heartTarget = cb.checked;
      onSave?.();
      onRefresh?.();
    });
    targetToggle.append(cb, makeEl('span', '', 'Target is Love/Rival'));
    controls.appendChild(targetToggle);

    if ((state.bull?.roles || []).includes('Friend')) {
      const potBtn = makeEl('button', 'btn secondary compactBtn', 'Comforted by Love/Rival → +Potential');
      potBtn.type = 'button';
      potBtn.addEventListener('click', () => {
        const res = onMarkPotential?.();
        onToast?.(res?.didMark ? 'Marked Potential (Bull’s Heart: Friend).' : 'Potential track is full.');
      });
      controls.appendChild(potBtn);
    }
    body.appendChild(controls);
  } else if (pbId === 'the_janus') {
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Secret ID: ${state.janus?.secretIdentity || '—'}`));
    if ((state.selectedMoves || []).includes('game_face')) {
      const gf = makeEl('label', 'spotlightCheck');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.janus?.gameFaceActive);
      cb.addEventListener('change', () => {
        state.janus.gameFaceActive = cb.checked;
        onSave?.();
        onRefresh?.();
      });
      gf.append(cb, makeEl('span', '', 'Game Face (+1 ongoing)'));
      row.appendChild(gf);
    }
    body.appendChild(row);

    const obList = makeEl('div', 'spotlightDriveList');
    for (let i = 0; i < (state.janus?.obligations || []).length; i += 1) {
      const ob = state.janus.obligations[i];
      if (!ob.name && !ob.boxes?.some(Boolean)) continue;
      const item = makeEl('div', 'spotlightDriveItem');
      item.appendChild(makeEl('span', '', ob.name || `Obligation ${i + 1}`));
      const boxes = makeEl('div', 'spotlightBoxes');
      for (let j = 0; j < 4; j += 1) {
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(ob.boxes?.[j]);
        cb.setAttribute('aria-label', `${ob.name || `Obligation ${i + 1}`} box ${j + 1}`);
        cb.addEventListener('change', () => {
          ob.boxes[j] = cb.checked;
          onSave?.();
          onRefresh?.();
        });
        boxes.appendChild(cb);
      }
      item.appendChild(boxes);
      obList.appendChild(item);
    }
    if (obList.children.length) body.appendChild(obList);
  } else if (pbId === 'the_protege') {
    const embodies = String(state.playbookFields?.the_protege?.embodies || '').trim().toLowerCase();
    const denies = String(state.playbookFields?.the_protege?.denies || '').trim().toLowerCase();
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Mentor: ${state.protege?.mentor || '—'}`));
    if (embodies) row.appendChild(makePill(`Embodies: ${LABEL_DISPLAY[embodies] || embodies}`, 'good'));
    if (denies) row.appendChild(makePill(`Denies: ${LABEL_DISPLAY[denies] || denies}`, 'bad'));
    const chosenResources = PROTEGE_RESOURCES.filter((_, i) => Boolean(state.protege?.resources?.[i]));
    for (const r of chosenResources) row.appendChild(makePill(r.text));
    body.appendChild(row);
  } else if (pbId === 'the_soldier') {
    const row = makeEl('div', 'spotlightRow');
    const orders = state.playbookFields?.the_soldier?.orders?.trim();
    row.appendChild(makePill(orders ? `Orders: ${orders}` : 'Acting on orders? Swap to +Soldier on any move'));
    if ((state.selectedMoves || []).includes('it_kinda_feels_personal')) {
      const lab = makeEl('label', 'spotlightCheck');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.soldier?.personalOngoing);
      cb.addEventListener('change', () => {
        state.soldier.personalOngoing = cb.checked;
        onSave?.();
        onRefresh?.();
      });
      lab.append(cb, makeEl('span', '', 'Personal Vendetta (+1 ongoing)'));
      row.appendChild(lab);
    }
    if ((state.selectedMoves || []).includes('ask_for_resources')) {
      const lab = makeEl('label', 'spotlightCheck');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.soldier?.resourcesOngoing);
      cb.addEventListener('change', () => {
        state.soldier.resourcesOngoing = cb.checked;
        onSave?.();
        onRefresh?.();
      });
      lab.append(cb, makeEl('span', '', 'Deploying Resources (+1 ongoing)'));
      row.appendChild(lab);
    }
    body.appendChild(row);
  } else if (pbId === 'the_brain') {
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Shame: ${state.brain?.shameType || 'Unset'}`, 'warn'));
    const lab = makeEl('label', 'spotlightCheck');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(state.brain?.amendsMade);
    cb.addEventListener('change', () => {
      state.brain.amendsMade = cb.checked;
      onSave?.();
      onRefresh?.();
    });
    lab.append(cb, makeEl('span', '', 'Amends made this session'));
    row.appendChild(lab);
    body.appendChild(row);
  } else if (pbId === 'the_harbinger') {
    const filled = (state.harbinger?.connections || []).filter((c) => c.name?.trim()).length;
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Connections: ${filled}/4`));
    if ((state.selectedMoves || []).includes('twenty_first_century_studies')) {
      const lab = makeEl('label', 'spotlightCheck');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.harbinger?.futureStudiesActive);
      cb.addEventListener('change', () => {
        state.harbinger.futureStudiesActive = cb.checked;
        onSave?.();
        onRefresh?.();
      });
      lab.append(cb, makeEl('span', '', '21st Century Studies (+1 ongoing)'));
      row.appendChild(lab);
    }
    body.appendChild(row);
  } else if (pbId === 'the_innocent') {
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Future Self: ${state.innocent?.futureSelf || '—'}`));
    const steps = (state.innocent?.futureSteps || []).length;
    const struck = (state.innocent?.struckSteps || []).length;
    row.appendChild(makePill(`Steps Struck: ${struck}/${steps}`, struck > 0 ? 'warn' : ''));
    const replacements = (state.innocent?.pathReplacements || []).length;
    if (replacements) row.appendChild(makePill(`Path Moves: ${replacements}`, 'bad'));
    body.appendChild(row);
  } else if (pbId === 'the_joined') {
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Other Half: ${state.joined?.otherHalf || '—'}`));
    if (state.joined?.partnerPlaybook) {
      row.appendChild(makePill(`Partner: ${gameData?.playbooks?.[state.joined.partnerPlaybook]?.name || state.joined.partnerPlaybook}`));
    }
    row.appendChild(makePill(`Bonds: ${(state.joined?.bonds || []).length}`));
    body.appendChild(row);
  } else if (pbId === 'the_legacy') {
    const row = makeEl('div', 'spotlightRow');
    if (state.legacy?.name) row.appendChild(makePill(`Legacy: ${state.legacy.name}`));
    const members = (state.legacy?.members || []).filter((m) => m.trim());
    for (const member of members) row.appendChild(makePill(member));
    if (!row.children.length) row.appendChild(makePill('Add your Legacy members on the Playbook tab'));
    body.appendChild(row);
  } else if (pbId === 'the_newborn') {
    const filled = (state.newborn?.lessons || []).filter((l) => (l.text || '').trim()).length;
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Lessons: ${filled}/4`));
    if (state.newborn?.creator) row.appendChild(makePill(`Creator: ${state.newborn.creator}`));
    if (state.newborn?.damaged) row.appendChild(makePill('Damaged (+1 Powerful Blow)', 'bad'));
    body.appendChild(row);
  } else if (pbId === 'the_nomad') {
    const row = makeEl('div', 'spotlightRow');
    row.appendChild(makePill(`Influence Given: ${state.nomad?.influenceGivenOut || 0}/6`));
    row.appendChild(makePill('Reject Influence: -2 (Putting Down Roots)', 'warn'));
    body.appendChild(row);
  } else if (pbId === 'the_reformed') {
    const obs = (state.reformed?.obligations || []).filter((o) => o.villain?.trim() || o.boxes?.some(Boolean));
    const row = makeEl('div', 'spotlightRow');
    if (!obs.length) {
      row.appendChild(makePill('No active villain obligations'));
    } else {
      for (const ob of obs) {
        const count = (ob.boxes || []).filter(Boolean).length;
        row.appendChild(makePill(`${ob.villain || 'Contact'}: ${count}/4`, count > 0 ? 'warn' : ''));
      }
    }
    body.appendChild(row);
  } else if (pbId === 'the_scion') {
    const filled = (state.scion?.respectTracks || []).filter((t) => t.npcName?.trim() || t.track > 0);
    const row = makeEl('div', 'spotlightRow');
    if (!filled.length) {
      row.appendChild(makePill('Set your Respect tracks on the Playbook tab'));
    } else {
      for (const item of filled) {
        row.appendChild(makePill(`${item.npcName || item.npcRole}: ${item.track}/4`, item.track >= 4 ? 'good' : ''));
      }
    }
    body.appendChild(row);
  } else if (pbId === 'the_star') {
    const row = makeEl('div', 'spotlightRow');
    const img = state.playbookFields?.the_star?.publicImage?.trim();
    if (img) row.appendChild(makePill(`Image: ${img}`));
    row.appendChild(makePill(`Advantages: ${(state.star?.audience?.advantages || []).length}/2`, 'good'));
    row.appendChild(makePill(`Demands: ${(state.star?.audience?.demands || []).length}/2`, 'warn'));
    body.appendChild(row);
  } else {
    // Delinquent, Outsider, Transformed
    const fields = state.playbookFields?.[pbId] || {};
    const row = makeEl('div', 'spotlightRow');
    for (const [key, label] of sheet.fields) {
      const val = (fields[key] || '').trim();
      if (val) row.appendChild(makePill(`${label}: ${val.length > 48 ? `${val.slice(0, 48)}…` : val}`));
    }
    if (!row.children.length) row.appendChild(makeEl('span', 'muted', sheet.focus));
    body.appendChild(row);
  }

  card.appendChild(body);
  container.appendChild(card);
}
