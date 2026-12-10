function makeMoveDetails(m) {
  const d = document.createElement('details');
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

export function renderRulesReferencePanel({ gameData, rulesReference }) {
  if (!gameData || !rulesReference) return;
  rulesReference.replaceChildren();

  const basics = document.createElement('details');
  basics.open = true;
  const bs = document.createElement('summary');
  bs.textContent = 'Basic Moves';
  basics.appendChild(bs);
  const bb = document.createElement('div');
  bb.className = 'ruleBlock';
  for (const m of Object.values(gameData.basic_moves || {})) bb.appendChild(makeMoveDetails(m));
  basics.appendChild(bb);

  const adults = document.createElement('details');
  const as = document.createElement('summary');
  as.textContent = 'Adult Moves';
  adults.appendChild(as);
  const ab = document.createElement('div');
  ab.className = 'ruleBlock';
  for (const m of Object.values(gameData.adult_moves || {})) ab.appendChild(makeMoveDetails(m));
  adults.appendChild(ab);

  rulesReference.appendChild(basics);
  rulesReference.appendChild(adults);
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
