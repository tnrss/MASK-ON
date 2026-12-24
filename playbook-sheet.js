export const PLAYBOOK_SHEETS = {
  the_beacon: { title: 'Drives & new gear', focus: 'Track active and struck drives; record new gear and companion details.', fields: [['gear', 'Current gear'], ['pet', 'Companion pet'], ['petMoves', 'Three basic moves assisted by your pet'], ['driveNotes', 'Drive notes']] },
  the_brain: { title: 'Inventions & amends', focus: 'Track shame and amends; keep invention notes here.', fields: [['invention', 'Signature invention'], ['inventionNotes', 'Invention notes']] },
  the_bull: { title: 'Heart & relationships', focus: 'Track love, rivalry, heart roles and target context.', fields: [['heartNotes', 'Heart notes'], ['relationshipNotes', 'Relationship notes']] },
  the_delinquent: { title: 'Trouble & connections', focus: 'Track the people and situations affected by your moves.', fields: [['contacts', 'Contacts and targets'], ['troubleNotes', 'Trouble notes']] },
  the_doomed: { title: 'Doom & sanctuary', focus: 'Track nemesis, doom, doomsigns and sanctuary choices.', fields: [['doomNotes', 'Doom notes'], ['sanctuaryNotes', 'Sanctuary notes']] },
  the_harbinger: { title: 'Connections & future', focus: 'Track future roles and the context for future studies.', fields: [['futureNotes', 'Future notes'], ['connectionNotes', 'Connection notes']] },
  the_innocent: { title: 'Time & future self', focus: 'Track your future self and steps along that path.', fields: [['timePeriod', 'Time period'], ['futureNotes', 'Future-self notes']] },
  the_janus: { title: 'Identity & obligations', focus: 'Track your secret identity, obligations and game face.', fields: [['identityNotes', 'Identity notes'], ['obligationNotes', 'Obligation notes']] },
  the_joined: { title: 'Partner & distinctions', focus: 'Track your other half, bonds and distinctions.', fields: [['partnerNotes', 'Partner notes'], ['bondNotes', 'Bond and distinction notes']] },
  the_legacy: { title: 'Legacy & family', focus: 'Track your legacy name and members.', fields: [['legacyNotes', 'Legacy notes'], ['memberNotes', 'Member notes']] },
  the_newborn: { title: 'Lessons & support', focus: 'Track your creator or caretaker and lessons learned.', fields: [['creator', 'Creator or caretaker'], ['lessonNotes', 'Lesson notes']] },
  the_nomad: { title: 'Travel & factions', focus: 'Track past factions and Influence given out.', fields: [['homeworld', 'Homeworld or origin'], ['travelNotes', 'Travel notes']] },
  the_nova: { title: 'Burn & flares', focus: 'Track burn and selected flares.', fields: [['burnNotes', 'Burn notes'], ['flareNotes', 'Flare notes']] },
  the_outsider: { title: 'Home & belonging', focus: 'Track your origin, demeanor, vehicle and connections to Earth.', fields: [['homeworld', 'Homeworld or origin'], ['demeanor', 'Demeanor'], ['vehicle', 'Vehicle look, strengths and weaknesses'], ['hold', 'Home contact hold'], ['belongingNotes', 'Belonging notes']] },
  the_protege: { title: 'Mentor & resources', focus: 'Track mentor resources and your shared and unique abilities.', fields: [['sharedAbility', 'Shared ability'], ['ownAbility', 'Your own ability'], ['mentorAbility', 'Mentor ability'], ['embodies', 'Mentor embodies', 'label'], ['denies', 'Mentor denies', 'label']] },
  the_reformed: { title: 'Past & obligations', focus: 'Track obligations and the people from your former life.', fields: [['formerLife', 'Former-life contacts'], ['obligationNotes', 'Obligation notes']] },
  the_scion: { title: 'Respect & lineage', focus: 'Track respect and advancement for each person.', fields: [['lineage', 'Lineage'], ['respectNotes', 'Respect notes']] },
  the_soldier: { title: 'Orders & resources', focus: 'Track your call sign, extra Label and mission context.', fields: [['orders', 'Current orders'], ['resourceNotes', 'Resource notes']] },
  the_star: { title: 'Audience & image', focus: 'Track audience traits, advantages and demands.', fields: [['publicImage', 'Public image'], ['audienceNotes', 'Audience notes']] },
  the_transformed: { title: 'Form & change', focus: 'Track the physical and personal effects of your transformation.', fields: [['formerSelf', 'Former self'], ['formNotes', 'Form and change notes']] },
};

export function sheetFields(playbook) {
  return PLAYBOOK_SHEETS[playbook]?.fields || [];
}

export function normalizePlaybookFields(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  return Object.fromEntries(Object.entries(input).filter(([key]) => key in PLAYBOOK_SHEETS).map(([key, value]) => [
    key, value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).filter(([field, text]) => sheetFields(key).some(([id]) => id === field) && typeof text === 'string'))
      : {},
  ]));
}

export const JOINED_PARTNER_PLAYBOOKS = ['the_delinquent', 'the_outsider', 'the_transformed'];

export function joinedPartnerMoves(character, gameData) {
  const joined = character?.joined;
  if (character?.playbook !== 'the_joined' || !JOINED_PARTNER_PLAYBOOKS.includes(joined?.partnerPlaybook)) return [];
  return (joined.partnerMoves || []).slice(0, 2).map((id) => {
    const move = gameData?.playbooks?.[joined.partnerPlaybook]?.playbook_moves?.find((item) => item.id === id);
    return move ? { ...move, id: `joined::${joined.partnerPlaybook}::${id}` } : null;
  }).filter(Boolean);
}
