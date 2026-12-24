import {
  SPECIAL_MOVES,
  CONDITION_CLEARING_TRIGGERS,
  COMMON_CONDITION_CLEARING,
  END_OF_SESSION_QUESTIONS,
} from '../constants.js';

function makeMoveDetails(m) {
  const d = document.createElement('details');
  d.dataset.searchText = `${m.name || ''} ${m.description || ''} ${Object.values(m.results || {}).join(' ')}`.toLowerCase();
  const s = document.createElement('summary');
  s.textContent = m.name;

  const block = document.createElement('div');
  block.className = 'ruleBlock';

  const desc = document.createElement('div');
  desc.className = 'desc';
  desc.textContent = m.description || '';

  const pre = document.createElement('pre');
  const r10 = m.results?.['10+'] ? `10+: ${m.results['10+']}` : '';
  const r79 = m.results?.['7-9'] ? `\n\n7-9: ${m.results['7-9']}` : '';
  const r6 = m.results?.['6-'] ? `\n\n6-: ${m.results['6-']}` : '';
  pre.textContent = `${r10}${r79}${r6}`.trim();

  block.appendChild(desc);
  if (pre.textContent) block.appendChild(pre);

  d.appendChild(s);
  d.appendChild(block);
  return d;
}

function makeInfoDetails(title, bullets, open = false) {
  const d = document.createElement('details');
  d.open = open;
  d.dataset.searchText = `${title} ${bullets.join(' ')}`.toLowerCase();
  const s = document.createElement('summary');
  s.textContent = title;
  const block = document.createElement('div');
  block.className = 'ruleBlock';
  const ul = document.createElement('ul');
  ul.className = 'linkList';
  for (const text of bullets) {
    const li = document.createElement('li');
    li.textContent = text;
    ul.appendChild(li);
  }
  block.appendChild(ul);
  d.append(s, block);
  return d;
}

export function renderRulesReferencePanel({ gameData, rulesReference, query = '' }) {
  if (!gameData || !rulesReference) return;
  const q = query.trim().toLowerCase();
  rulesReference.replaceChildren();

  const addSection = (title, items, defaultOpen = false) => {
    const filtered = q
      ? items.filter((node) => (node.dataset.searchText || '').includes(q))
      : items;
    if (!filtered.length) return;
    const section = document.createElement('details');
    section.open = Boolean(q) || defaultOpen;
    const summary = document.createElement('summary');
    summary.textContent = title;
    const body = document.createElement('div');
    body.className = 'ruleBlock';
    for (const node of filtered) {
      if (q) node.open = true;
      body.appendChild(node);
    }
    section.append(summary, body);
    rulesReference.appendChild(section);
  };

  addSection('Basic Moves', Object.values(gameData.basic_moves || {}).map(makeMoveDetails), true);
  addSection('Special Moves', Object.values(SPECIAL_MOVES).map(makeMoveDetails), false);

  const teamItems = [
    makeInfoDetails('Enter Battle', [
      'Start by adding 2 Team to the pool.',
      '+1 Team if the leader has Influence over every teammate.',
      '+1 Team if everyone has the same purpose in the fight.',
      '-1 Team if any team member mistrusts the leader or team.',
      '-1 Team if the team is ill-prepared or off-balance.',
      'The leader may mark a Condition to avoid removing a Team.',
    ]),
    makeInfoDetails('Spending Team', [
      'Help a teammate: Spend 1 Team from the pool to give a teammate +1 to their roll (can be spent after rolling).',
      'Act selfishly: Say how your actions ignore or insult your teammates, spend 1 Team, and shift one Label up and one down (can be used after rolling to change the rolled Label).',
      'When time passes: Empty the Team pool and restore it to 1 Team.',
    ]),
  ];
  addSection('Team Mechanics', teamItems, false);

  const influenceItems = [
    makeInfoDetails('Holding & Using Influence', [
      'All adults hold Influence over you when first introduced.',
      'When you hold Influence over someone, take +1 to all moves targeting them (including Rejecting their Influence).',
      'Take advantage of Influence (surrender it): give them -2 on a roll they just made, inflict a Condition, or take an additional +1 on a move targeting them (after the roll).',
      'Gaining Influence again: on a teammate, immediately shift one of their Labels up and one down; on an NPC, take +1 forward against them.',
    ]),
  ];
  addSection('Influence', influenceItems, false);

  const conditionItems = [
    makeInfoDetails('Penalties & Clearing', [
      `Afraid (-2 Directly Engage): Clear — ${CONDITION_CLEARING_TRIGGERS.afraid}`,
      `Angry (-2 Comfort/Support or Pierce the Mask): Clear — ${CONDITION_CLEARING_TRIGGERS.angry}`,
      `Guilty (-2 Provoke or Assess): Clear — ${CONDITION_CLEARING_TRIGGERS.guilty}`,
      `Hopeless (-2 Unleash Your Powers): Clear — ${CONDITION_CLEARING_TRIGGERS.hopeless}`,
      `Insecure (-2 Defend or Reject Influence): Clear — ${CONDITION_CLEARING_TRIGGERS.insecure}`,
      COMMON_CONDITION_CLEARING,
      'Taken Out: If you must mark a Condition and all 5 are already marked, you flee or lose consciousness. When you return in a later scene, clear one Condition.',
    ]),
  ];
  addSection('Conditions & Taken Out', conditionItems, false);

  const peripheralItems = [
    makeInfoDetails('End of Session (Choose ONE)', [
      `${END_OF_SESSION_QUESTIONS[0]} Give Influence to who made you feel welcome, and clear a Condition or mark Potential.`,
      `${END_OF_SESSION_QUESTIONS[1]} Explain how you see yourself now; shift one Label up and one Label down.`,
      `${END_OF_SESSION_QUESTIONS[2]} Explain why you feel detached; take Influence over you away from another character.`,
    ]),
    makeInfoDetails('Moment of Truth', [
      'Unlock through advancement, then activate anytime to take full narrative control following your playbook script.',
      'After using your Moment of Truth, permanently lock one Label.',
    ]),
  ];
  addSection('End of Session & Growth', peripheralItems, false);

  addSection('Adult Moves', Object.values(gameData.adult_moves || {}).map(makeMoveDetails), false);

  if (!rulesReference.children.length) {
    const empty = document.createElement('div');
    empty.className = 'muted';
    empty.textContent = `No rules matched "${query.trim()}".`;
    rulesReference.appendChild(empty);
  }
}

export function renderGmReferencePanel({ gameData, gmReference, gmCoreSections, gmHardMoveExamples }) {
  if (!gameData || !gmReference) return;
  gmReference.replaceChildren();

  const basics = document.createElement('details');
  basics.open = true;
  const bs = document.createElement('summary');
  bs.textContent = 'Basic Moves (Quick GM Reference)';
  basics.appendChild(bs);
  const bb = document.createElement('div');
  bb.className = 'ruleBlock';
  for (const m of Object.values(gameData.basic_moves || {})) bb.appendChild(makeMoveDetails(m));
  basics.appendChild(bb);

  const gmCore = document.createElement('details');
  gmCore.open = true;
  const gcs = document.createElement('summary');
  gcs.textContent = 'GM Sheet: Core Reminders';
  gmCore.appendChild(gcs);
  const gcb = document.createElement('div');
  gcb.className = 'ruleBlock';
  const gcList = document.createElement('ul');
  gcList.className = 'linkList';
  for (const item of gmCoreSections) {
    const li = document.createElement('li');
    li.textContent = item;
    gcList.appendChild(li);
  }
  gcb.appendChild(gcList);
  gmCore.appendChild(gcb);

  const gmHard = document.createElement('details');
  const ghs = document.createElement('summary');
  ghs.textContent = 'GM Hard Move Ideas';
  gmHard.appendChild(ghs);
  const ghb = document.createElement('div');
  ghb.className = 'ruleBlock';
  const ghList = document.createElement('ul');
  ghList.className = 'linkList';
  for (const item of gmHardMoveExamples) {
    const li = document.createElement('li');
    li.textContent = item;
    ghList.appendChild(li);
  }
  ghb.appendChild(ghList);
  gmHard.appendChild(ghb);

  gmReference.appendChild(basics);
  gmReference.appendChild(gmCore);
  gmReference.appendChild(gmHard);
}
