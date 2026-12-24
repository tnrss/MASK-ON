export const STORAGE_KEY = 'masks_character';

export const UI_LEFT_WIDTH_KEY = 'masks_ui_left_width';
export const UI_RULES_OPEN_KEY = 'masks_ui_rules_open';
export const UI_THEME_KEY = 'masks_ui_theme';
export const REFERENCE_PDF_URL_KEY = 'masks_reference_pdf_url';
export const STATE_SCHEMA_VERSION = 1;

export const COMMON_CONDITION_CLEARING = 'Any Condition can also be cleared when someone comforts or supports you.';

export const CONDITION_CLEARING_TRIGGERS = {
  afraid: 'Run from something difficult.',
  angry: 'Hurt someone or break something important.',
  guilty: 'Make a sacrifice to absolve your guilt.',
  hopeless: 'Fling yourself into easy relief.',
  insecure: 'Take foolhardy action without talking to your team.',
};

export const END_OF_SESSION_QUESTIONS = [
  'Did you grow closer to the team?',
  'Did you grow into your own image of yourself?',
  'Did you grow away from the team?',
];

export const LABEL_MIN = -2;
export const LABEL_MAX = 3;

export const LABEL_ORDER = ['danger', 'freak', 'savior', 'superior', 'mundane', 'soldier'];
export const LABEL_DISPLAY = {
  danger: 'Danger',
  freak: 'Freak',
  savior: 'Savior',
  superior: 'Superior',
  mundane: 'Mundane',
  soldier: 'Soldier',
};

export const POTENTIAL_BOXES = 5;

export const STANDARD_ADVANCEMENTS = [
  'Take another move from your playbook',
  'Take another move from your playbook',
  'Take a move from another playbook',
  'Take a move from another playbook',
  'Someone permanently loses Influence over you; add +1 to a Label',
  'Rearrange your Labels as you choose, and add +1 to a Label',
  'Unlock your Moment of Truth',
];

export const ADULT_ADVANCEMENTS = [
  "Unlock your Moment of Truth after it's been used once",
  'Change playbooks',
  'Take an adult move',
  'Take an adult move',
  'Lock a Label, and add +1 to a Label of your choice',
  'Retire from the life or become a paragon of the city',
];

export const GM_SHEET_CORE_SECTIONS = [
  'Make Halcyon City feel like a comic book world in motion.',
  'Keep the spotlight on the heroes and their messy lives.',
  'Push hard on consequences when they miss or hesitate.',
  'Use Conditions, Influence, and collateral damage to escalate scenes.',
  'Ask provocative questions and build from the answers.',
];

export const GM_HARD_MOVE_EXAMPLES = [
  'Separate them from each other or from what they need.',
  'Capture someone, expose someone, or put someone in immediate danger.',
  'Inflict a condition and show the emotional fallout.',
  'Take away an opportunity, asset, or position of control.',
  'Escalate the threat level with new dangers or collateral damage.',
  'Announce off-panel trouble and cut back at the worst time.',
  'Shift labels via NPC influence or social pressure.',
  'Turn their move back on them with a twist or hard bargain.',
];

export const GM_VILLAIN_GENERATIONS = [
  { id: 'gold', label: 'Gold', tone: 'Goofy, fun, light-hearted' },
  { id: 'silver', label: 'Silver', tone: 'Grandiose, cosmic, epic' },
  { id: 'bronze', label: 'Bronze', tone: 'Down-to-earth, simple' },
  { id: 'modern', label: 'Modern', tone: 'Meme-worthy, unique' },
];

export const GM_VILLAIN_DRIVE_SUGGESTIONS = [
  'To bring justice to the guilty',
  'To create and enforce order',
  'To defend those like them',
  'To defeat a hated archenemy',
  'To demand attention and focus',
  'To destroy threats to peace',
  'To free those in chains',
  'To obtain massive wealth',
  'To overturn an unjust system',
  'To protect their home and loved ones',
  'To prove the failures of corrupt heroes',
  'To rally and inspire others',
  'To seize control of threats',
  'To take vengeance',
  'To uncover the secrets of the world',
];

export const GM_VILLAIN_CONDITION_ORDER = ['afraid', 'angry', 'guilty', 'hopeless', 'insecure'];

export const GM_VILLAIN_CONDITION_MOVES = {
  afraid: [
    'Hide out of harm\'s way',
    'Flee from danger or difficulty',
    'Lash out without thought at a threat',
    'Plead for mercy',
    'Throw up blocks and walls',
  ],
  angry: [
    'Vent through unthinking violence',
    'Break the environment',
    'Shut down conversation',
    'Lash out at any vulnerability',
    'Escalate the situation dangerously',
  ],
  guilty: [
    'Seek forgiveness',
    'Sacrifice anything or everything for redemption',
    'Turn to the unthinkable',
    'Implicate others in guilt',
    'Reveal the nature of their drive',
  ],
  hopeless: [
    'Give up without a fight',
    'Burn down the world around them',
    'Seek any light in the dark',
    'Undermine others\' beliefs',
    'Veer toward drastic action',
  ],
  insecure: [
    'Double down on broken plans',
    'Follow the lead of someone else',
    'Doubt and question their own allies',
    'Admit wrongful action',
    'Recede into the background',
  ],
};

export const GM_ARC_TYPES = {
  corruption: {
    label: 'Corruption',
    subtypes: [
      { name: 'Falling Hero', impulse: 'Commit to rigid code' },
      { name: 'Greedy Power', impulse: 'Wield power selfishly' },
      { name: 'Stolen Innocence', impulse: 'Make terrible decisions' },
      { name: 'Twisted Truth', impulse: 'Spin lies' },
      { name: 'Traitorous Ally', impulse: 'Betray' },
    ],
    moves: [
      'Pontificate about true nature',
      'Present enticing gifts',
      'Offer temporary alliance',
      'Twist narrative publicly',
      'Make threats',
    ],
  },
  invasion: {
    label: 'Invasion',
    subtypes: [
      { name: 'Aliens', impulse: 'Subvert/eliminate those in power' },
      { name: 'Criminals', impulse: 'Seize territory' },
      { name: 'Outsiders', impulse: 'Subvert/eliminate those without power' },
      { name: 'Time travelers', impulse: 'Control predecessors' },
      { name: 'Spies', impulse: 'Take control of resources' },
    ],
    moves: [
      'Pour forth a horde',
      'Directly assault a stronghold',
      'Secretly infiltrate',
      'Demand submission',
      'Capture innocents',
    ],
  },
  restriction: {
    label: 'Restriction',
    subtypes: [
      { name: 'Law', impulse: 'Outlaw and restrict' },
      { name: 'Military', impulse: 'Crack down' },
      { name: 'Agents', impulse: 'Control how others use power' },
      { name: 'Heroes', impulse: 'Uphold tradition' },
      { name: 'Corporations', impulse: 'Protect interests' },
    ],
    moves: [
      'Deploy surprising strength',
      'Offer a warning',
      'Interfere in heroic situations',
      'Create new rules',
      'Reward obedience',
    ],
  },
  destruction: {
    label: 'Destruction',
    subtypes: [
      { name: 'Defenders of the City', impulse: 'Draw out defenders' },
      { name: 'Item of Power', impulse: 'Smash and grab' },
      { name: 'Prison', impulse: 'Free the restrained' },
      { name: 'Authorities', impulse: 'Break tradition' },
      { name: 'Dangers', impulse: 'Hunt and pursue' },
    ],
    moves: [
      'Leave a trail of rubble',
      'Endanger innocents',
      'Break bindings on a danger',
      'Destroy a public landmark',
      'Explain necessity for destruction',
    ],
  },
  restoration: {
    label: 'Restoration',
    subtypes: [
      { name: 'Redemption', impulse: 'Draw into the light' },
      { name: 'Reclamation', impulse: 'Repel through force' },
      { name: 'Rebellion', impulse: 'Subvert through chaos' },
      { name: 'Reconstruction', impulse: 'Rebuild despite danger' },
    ],
    moves: [
      'Reveal a rebuilt threat',
      'Uncover an old secret',
      'Rally the people',
      'Destroy forces in power',
      'Share a vision of the future',
    ],
  },
};

export const GM_HOOK_TEMPLATES = [
  {
    key: 'danger_vs_freak',
    label: 'Danger vs Freak',
    leftLabel: 'Danger',
    leftImpulse: 'Remind of collateral damage',
    rightLabel: 'Freak',
    rightImpulse: 'Play up strangeness/capabilities',
  },
  {
    key: 'danger_vs_mundane',
    label: 'Danger vs Mundane',
    leftLabel: 'Danger',
    leftImpulse: 'Mistrust and provoke',
    rightLabel: 'Mundane',
    rightImpulse: 'Interrupt dangerous situations',
  },
  {
    key: 'danger_vs_savior',
    label: 'Danger vs Savior',
    leftLabel: 'Danger',
    leftImpulse: 'Push towards fight',
    rightLabel: 'Savior',
    rightImpulse: 'Push away from fight, towards saving lives',
  },
  {
    key: 'danger_vs_superior',
    label: 'Danger vs Superior',
    leftLabel: 'Danger',
    leftImpulse: 'Infuriate and provoke',
    rightLabel: 'Superior',
    rightImpulse: 'Point out failures of control',
  },
  {
    key: 'freak_vs_mundane',
    label: 'Freak vs Mundane',
    leftLabel: 'Freak',
    leftImpulse: 'Isolate and drive away',
    rightLabel: 'Mundane',
    rightImpulse: 'Make normal',
  },
  {
    key: 'freak_vs_savior',
    label: 'Freak vs Savior',
    leftLabel: 'Freak',
    leftImpulse: 'Praise immense power',
    rightLabel: 'Savior',
    rightImpulse: 'Place responsibility',
  },
  {
    key: 'freak_vs_superior',
    label: 'Freak vs Superior',
    leftLabel: 'Freak',
    leftImpulse: 'Call out flaws of strangeness',
    rightLabel: 'Superior',
    rightImpulse: 'Praise power of strangeness',
  },
  {
    key: 'mundane_vs_savior',
    label: 'Mundane vs Savior',
    leftLabel: 'Mundane',
    leftImpulse: 'Ask for empathy/mercy',
    rightLabel: 'Savior',
    rightImpulse: 'Demand defense for innocents',
  },
  {
    key: 'mundane_vs_superior',
    label: 'Mundane vs Superior',
    leftLabel: 'Mundane',
    leftImpulse: 'Require compromise',
    rightLabel: 'Superior',
    rightImpulse: 'Detach and distance',
  },
  {
    key: 'savior_vs_superior',
    label: 'Savior vs Superior',
    leftLabel: 'Savior',
    leftImpulse: 'Highlight impending threats',
    rightLabel: 'Superior',
    rightImpulse: 'Present opportunities for action',
  },
];

export const GM_HARD_MOVES = [
  'Inflict a condition on someone',
  'Take Influence over someone',
  'Bring together estranged allies',
  'Capture someone',
  'Put innocents in immediate danger',
  'Show the costs of collateral damage',
  'Reveal a hidden truth from the future',
  'Make someone pay a price for victory',
  'Turn their move back on them',
  'Tell someone who they should be',
  'Announce off-panel trouble and cut back at the worst time',
  'Shift labels via NPC influence or social pressure',
  'Endanger a mentor or loved one',
  'Expose a secret or weakness',
  'Reveal an old enemy is still alive',
  'Show that someone was not who they seemed',
  'Destroy a location or landmark',
  'Take away a power or resource',
  'Force a choice with no good options',
  'Escalate the threat level dramatically',
];

export const PLAYBOOK_ADVANCEMENT_EXTRAS = {
  the_beacon: [
    'Cross off a Drive from your list and gain its reward',
    'Get a new piece of signature gear or upgrade an existing one',
  ],
  the_brain: [
    'Take a new Sanctuary or lab upgrade for your inventions',
    'Resolve a major piece of your Shame with the table',
  ],
  the_bull: [
    "Choose another two roles for The Bull's Heart",
    'Add +1 to any two Labels',
  ],
  the_delinquent: [
    'Add +1 to any Label (max +3)',
  ],
  the_doomed: [
    'Get a new Sanctuary feature or remove a Sanctuary downside',
    'Clear a Doomsign or unlock a custom Doomsign',
  ],
  the_harbinger: [
    'Add a new future Connection or resolve an existing one',
  ],
  the_innocent: [
    'Circle or cross off a Future Self step on your own terms',
  ],
  the_janus: [
    'Take a new Obligation or permanently resolve an existing Obligation',
  ],
  the_joined: [
    'Take another Bond with your other half',
    'Take another move from your other half’s playbook',
  ],
  the_legacy: [
    'Add a new member to your Legacy',
    'Take the Sanctuary or Mentor resource tied to your Legacy',
  ],
  the_newborn: [
    'Cross off a Lesson and rewrite what you believe',
    'Gain a new Creator Support option',
  ],
  the_nomad: [
    'Increase or shift your Putting Down Roots limit with the table',
  ],
  the_nova: [
    'Unlock three new flares',
    'Unlock three new flares',
    "Take The Bull's Heart from The Bull playbook",
  ],
  the_outsider: [
    'Add a new strength or remove a weakness on your vehicle/craft',
  ],
  the_protege: [
    'Choose another Resource provided by your Mentor',
    'Shift which Label your Mentor embodies or denies',
  ],
  the_reformed: [
    'Clear two boxes of Obligation or add a new former-life contact',
  ],
  the_scion: [
    'Add a new Respect target or shift your Lineage bond',
  ],
  the_soldier: [
    'Add +1 to your Soldier Label (max +3)',
    'Upgrade your A.E.G.I.S. clearance or mission resources',
  ],
  the_star: [
    'Choose a new Audience advantage or drop an Audience demand',
  ],
  the_transformed: [
    'Gain a new manifestation of your monstrous form',
  ],
};

export const PLAYBOOK_METADATA = {
  the_beacon: {
    source: 'Core Rules',
    signature: 'Drives (20-item hero bucket list)',
    tagline: 'An ordinary teen without grand powers, driven by sheer heart and a checklist of daring heroic moments.',
    abilities: ['Bow & trick arrows', 'Swords', 'Camouflage & stealth', 'Martial arts', 'Phasing', 'Acrobatics'],
  },
  the_bull: {
    source: 'Core Rules',
    signature: "The Bull's Heart (Love & Rival)",
    tagline: 'A living weapon forged by someone else’s cruelty, fiercely loyal to their Love and provoked by their Rival.',
    abilities: ['Superhuman physique', 'Flaming weaponry', 'Impossibly sharp weapons', 'Tactile telekinesis', 'Leaping', 'Enhanced senses'],
  },
  the_delinquent: {
    source: 'Core Rules',
    signature: 'Rule-breaking & Trickery',
    tagline: 'A rebellious troublemaker who bends rules, needles authority, and refuses to be boxed in.',
    abilities: ['Teleportation', 'Illusions', 'Gadgetry & hacking', 'Psychic weapons', 'Power negation'],
  },
  the_doomed: {
    source: 'Core Rules',
    signature: 'Doom Track, Doomsigns & Sanctuary',
    tagline: 'Marked by an approaching fate and a sworn nemesis, tapping dangerous power as the clock ticks down.',
    abilities: ['Telekinesis & telepathy', 'Hexes & curses', 'Memory manipulation', 'Vitality absorption'],
  },
  the_janus: {
    source: 'Core Rules',
    signature: 'Secret Identity & Obligations',
    tagline: 'A masked teen juggling heroic rescues with homework, family duties, and civilian stress.',
    abilities: ['Acrobatics / parkour', 'Bone-crushing strength', 'Impossible mobility', 'Signature weapon', 'Preternatural senses', 'Substance mimicking'],
  },
  the_legacy: {
    source: 'Core Rules',
    signature: 'Legacy Family Mantle',
    tagline: 'The newest heir to a famous heroic dynasty, balancing pride in the name against finding their own voice.',
    abilities: ['Super strength', 'Flying', 'Laser beams', 'Golden lasso', 'Sonic blasts', 'Martial arts'],
  },
  the_nova: {
    source: 'Core Rules',
    signature: 'Burn & Reality-Warping Flares',
    tagline: 'A walking powerhouse with awe-inspiring abilities who struggles not to lose control and hurt people.',
    abilities: ['Telekinesis & telepathy', 'Sorcery', 'Biokinesis', 'Elemental control', 'Gravity manipulation', 'Cosmic energies'],
  },
  the_outsider: {
    source: 'Core Rules',
    signature: 'Alien Origin & Belonging',
    tagline: 'A visitor from another world or dimension trying to understand Earth while missing—or escaping—home.',
    abilities: ['Flight', 'Telepathy', 'Shapeshifting', 'Super-intellect', 'Alien weaponry', 'Alien physiology'],
  },
  the_protege: {
    source: 'Core Rules',
    signature: 'Mentor & Shared Resources',
    tagline: 'Trained by an iconic adult hero, torn between honoring their mentor’s lessons and stepping out of their shadow.',
    abilities: ['Hacker', 'Martial arts', 'Body reading', 'Gadgets', 'Stealth', 'Intimidation'],
  },
  the_transformed: {
    source: 'Core Rules',
    signature: 'Monstrous Form & Identity',
    tagline: 'Changed permanently into something visibly inhuman, wrestling with fear, isolation, and acceptance.',
    abilities: ['Impenetrable armor', 'Superhuman senses', 'Monstrous strength', 'Plant / animal control', 'Toxic biology'],
  },
  the_innocent: {
    source: 'Halcyon City Herald',
    signature: 'Future Self & Dark Path',
    tagline: 'A bright-eyed young hero pulled forward in time, confronting the jaded person they might become.',
    abilities: ['Super strength', 'Force fields', 'Energy projection', 'Teleportation', 'Emotion control'],
  },
  the_joined: {
    source: 'Halcyon City Herald',
    signature: 'Shared Partner & Bonds',
    tagline: 'One half of an inseparable heroic duo, mirroring a teammate while discovering where one ends and the other begins.',
    abilities: ['Shared signature power', 'Shapeshifting', 'Teleportation', 'Illusions', 'Synchronized combat'],
  },
  the_newborn: {
    source: 'Halcyon City Herald',
    signature: 'Blank Slate & Lessons',
    tagline: 'Newly created and still piecing together what humanity, morality, and friendship even mean.',
    abilities: ['Super strength', 'Energy blasts', 'Elemental control', 'Perfect mimicry', 'Indestructible armor'],
  },
  the_reformed: {
    source: 'Halcyon City Herald',
    signature: 'Criminal Past & Obligations',
    tagline: 'A former young villain trying to turn over a new leaf while old associates keep calling in favors.',
    abilities: ['Ferromagnetic control', 'Telepathy / mind control', 'Plant control', 'Darkness / shadow control', 'Weapons mastery', 'Venom / acid secretion'],
  },
  the_star: {
    source: 'Halcyon City Herald',
    signature: 'Celebrity Audience & Demands',
    tagline: 'A charismatic spotlight hero adored by fans, balancing authentic heroics with public image and pressure.',
    abilities: ['Sonic control', 'Light control', 'Body plasticity & stretching', 'Electrodynamic control', 'Strange wings', 'Flame control'],
  },
  the_harbinger: {
    source: 'Unbound',
    signature: 'Connecting the Dots (Future Roles)',
    tagline: 'A time-displaced veteran from a ruined tomorrow, trying to steer present-day allies away from catastrophe.',
    abilities: ['Super speed', 'Telepathy & telekinesis', 'Futuristic gadgets & implants', 'Optimized biology', 'Teleportation & portals', 'Energy absorption / redirection'],
  },
  the_nomad: {
    source: 'Unbound',
    signature: 'Putting Down Roots & Past Factions',
    tagline: 'A hardened interdimensional wanderer used to traveling alone, cautiously learning whether to let anyone close.',
    abilities: ['Forcefield projectors', 'Modular blaster', 'Anti-grav pack', 'Cloaking rig', 'Wearable ultraprocessor', 'Rift generator'],
  },
  the_scion: {
    source: 'Unbound',
    signature: 'Respect Tracks & Villainous Lineage',
    tagline: 'The child of an infamous supervillain, fighting twice as hard to earn respect and escape their parent’s shadow.',
    abilities: ['Martial prowess', 'Magical aptitude', 'Cosmic energies', 'Machine control', 'Regeneration', 'Electrokinesis', 'Seismic waves', 'Signature weapon / gadget'],
  },
  the_brain: {
    source: 'A.E.G.I.S.',
    signature: 'Your Shame & Amends',
    tagline: 'A teen genius haunted by a catastrophic invention or mistake they created and must now make right.',
    abilities: ['Prosthetic limbs', 'Advanced robotics', 'Cloaking devices', 'Hyper-hacked gear', 'Flying vehicle', 'Specialized weapon'],
  },
  the_soldier: {
    source: 'A.E.G.I.S.',
    signature: '6th Label (Soldier) & Agency Orders',
    tagline: 'An A.E.G.I.S.-backed operative caught between chain-of-command loyalty and their teenage teammates.',
    abilities: ['Energy blasts', 'Super speed', 'Enhanced strength', 'Advanced A.E.G.I.S. weaponry', 'Tactical shielding', 'Infiltration tech'],
  },
};

export const PLAYBOOK_PDF_BY_ID = {
  the_beacon: 'THEBEACON.pdf',
  the_brain: 'THEBRAIN.pdf',
  the_bull: 'THEBULL.pdf',
  the_delinquent: 'THEDELINQUENT.pdf',
  the_doomed: 'THEDOOMED.pdf',
  the_harbinger: 'THEHARBINGER.pdf',
  the_innocent: 'THEINNOCENT.pdf',
  the_janus: 'THEJANUS.pdf',
  the_joined: 'THEJOINED.pdf',
  the_legacy: 'THELEGACY.pdf',
  the_newborn: 'THENEWBORN.pdf',
  the_nomad: 'THENOMAD.pdf',
  the_nova: 'THENOVA.pdf',
  the_outsider: 'THEOUTSIDER.pdf',
  the_protege: 'THEPROTEGE.pdf',
  the_reformed: 'THEREFORMED.pdf',
  the_scion: 'THESCION.pdf',
  the_soldier: 'THESOLDIER.pdf',
  the_star: 'THESTAR.pdf',
  the_transformed: 'THETRANSFORMED.pdf',
};

export const SPECIAL_MOVES = {
  take_a_powerful_blow: {
    id: 'take_a_powerful_blow',
    name: 'Take a Powerful Blow',
    type: 'special',
    label: 'none',
    invertedTiers: true,
    description: 'Roll 2d6 plus the number of marked Conditions (higher is worse). This move does not use a Label.',
    results: {
      '10+': 'Severe blow — choose one:\n• Remove yourself from the situation (flee, pass out, etc.)\n• Lose control of yourself or your powers in a terrible way\n• Choose two options from the 7–9 list',
      '7-9': 'Glancing blow — choose one:\n• Lash out verbally (provoke a teammate to foolhardy action or take advantage of your Influence to inflict a Condition)\n• Give ground; your opposition gets an opportunity\n• Struggle past the pain; mark two Conditions',
      '6-': 'You stand strong! Mark Potential as normal, and say how you weather the blow.',
    },
  },
  reject_influence: {
    id: 'reject_influence',
    name: "Reject Someone's Influence",
    type: 'special',
    label: 'none',
    description: 'Roll 2d6 with no Label modifier. Take +1 if you have Influence over them; take -2 if Insecure is marked.',
    results: {
      '10+': 'You hold to yourself and tune them out. Choose two:\n• Clear a Condition or mark Potential by immediately acting to prove them wrong\n• Shift one Label up and one Label down, your choice\n• Cancel their Influence over you and take +1 forward against them',
      '7-9': 'You hold to yourself and tune them out. Choose one:\n• Clear a Condition or mark Potential by immediately acting to prove them wrong\n• Shift one Label up and one Label down, your choice\n• Cancel their Influence over you and take +1 forward against them',
      '6-': 'Their words hit hard. Mark a Condition, and the GM shifts your Labels.',
    },
  },
};

export const NOVA_BURN_MOVE = {
  id: 'nova_charge_burn',
  name: 'Charge Up Powers (Burn)',
  type: 'roll',
  category: 'playbook',
  playbookId: 'the_nova',
  label: 'conditions_count',
  description: 'Roll 2d6 plus your currently marked Conditions to generate Burn for your Flares. Unspent Burn clears at the end of the scene.',
  results: {
    '10+': 'Hold 3 Burn.',
    '7-9': 'Hold 3 Burn, and mark a Condition.',
    '6-': 'Hold 2 Burn, and mark three Conditions.',
  },
};

export const INNOCENT_PATH_MOVES = {
  replace_comfort_or_support: {
    id: 'innocent::cold_dismiss',
    replaces: 'comfort_or_support',
    name: 'Cold Dismiss (Replaces Comfort or Support)',
    type: 'roll',
    category: 'playbook',
    label: 'mundane',
    description: 'Coldly dismiss someone; roll + Mundane.',
    results: {
      '10+': 'They mark a Condition or leave you alone, their choice.',
      '7-9': 'They mark a Condition or leave you alone, and they may also inflict a Condition on you.',
      '6-': 'GM makes a hard move.',
    },
  },
  replace_defend_someone: {
    id: 'innocent::aggressive_defense',
    replaces: 'defend_someone',
    name: 'Aggressive Defense (Replaces Defend Someone)',
    type: 'roll',
    category: 'playbook',
    label: 'savior',
    description: 'Aggressively defend a large group or area; roll + Savior.',
    results: {
      '10+': 'Create an opportunity to press the attack, take +1 forward to pursue it, and keep collateral damage minimal.',
      '7-9': 'Create an opportunity to press the attack and take +1 forward to pursue it, with significant collateral damage.',
      '6-': 'GM makes a hard move.',
    },
  },
  replace_provoke_someone: {
    id: 'innocent::threaten',
    replaces: 'provoke_someone',
    name: 'Threaten (Replaces Provoke Someone)',
    type: 'roll',
    category: 'playbook',
    label: 'superior',
    description: 'Threaten someone to do what you want; roll + Superior.',
    results: {
      '10+': 'They either do it or are put at a significant disadvantage against you, and either way they mark a Condition of your choice.',
      '7-9': 'They either do it or are put at a significant disadvantage against you, their choice.',
      '6-': 'GM makes a hard move.',
    },
  },
  replace_reject_influence: {
    id: 'innocent::spit_in_the_face',
    replaces: 'reject_influence',
    name: "Spit in the Face (Replaces Reject Influence)",
    type: 'roll',
    category: 'playbook',
    label: 'none',
    flatBonus: 2,
    description: 'Spit in the face of guidance or Influence; roll + 2.',
    results: {
      '10+': 'Take away their Influence over you or clear a Condition, your choice.',
      '7-9': 'Take away their Influence over you or clear a Condition, and you both take a powerful blow from the intensity of your words.',
      '6-': 'GM makes a hard move.',
    },
  },
};

// Explicit map for playbook moves that allow replacing the Label on a Basic or Special move.
// Optional playbookId scopes overrides when two playbooks share a move id (e.g. not_so_different).
export const BASIC_MOVE_LABEL_OVERRIDES = [
  // Beacon
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'suck_it_up', choices: ['danger', 'savior'] },
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'no_filter', choices: ['danger', 'mundane'] },
  { basicMoveId: 'unleash_your_powers', modifierMoveId: 'no_filter', choices: ['freak', 'mundane'] },
  { basicMoveId: 'defend_someone', modifierMoveId: 'no_filter', choices: ['savior', 'mundane'] },
  // Bull
  { basicMoveId: 'defend_someone', modifierMoveId: 'defender', choices: ['savior', 'danger'] },
  // Delinquent
  { basicMoveId: 'provoke_someone', modifierMoveId: 'trash_talk', choices: ['superior', 'danger'] },
  // Janus
  { basicMoveId: 'defend_someone', modifierMoveId: 'ill_save_you', choices: ['savior', 'mundane'] },
  // Legacy
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'fight_the_good_fight', choices: ['danger', 'savior'] },
  // Outsider
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'the_best_of_them', choices: ['mundane', 'freak'] },
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'kirby_craft', choices: ['danger', 'superior'] },
  { basicMoveId: 'defend_someone', modifierMoveId: 'kirby_craft', choices: ['savior', 'superior'] },
  { basicMoveId: 'unleash_your_powers', modifierMoveId: 'kirby_craft', choices: ['freak', 'superior'] },
  // Transformed
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'wish_i_could_be', choices: ['mundane', 'freak'] },
  // Innocent
  { basicMoveId: 'unleash_your_powers', modifierMoveId: 'growing_into_power', choices: ['freak', 'savior'] },
  { basicMoveId: 'provoke_someone', modifierMoveId: 'white_knight', choices: ['superior', 'savior'] },
  { basicMoveId: 'reject_influence', modifierMoveId: 'see_it_their_way', choices: ['none', 'savior'] },
  // Newborn
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'thermodynamic_miracle', choices: ['mundane', 'freak'] },
  // Star
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'take_it_from_me', choices: ['mundane', 'superior'] },
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'stage_fighting', choices: ['danger', 'superior'] },
  // Harbinger
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'tomorrows_golden_promise', choices: ['mundane', 'savior'] },
  { basicMoveId: 'unleash_your_powers', modifierMoveId: 'i_learned_the_solution_in_grade_school', choices: ['freak', 'superior'] },
  { basicMoveId: 'pierce_the_mask', modifierMoveId: 'applied_history', choices: ['mundane', 'savior'] },
  // Nomad
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'the_littlest_space_bandit', choices: ['danger', 'superior'] },
  // Scion
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'white_lies_scion', choices: ['mundane', 'savior'] },
  // Reformed (scoped so Outsider's not_so_different does not collide)
  { basicMoveId: 'provoke_someone', modifierMoveId: 'not_so_different', playbookId: 'the_reformed', choices: ['superior', 'danger'] },
  // Brain
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'logical_angle', choices: ['mundane', 'superior'] },
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'above_the_fray', choices: ['danger', 'superior'] },
];

export const BEACON_DRIVES = [
  { id: 'lead_team_successfully_in_battle', text: "Lead the team to victory" },
  { id: 'kiss_someone_dangerous', text: "Kiss a dangerous person" },
  { id: 'punch_someone_you_probably_shouldnt', text: "Hit someone you ought not to" },
  { id: 'help_teammate_when_most_need_you', text: "Help a teammate at a critical moment" },
  { id: 'take_down_threat_all_on_your_own', text: "Defeat a threat alone" },
  { id: 'outperform_an_adult_hero', text: "Surpass an adult hero" },
  { id: 'pull_off_a_ridiculous_stunt', text: "Complete an outrageous stunt" },
  { id: 'save_a_teammates_life', text: "Save a teammate’s life" },
  { id: 'get_drunk_or_high_with_a_teammate', text: "Party with a teammate" },
  { id: 'drive_a_fantastical_vehicle', text: "Pilot an unusual vehicle" },
  { id: 'get_a_new_costume', text: "Obtain a new costume" },
  { id: 'get_a_new_hero_name', text: "Choose a new hero name" },
  { id: 'earn_the_respect_of_a_hero_you_admire', text: "Earn an admired hero’s respect" },
  { id: 'make_out_with_a_teammate', text: "Kiss a teammate" },
  { id: 'punch_out_a_teammate', text: "Knock out a teammate" },
  { id: 'break_up_with_someone', text: "End a relationship" },
  { id: 'stop_a_fight_with_calm_words', text: "Stop a fight peacefully" },
  { id: 'tell_someone_your_true_feelings', text: "Confess your feelings" },
  { id: 'travel_to_an_incredible_place_or_time', text: "Visit an extraordinary place or time" },
  { id: 'reject_someone_who_says_you_shouldnt_be_here', text: "Reject someone who says you do not belong" },
];

export const BEACON_DRIVE_IDS = new Set(BEACON_DRIVES.map((d) => d.id));

export const BRAIN_SHAME_OPTIONS = [
  'A prototype AI',
  'A cosmic phenomenon',
  'A catastrophic weapon',
  'A dangerous chemical',
  'A living monstrosity',
  'An altered former ally',
];

export const DOOMED_DOOMSIGNS = [
  { key: 'darkVisions', label: 'Dark Visions', rulesText: 'Mark Doom for a vision, then ask the GM a question answered honestly.' },
  { key: 'infinitePowers', label: 'Infinite Powers', rulesText: 'Mark Doom to use any playbook ability once.' },
  { key: 'portal', label: 'Portal', rulesText: 'Mark Doom to enter a scene with a chosen person.' },
  { key: 'burningBright', label: 'Burning Bright', rulesText: 'Mark Doom to bypass one sanctuary resource requirement.' },
  { key: 'bolstered', label: 'Bolstered', rulesText: 'Mark Doom to use an Adult Move once.' },
];

export const NOVA_FLARES = [
  { id: 'reality_storm', text: 'Reality storm: 1 Burn; Directly Engage with Freak instead of Danger; spend another to avoid collateral damage.' },
  { id: 'shielding', text: 'Shielding: 1 Burn; Defend using Freak instead of Savior.' },
  { id: 'constructs', text: 'Constructs: 1 Burn for an object up to person size; another to animate it; dissolves after the scene.' },
  { id: 'moat', text: 'Moat: 1 Burn for a barrier while concentrating; GM may require another against powerful threats.' },
  { id: 'worship', text: 'Worship: 1 Burn when unleashing powers to command audience attention and respect.' },
  { id: 'move', text: 'Move: 1 Burn to reach anywhere in the scene past barriers; a second to reach a previously visited location.' },
  { id: 'boost', text: 'Boost: 1 Burn to give a teammate +1 to a roll.' },
  { id: 'overcharge', text: 'Overcharge: 2 Burn to take a 10+ when unleashing powers.' },
  { id: 'elemental_awareness', text: 'Elemental awareness: 1 Burn and mark a Condition to ask one question about surroundings; GM answers honestly.' },
  { id: 'snatch', text: 'Snatch: 1 Burn to take an object up to person size from someone in view.' },
];

export const PROTEGE_RESOURCES = [
  { id: 'hidden_base', text: 'A hidden base' },
  { id: 'advanced_tech', text: 'Advanced tech' },
  { id: 'powerful_vehicle', text: 'A powerful vehicle' },
  { id: 'files_intel', text: 'Extensive files/intel' },
  { id: 'teleporters_transportation', text: 'Teleporters/Transportation' },
];

export const SCION_RESPECT_ROLES = [
  "Your parent's greatest enemy",
  "Your parent's greatest victim",
  'Your personal idol',
  "The city's greatest leader",
  "The city's greatest hero",
  "The city's biggest celebrity",
];

export const PLAYBOOK_ABILITY_SUGGESTIONS = {
  the_beacon: 'Choose 2: Bow and trick arrows; swords; camouflage and stealth; martial arts; phasing; acrobatics.',
  the_bull: 'Choose 2: Superhuman physique; flaming weaponry; impossibly sharp weapons; tactile telekinesis; leaping; enhanced senses.',
  the_delinquent: 'Choose 2: Teleportation; illusions; gadgetry and hacking; psychic weapons; power negation.',
  the_doomed: 'Choose 1: Telekinesis and telepathy; hexes and curses; memory manipulation; vitality absorption.',
  the_janus: 'Choose 3: Acrobatics/parkour; bone-crushing strength; impossible mobility; signature weapon; preternatural senses; substance mimicking.',
  the_legacy: 'Choose 2: Super strength; flying; laser beams; golden lasso; sonic blasts; martial arts.',
  the_nova: 'Choose 1: Telekinesis and telepathy; sorcery; biokinesis; elemental control; gravity manipulation; cosmic energies.',
  the_outsider: 'Choose 2: Flight; telepathy; shapeshifting; super-intellect; alien weaponry; alien physiology.',
  the_protege: 'Choose 3: Hacker; martial arts; body reading; gadgets; stealth; intimidation.',
  the_transformed: 'Choose 1: Impenetrable armor; superhuman senses; monstrous strength; plant/animal control; toxic biology.',
  the_innocent: 'Choose 2: Super strength; force fields; energy projection; teleportation; emotion control.',
  the_joined: 'Share one signature ability with your other half (for example: shapeshifting, teleportation, or illusions).',
  the_newborn: 'Choose 2: Super strength; energy blasts; elemental control; perfect mimicry; indestructible armor.',
  the_star: 'Choose 1: Sonic control; light control; body plasticity and stretching; electrodynamic control; strange wings; flame control.',
  the_harbinger: 'Choose 1: Super speed; telepathy and telekinesis; futuristic gadgets and implants; optimized biology; teleportation and portals; energy absorption/redirection.',
  the_nomad: 'Choose 2 key travel-tech abilities: forcefield projectors; modular blaster; anti-grav pack; cloaking rig; wearable ultraprocessor; rift generator.',
  the_scion: 'Choose up to 2 abilities used to oppose your lineage: impressive martial prowess; magical aptitude; cosmic energies; machine control; regeneration; electrokinesis; seismic waves; a powerful weapon or gadget; mastery of a single skillset.',
  the_reformed: 'Choose 1: Ferromagnetic control; telepathy/mind control; plant control; darkness/shadow control; weapons mastery; venom/acid secretion.',
  the_brain: 'Choose 2: Prosthetic limbs; advanced robotics; cloaking devices; hyper-hacked gear; a flying vehicle; a specialized weapon.',
  the_soldier: 'Choose 2: Energy blasts; super speed; enhanced strength; advanced A.E.G.I.S. weaponry; tactical shielding; infiltration tech.',
};

export const PLAYBOOK_BACKSTORY_QUESTIONS = {
  the_beacon: ['How did you get your skills or gear?', 'Why did you decide to join real superheroes?', 'Who outside the team worries you are in over your head?', 'What first heroic moment made you feel unstoppable?', 'Why do you care about this team?'],
  the_bull: ['Who made you into a weapon, and how did you escape?', 'What was the first thing you broke out of anger?', 'Who outside the team treats you like a person instead of a hammer?', 'What still reminds you of what you survived?', 'Why do you stick with the team?'],
  the_delinquent: ['How did you discover your powers and start causing trouble?', 'What authority figure still has it out for you?', 'Who outside the team sees past your snark?', 'What line do you secretly refuse to cross?', 'Why do you hang around these do-gooders?'],
  the_doomed: ['When did you first realize your powers were tied to a looming doom?', 'Who is your nemesis and why are you bound together?', 'Where did you find or build your Sanctuary?', 'Who outside the team tries to keep you hopeful?', 'Why do you fight alongside the team while you still have time?'],
  the_janus: ['When did you first put on the mask?', 'Why must your superhero identity stay secret?', 'What everyday obligation threatens to blow your cover?', 'Who in your civilian life relies on you most?', 'Why do you make time for the team?'],
  the_legacy: ['What makes your heroic family famous in Halcyon City?', 'Which Legacy elder expects the most from you?', 'What mistake made you doubt you can live up to the mantle?', 'Who outside the family lets you just be yourself?', 'Why do you want to carve your own path with this team?'],
  the_nova: ['When did your powers first erupt out of control?', 'Who did you accidentally endanger or hurt with your power?', 'Who outside the team helps you stay grounded?', 'Why do you keep using powers that scare even you?', 'Why do you care about the team?'],
  the_outsider: ['Where are you from, and why did you come to Earth?', 'What human custom still baffles or delights you?', 'What do you miss most—or fear most—about home?', 'Who on Earth first made you feel welcome?', 'Why do you stay with this team?'],
  the_protege: ['How did your Mentor recruit and train you?', 'What heroic rule did your Mentor drill into you?', 'Where do you and your Mentor clash most sharply?', 'Who outside hero work knows the real you?', 'Why do you fight with teens instead of only your Mentor?'],
  the_transformed: ['What transformed you, and who was responsible?', 'What do you miss most about your former self?', 'How do strangers react when they see you in public?', 'Who still looks at you without flinching?', 'Why do you trust this team?'],
  the_innocent: ['What era did you come from, and how did you arrive in the present?', 'What shook you most when you met or learned about your Future Self?', 'What idealistic belief do you refuse to give up?', 'Who in the present helps you navigate modern life?', 'Why do you believe this team can change your future?'],
  the_joined: ['How did you and your other half become linked?', 'In what way are you and your other half unmistakably alike?', 'Where are you starting to feel different from them?', 'Who outside the team can always tell you two apart?', 'Why do you both belong on this team?'],
  the_newborn: ['Who created you, and what were you built to do?', 'What was your very first surprising human experience?', 'What simple everyday thing still confuses you?', 'Who treats you as a person rather than a project?', 'Why do you want to learn alongside this team?'],
  the_reformed: ['What crimes did you commit in your former life?', 'What made you walk away from villainy?', 'Which former villain still holds leverage over you?', 'Who gave you a real second chance?', 'Why do you fight to prove yourself to the team?'],
  the_star: ['What heroic moment launched you into the spotlight?', 'Who manages or amplifies your public image?', 'What part of fame secretly exhausts you?', 'Who knows the person behind the celebrity persona?', 'Why do you share the spotlight with this team?'],
  the_harbinger: ['What catastrophe ruined the future you came from?', 'How did you travel back to Halcyon City’s present?', 'Which present-day ally or figure turns dark in your timeline?', 'What small piece of the present makes you hope it can be saved?', 'Why do you rely on this team to change history?'],
  the_nomad: ['How did you first leave Earth behind?', 'What interdimensional or galactic faction is still hunting you?', 'Why did you finally return to Halcyon City?', 'What makes it hard for you to trust people here?', 'Why are you sticking around this team—for now?'],
  the_scion: ['Who is your infamous villain parent, and what is their legacy?', 'When did you decide to stand against your lineage?', 'Whose respect in Halcyon City do you crave most?', 'What trait of your parent’s scares you when you see it in yourself?', 'Why do you care about this team?'],
  the_brain: ['What brilliant breakthrough went terribly wrong and became your Shame?', 'Who suffered because of your creation?', 'Who in A.E.G.I.S. or the city knows what you did?', 'What keeps you building instead of shutting it all down?', 'Why do you work with this team to make amends?'],
  the_soldier: ['How did A.E.G.I.S. recruit and train you?', 'Who is your commanding officer, and what do they expect of you?', 'What mission taught you that orders and heroics can collide?', 'Who outside the agency reminds you that you are still a teenager?', 'Why do you stay loyal to this team?'],
};

export const PLAYBOOK_NARRATIVE_PROMPTS = {
  the_beacon: {
    teamHistoryPrompt: 'We found signs of a much bigger threat — what clue did you spot that everyone else missed?',
    relationshipsPrompt: ['A teammate who is super cool and who you look up to', 'A teammate who sometimes treats you like a tagalong'],
    influencePrompt: 'Choose your demeanor (confident or eager) and assign starting Influence accordingly.',
  },
  the_bull: {
    teamHistoryPrompt: 'We defeated a dangerous foe together — who did you smash through to protect a teammate?',
    relationshipsPrompt: ['Your Love on the team (or someone close to them)', 'Your Rival on the team who pushes your buttons'],
    influencePrompt: 'Give Influence to your Love and Rival (and decide how guarded you are with everyone else).',
  },
  the_delinquent: {
    teamHistoryPrompt: 'We caused a huge mess while saving the day — what rule did you break to pull it off?',
    relationshipsPrompt: ['A teammate you love teasing to get a reaction', 'A teammate you secretly think is cooler than they admit'],
    influencePrompt: 'Decide who actually gets under your skin enough to hold Influence over you.',
  },
  the_doomed: {
    teamHistoryPrompt: 'We paid a steep price for our first victory — what sign of your doom appeared?',
    relationshipsPrompt: ['A teammate you worry will get caught in your doom', 'A teammate who refuses to give up on you'],
    influencePrompt: 'Record who you let close despite your looming fate.',
  },
  the_janus: {
    teamHistoryPrompt: 'We saved someone important — how did the fight almost expose your secret identity?',
    relationshipsPrompt: ['A teammate who knows your real identity', 'A teammate who challenges you to be bolder in costume'],
    influencePrompt: 'Give Influence to the teammates who know your mask—or your real life.',
  },
  the_legacy: {
    teamHistoryPrompt: 'All eyes were on us — how did your family’s reputation complicate the fight?',
    relationshipsPrompt: ['A teammate you tried to mentor or impress', 'A teammate who makes you question your family’s old rules'],
    influencePrompt: 'Record which teammates and Legacy elders hold Influence over you.',
  },
  the_nova: {
    teamHistoryPrompt: 'We wrecked our surroundings in the fight — where was it, and what got destroyed?',
    relationshipsPrompt: ['A teammate you hang out with to blow off steam', 'A teammate you once endangered when your powers flared'],
    influencePrompt: 'Decide if you keep a happy facade (more Influence) or stay locked down (less Influence).',
  },
  the_outsider: {
    teamHistoryPrompt: 'We stopped an unusual threat — how did your alien perspective solve part of the puzzle?',
    relationshipsPrompt: ['A teammate who helps you understand Earth', 'A teammate who fascinates or puzzles you'],
    influencePrompt: 'Record which Earthlings you care enough about to give Influence.',
  },
  the_protege: {
    teamHistoryPrompt: 'We stepped up when adult heroes weren’t there — what did your Mentor think afterward?',
    relationshipsPrompt: ['A teammate who reminds you of your Mentor', 'A teammate who pushes you to break from your training'],
    influencePrompt: 'Remember your Mentor starts with Influence over you; record teammate Influence too.',
  },
  the_transformed: {
    teamHistoryPrompt: 'We drew unwanted public attention — why did bystanders blame or fear you?',
    relationshipsPrompt: ['A teammate who makes you feel completely normal', 'A teammate whose humanity you quietly envy'],
    influencePrompt: 'Record who you trust enough to hold Influence over you.',
  },
  the_innocent: {
    teamHistoryPrompt: 'We fought a classic supervillain clash — what felt unexpectedly darker than in your own time?',
    relationshipsPrompt: ['A teammate who embodies what a hero should be', 'A teammate who worries you might become your Future Self'],
    influencePrompt: 'Record who shapes your view of this strange modern world.',
  },
  the_joined: {
    teamHistoryPrompt: 'We worked in sync to turn the tide — what combo move did you and your other half pull off?',
    relationshipsPrompt: ['Your Other Half on the team', 'A teammate who treats you as your own individual'],
    influencePrompt: 'Your Other Half and you share deep Influence; record your trust stance and other teammates.',
  },
  the_newborn: {
    teamHistoryPrompt: 'We overcame our first crisis — what surprising lesson about people did you learn from it?',
    relationshipsPrompt: ['A teammate you copy to learn how to act human', 'A teammate who challenges one of your Lessons'],
    influencePrompt: 'Record whose examples and words carry weight with you.',
  },
  the_reformed: {
    teamHistoryPrompt: 'We crossed paths with someone from your old life — how did you prove whose side you’re on?',
    relationshipsPrompt: ['A teammate who vouched for you when others doubted', 'A teammate who still watches you closely'],
    influencePrompt: 'Record which heroes and old contacts hold Influence over you.',
  },
  the_star: {
    teamHistoryPrompt: 'Cameras caught our big debut — what viral moment made your Audience fall in love with you?',
    relationshipsPrompt: ['A teammate who plays great chemistry with you on camera', 'A teammate who keeps you humble off camera'],
    influencePrompt: 'Record who matters to you behind the headlines.',
  },
  the_harbinger: {
    teamHistoryPrompt: 'We averted a small disaster — what bigger timeline domino did you realize just shifted?',
    relationshipsPrompt: ['A teammate who becomes legendary—or tragic—in your future', 'A teammate whose unpredictable choices give you hope'],
    influencePrompt: 'Record who in the present manages to break through your guardedness.',
  },
  the_nomad: {
    teamHistoryPrompt: 'We survived an off-world or dimensional clash — why didn’t you just bail afterward?',
    relationshipsPrompt: ['A teammate who earned your grudging respect', 'A teammate who keeps trying to get you to open up'],
    influencePrompt: 'Remember Putting Down Roots limits how much Influence you give out at start.',
  },
  the_scion: {
    teamHistoryPrompt: 'Everyone noticed the resemblance to your parent — how did you prove you are not like them?',
    relationshipsPrompt: ['A teammate who sees you for yourself, not your bloodline', 'A teammate whose approval you desperately want'],
    influencePrompt: 'Record who holds Influence over you (including your Respect targets).',
  },
  the_brain: {
    teamHistoryPrompt: 'My tech helped save the day — what glimpse of my Shame nearly surfaced?',
    relationshipsPrompt: ['A teammate who actually understands my inventions', 'A teammate I am terrified will learn the truth about my Shame'],
    influencePrompt: 'Record who holds Influence over you inside and outside the team.',
  },
  the_soldier: {
    teamHistoryPrompt: 'A.E.G.I.S. deployed me alongside the team — when did I choose the team over protocol?',
    relationshipsPrompt: ['A teammate who challenges my rigid discipline', 'A teammate I instinctively fall into formation with'],
    influencePrompt: 'Record your A.E.G.I.S. superior and which teammates hold Influence over you.',
  },
};

export const PLAYBOOK_TEAM_MOVES = {
  the_beacon: {
    celebration: 'Tell a teammate how awesome they are and add 1 Team to the pool; if they tell you how awesome you are in return, add another Team.',
    vulnerability: 'Ask a teammate to confirm or deny that you belong here. Confirm: mark Potential and give them Influence. Deny: mark Angry and shift one Label up and one down.',
  },
  the_bull: {
    celebration: 'Make them feel respected and valued, and add 1 Team to the pool; if they are your Love or Rival, clear a Condition too.',
    vulnerability: 'Tell them a secret fear or weakness; take Influence over them and clear a Condition, or shift one Label up and one down.',
  },
  the_delinquent: {
    celebration: 'Tease or hype them up and ask if they think you helped; if yes, add 1 Team and give them Influence; if no, mark a Condition.',
    vulnerability: 'Drop the mask and admit what really hurts; if they comfort or accept you, give them Influence and clear a Condition.',
  },
  the_doomed: {
    celebration: 'Ask them if there is hope for you yet; if yes, add 1 Team to the pool; if they hesitate or say no, mark a Condition and mark your Doom track.',
    vulnerability: 'Confide in them about your looming doom; give them Influence over you and clear a Condition (or shift one Label up and one down).',
  },
  the_janus: {
    celebration: 'Ask them if you did well as a hero; if yes, add 1 Team and shift Savior up / Mundane down; if no, shift Mundane up / Savior down.',
    vulnerability: 'Let them glimpse the stress of your double life; give them Influence over you and clear a Condition.',
  },
  the_legacy: {
    celebration: 'Tell them how they lived up to heroic ideals and add 1 Team; if they praise your own style instead of your Legacy, mark Potential.',
    vulnerability: 'Admit where you feel crushed by expectations; give them Influence over you and shift one Label up and one down.',
  },
  the_nova: {
    celebration: 'Share the thrill of your powers and add 1 Team; if you reassure them you are in control, clear a Condition.',
    vulnerability: 'Admit how scary your powers feel; ask if they still trust you—if yes, give them Influence and clear a Condition; if no, mark Hopeless.',
  },
  the_outsider: {
    celebration: 'Compare this victory to your homeworld and add 1 Team; if they teach you something about Earth, mark Potential.',
    vulnerability: 'Admit what you miss or find alienating here; give them Influence over you and clear a Condition (or shift Mundane up).',
  },
  the_protege: {
    celebration: 'Praise their teamwork and add 1 Team; tell them how your Mentor would view it, and shift a Label accordingly.',
    vulnerability: 'Confess doubt about your Mentor or your training; give them Influence over you and clear a Condition.',
  },
  the_transformed: {
    celebration: 'Show pride in what you accomplished together and add 1 Team; if they treat you like any other hero, clear a Condition.',
    vulnerability: 'Reveal what hurts most about your form; give them Influence over you and mark Potential (or shift Freak/Mundane).',
  },
  the_innocent: {
    celebration: 'Celebrate like a classic team-up and add 1 Team; if they share your optimism, clear a Condition.',
    vulnerability: 'Confide your fear of becoming your Future Self; give them Influence over you and clear a Condition or mark Potential.',
  },
  the_joined: {
    celebration: 'Hype the combo victory and add 1 Team; if your Other Half joins in, add a second Team or clear a Condition.',
    vulnerability: 'Talk honestly about needing space or fearing separation; give them Influence over you and shift one Label up and one down.',
  },
  the_newborn: {
    celebration: 'Share something new you learned from the win and add 1 Team; if they affirm you as a person, mark Potential.',
    vulnerability: 'Ask them how people cope with failure or pain; give them Influence over you and clear a Condition.',
  },
  the_reformed: {
    celebration: 'Celebrate proving you belong on the side of heroes and add 1 Team; if they vouch for you, clear a Condition.',
    vulnerability: 'Confess guilt over your past crimes; give them Influence over you and clear Guilty (or another Condition).',
  },
  the_star: {
    celebration: 'Share the spotlight with them and add 1 Team; if they hype your partnership, mark Potential.',
    vulnerability: 'Drop the celebrity persona and be real with them; give them Influence over you and clear a Condition.',
  },
  the_harbinger: {
    celebration: 'Tell them how this win brightens the future and add 1 Team; if they ground you in the present, clear a Condition.',
    vulnerability: 'Share a painful memory from your ruined timeline; give them Influence over you and mark Potential.',
  },
  the_nomad: {
    celebration: 'Admit they held their own better than expected and add 1 Team; you may give them Influence to clear a Condition.',
    vulnerability: 'Share why you rarely let anyone close; if you give them Influence over you, mark Potential and clear a Condition.',
  },
  the_scion: {
    celebration: 'Tell them how they helped you stand apart from your parent and add 1 Team; if they affirm your own identity, clear a Condition.',
    vulnerability: 'Admit the trait of your villain parent that scares you most; give them Influence over you and shift one Label up and one down.',
  },
  the_brain: {
    celebration: 'Praise their part in your plan and add 1 Team; if they trust your brilliance, clear a Condition.',
    vulnerability: 'Open up about the weight of your Shame; give them Influence over you and clear a Condition or mark Potential.',
  },
  the_soldier: {
    celebration: 'Debrief what went right and add 1 Team; if they remind you to celebrate like a teen instead of a soldier, clear a Condition.',
    vulnerability: 'Admit where orders and loyalty to the team collide; give them Influence over you and shift one Label up and one down.',
  },
};

export const GM_SESSION1_PLAYBOOK_PROMPTS = Object.entries(PLAYBOOK_NARRATIVE_PROMPTS)
  .map(([playbookId, prompts]) => ({
    playbookId,
    prompt: (prompts?.teamHistoryPrompt ?? '').toString(),
  }))
  .filter((item) => item.prompt.trim().length > 0);

export function formatPlaybookId(playbookId) {
  return (playbookId || '')
    .toString()
    .replace(/^the_/, '')
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export const D6_FACE_WORD = {
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
};
