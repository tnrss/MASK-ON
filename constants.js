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
  the_bull: [
    "Choose another two roles for The Bull's Heart",
    'Add +1 to any two Labels',
  ],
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
    description: 'Roll 2d6 plus the number of marked Conditions. This move does not use a Label.',
    results: {
      '10+': 'On a 10+, choose one consequence: lose control briefly, end up in a terrible position, take a powerful condition, be taken out of the fight, or mark a condition.',
      '7-9': 'On a 7-9, choose two consequences: lose control briefly, end up in a terrible position, take a powerful condition, be taken out of the fight, or mark a condition.',
      '6-': 'On a miss, choose three consequences from the list. The GM also makes a hard move.',
    },
  },
  reject_influence: {
    id: 'reject_influence',
    name: "Reject Someone's Influence",
    type: 'special',
    label: 'none',
    description: 'Roll 2d6 with no Label modifier. If Insecure is marked, take -2.',
    results: {
      '10+': 'On a 10+, choose two: clear a Condition, take +1 forward against them, or cancel their Influence over you.',
      '7-9': 'On a 7-9, choose one: clear a Condition, take +1 forward against them, or cancel their Influence over you.',
      '6-': 'On a miss, their words hit hard. Mark a Condition and shift your Labels as the GM directs.',
    },
  },
};

// A minimal, explicit map for a few common "replacement label" moves.
// Each entry means: for basicMoveId, if selectedMoves includes modifierMoveId, offer a toggle.
export const BASIC_MOVE_LABEL_OVERRIDES = [
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'strike_a_blow', choices: ['danger', 'savior'] },
  { basicMoveId: 'directly_engage_a_threat', modifierMoveId: 'the_littlest_space_bandit', choices: ['danger', 'superior'] },
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'cmon_lucky', choices: ['mundane', 'savior'] },
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'tomorrows_golden_promise', choices: ['mundane', 'savior'] },
  { basicMoveId: 'pierce_the_mask', modifierMoveId: 'straight_up_creepin', choices: ['mundane', 'freak'] },
  { basicMoveId: 'pierce_the_mask', modifierMoveId: 'applied_history', choices: ['mundane', 'savior'] },
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'logical_angle', choices: ['mundane', 'superior'] },
  { basicMoveId: 'defend_someone', modifierMoveId: 'defender', choices: ['savior', 'danger'] },
  { basicMoveId: 'provoke_someone', modifierMoveId: 'trash_talk', choices: ['superior', 'danger'] },
  { basicMoveId: 'provoke_someone', modifierMoveId: 'not_so_different', choices: ['superior', 'mundane'] },
  { basicMoveId: 'pierce_the_mask', modifierMoveId: 'been_reading_the_files', choices: ['mundane', 'superior'] },
  { basicMoveId: 'defend_someone', modifierMoveId: 'ill_save_you', choices: ['savior', 'mundane'] },
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'symbols_and_socks', choices: ['mundane', 'savior'] },
  { basicMoveId: 'comfort_or_support', modifierMoveId: 'wish_i_could_be', choices: ['mundane', 'freak'] },
  { basicMoveId: 'unleash_your_powers', modifierMoveId: 'i_learned_the_solution_in_grade_school', choices: ['freak', 'superior'] },
  { basicMoveId: 'pierce_the_mask', modifierMoveId: 'memory_projection', choices: ['mundane', 'freak'] },
];

export const BEACON_DRIVES = [
  { id: 'lead_team_successfully_in_battle', text: 'lead the team successfully in battle' },
  { id: 'kiss_someone_dangerous', text: 'kiss someone dangerous' },
  { id: 'punch_someone_you_probably_shouldnt', text: "punch someone you probably shouldn't" },
  { id: 'help_teammate_when_most_need_you', text: 'help a teammate when they most need you' },
  { id: 'take_down_threat_all_on_your_own', text: 'take down a threat all on your own' },
  { id: 'outperform_an_adult_hero', text: 'outperform an adult hero' },
  { id: 'pull_off_a_ridiculous_stunt', text: 'pull off a ridiculous stunt' },
  { id: 'save_a_teammates_life', text: "save a teammate's life" },
  { id: 'get_drunk_or_high_with_a_teammate', text: 'get drunk or high with a teammate' },
  { id: 'drive_a_fantastical_vehicle', text: 'drive a fantastical vehicle' },
  { id: 'get_a_new_costume', text: 'get a new costume' },
  { id: 'get_a_new_hero_name', text: 'get a new hero name' },
  { id: 'earn_the_respect_of_a_hero_you_admire', text: 'earn the respect of a hero you admire' },
  { id: 'make_out_with_a_teammate', text: 'make out with a teammate' },
  { id: 'punch_out_a_teammate', text: 'punch out a teammate' },
  { id: 'break_up_with_someone', text: 'break up with someone' },
  { id: 'stop_a_fight_with_calm_words', text: 'stop a fight with calm words' },
  { id: 'tell_someone_your_true_feelings', text: 'tell someone your true feelings for them' },
  { id: 'travel_to_an_incredible_place_or_time', text: 'travel to an incredible place (or time)' },
  { id: 'reject_someone_who_says_you_shouldnt_be_here', text: "reject someone who tells you \"you shouldn't be here\"" },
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
  { key: 'darkVisions', label: 'Dark Visions', rulesText: 'Mark your doom track to have a vision about the situation at hand. After the vision, ask the GM a question; they will answer it honestly.' },
  { key: 'infinitePowers', label: 'Infinite Powers', rulesText: 'Mark your doom track to use an ability from any playbook, one time.' },
  { key: 'portal', label: 'Portal', rulesText: 'Mark your doom track to appear in a scene with anyone you want.' },
  { key: 'burningBright', label: 'Burning Bright', rulesText: 'Mark your doom track to ignore one of the GM\'s stated requirements when you call upon the resources of your sanctuary.' },
  { key: 'bolstered', label: 'Bolstered', rulesText: 'Mark your doom track to use an Adult Move one time.' },
];

export const NOVA_FLARES = [
  { id: 'reality_storm', text: 'Reality storm: Spend 1 burn to directly engage a threat using your powers, rolling + Freak instead of + Danger. If you do, you will cause unwanted collateral damage unless you spend another burn.' },
  { id: 'shielding', text: 'Shielding: Spend 1 burn to defend someone else from an immediate threat, rolling + Freak instead of + Savior.' },
  { id: 'constructs', text: 'Constructs: Spend 1 burn to create any object with your powers, up to the size of a person. Spend an additional burn to animate it independently of yourself. The construct dissolves at the end of the scene.' },
  { id: 'moat', text: 'Moat: Spend 1 burn to create a barrier that will hold back threats as long as you keep your attention on it. The GM may call for you to spend another burn if the barrier is threatened by particularly powerful enemies.' },
  { id: 'worship', text: 'Worship: Spend 1 burn to awe an audience into silence, respect, and attention when you unleash your powers.' },
  { id: 'move', text: 'Move: Spend 1 burn to move to any place you choose within the scene, breaking through or slipping past any barriers or restraints in your way. Spend a second burn to move to any place you\'ve previously been.' },
  { id: 'boost', text: 'Boost: Spend 1 burn to supercharge a teammate\'s efforts with your powers, giving them a +1 bonus to their roll as if you had spent Team from the pool.' },
  { id: 'overcharge', text: 'Overcharge: Spend 2 burn to take a 10+ when you unleash your powers.' },
  { id: 'elemental_awareness', text: 'Elemental awareness: Spend 1 burn and mark a condition to open your mind up to the world around you with your powers. You can ask any one question about the world around you, and the GM will answer honestly.' },
  { id: 'snatch', text: 'Snatch: Spend 1 burn to use your powers to seize any one object up to the size of a person from someone within view.' },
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
  the_beacon: [
    'How did you gain your skills?',
    'When did you first put on your costume?',
    'Who, outside of the team, thinks you shouldn\'t be a superhero?',
    'Why do you try to be a hero?',
    'Why do you care about the team?',
  ],
  the_bull: [
    'Who changed you?',
    'How did you escape from them?',
    'Who, outside the team, tries to take care of you now?',
    'Why do you try to be a hero?',
    'Why do you care about the team?',
  ],
  the_delinquent: [
    'How did you get your powers?',
    'What do you do for fun?',
    'Who, outside the team, thinks better of you than you do?',
    'Why do you try to be a hero?',
    'Why do you care about the team?',
  ],
  the_doomed: [
    'When did you first learn of your doom?',
    'Where did you get your sanctuary?',
    'Why do you oppose your nemesis?',
    'Who, outside of the team, is crucial to defeating your nemesis?',
    'Why does the team matter to you?',
  ],
  the_janus: [
    'When did you first put on the mask? Why?',
    'Why do you keep a secret identity?',
    'Who, outside of the team, knows about your dual identity?',
    'Who thinks the worst of your masked identity?',
    'Why do you care about the team?',
  ],
  the_legacy: [
    'When did you officially become a part of your legacy?',
    "What's the greatest accomplishment of your legacy?",
    'How does the public perceive your legacy?',
    'How does your legacy tie into your reasons for being a hero?',
    'Why do you care about the team?',
  ],
  the_nova: [
    'When did you first use your powers?',
    'Who was the first person you accidentally hurt with your powers?',
    'Who, outside the team, helps you control your powers?',
    'Why do you continue to use your powers?',
    'Why do you care about the team?',
  ],
  the_outsider: [
    'Where do you come from?',
    'Why did you come to Earth?',
    'Why do you want to stay here (for now at least)?',
    'Why do your people want you to come home?',
    'Why do you care about the team?',
  ],
  the_protege: [
    'How did you first meet your mentor?',
    'When and why did you choose to train with them?',
    'Why did they agree to train you?',
    'Who else, outside of the team, knows about your training?',
    'Why do you care about the team?',
  ],
  the_transformed: [
    'Who were you before?',
    'When did you change? What caused it?',
    'Who, outside of the team, is helping you understand your new body?',
    'Why don\'t you just try to hide yourself away?',
    'Why do you care about the team?',
  ],
  the_harbinger: [
    'How did you travel from the future to the present day?',
    'What keeps you from returning to the future?',
    'Why are your memories and knowledge of the future scrambled?',
    'What is the most important part of your future that you want to avert?',
    'Why must you join this team specifically to achieve your mission\'s goals?',
  ],
  the_nomad: [
    'Who took you from the Earth when you were younger?',
    'What farscapes did you explore?',
    'Who was your favorite traveling companion?',
    'What brought you back to stay (for now)?',
    'Why do you care about the team?',
  ],
  the_scion: [
    'Who is your supervillain parent?',
    'Who told you about your parent\'s true nature?',
    'Why did you turn from your lineage to become a hero?',
    'Who, outside of the team, helps you on your chosen path?',
    'Why do you care about the team?',
  ],
  the_reformed: [
    'Who mentored you in supervillainy?',
    'Who first showed you that you could do good?',
    'What was your goal as a villain?',
    'What caused you to switch sides?',
    'Why do you care about the team?',
  ],
  the_newborn: [
    'Who created you, and why?',
    'How are you different from humans?',
    'Who, outside of the team, is your caretaker?',
    'What about humanity fascinates you the most?',
    'Why do you care about the team?',
  ],
  the_innocent: [
    'Who or what brought you to the present?',
    'When did you first meet your future self?',
    'How is your future self the embodiment of a future you never wanted?',
    'What is your favorite part of life in the future? Your least favorite part?',
    'Why are you determined to stay in the present with this team?',
  ],
  the_star: [
    'When did you first appear onscreen?',
    'What do you tell people about how you got your powers?',
    'Who, outside of the team, supports your burgeoning star in every way possible?',
    'Who, outside of the team, loathes what you represent?',
    'Why do you care about the team?',
  ],
  the_joined: [
    'How did you and your other half become connected?',
    'Who or what did you have to give up because of your connection?',
    'Apart from your powers, what keeps you together?',
    'Someone outside the team thinks you\'d be better off on your own. Who are they and why do they think that?',
    'Why do you care about the team?',
  ],
  the_soldier: [
    'What tragedy or disaster led to you gaining your abilities?',
    'What inspired you to officially join A.E.G.I.S.?',
    'What does A.E.G.I.S. do for the world that no one else can?',
    'Who, outside of A.E.G.I.S. and the team, connects you to the civilian world?',
    'Why do you care about the team?',
  ],
  the_brain: [
    'How did you first reveal your genius to your friends or family?',
    'Why did you decide to use your intellect for the benefit of others?',
    'What accident or misfire taught you some sense of humility or responsibility?',
    'Who helped you realize you need other people?',
    'Why do you care about the team?',
  ],
};

export const PLAYBOOK_NARRATIVE_PROMPTS = {
  the_beacon: {
    teamHistoryPrompt: 'We found signs that this incident was just the start of something bigger. What were the signs?',
    relationshipsPrompt: [
      '____________________ is awesome, and you take every chance you get to hang out with them.',
      "You've got to prove yourself to_____________________ before you feel like a real hero.",
    ],
    influencePrompt: 'You are so excited to be here. Give Influence over you to three of your teammates.',
  },
  the_bull: {
    teamHistoryPrompt: 'We defeated a dangerous enemy. Who or what was it?',
    relationshipsPrompt: [
      "_______________ is your love. You've opened up to them about the worst parts of your past.",
      '_______________ is your rival. They tried to control you at a crucial moment.',
    ],
    influencePrompt: "You're selective about who you let in. Give your love and rival Influence over you, but that's it.",
  },
  the_delinquent: {
    teamHistoryPrompt: 'We totally broke some major rules to win the fight. What rules did we break? Whose rules were they?',
    relationshipsPrompt: [
      'You keep trying to impress _________________ with your antics.',
      'You and ________________ pulled an awesome (if illegal) stunt together.',
    ],
    influencePrompt: 'You care way more than you let on. Give three teammates Influence over you.',
  },
  the_doomed: {
    teamHistoryPrompt: 'We paid a high cost for victory. What was it?',
    relationshipsPrompt: [
      "You told _______________ all about your doom and the danger you're in.",
      "You'd love to kiss ________________ before your doom comes.",
    ],
    influencePrompt: 'These people matter for what you need to do. Give Influence to two of your teammates.',
  },
  the_janus: {
    teamHistoryPrompt: 'We saved the life of someone important, either to the city or to us. Who was it? Why are they important?',
    relationshipsPrompt: [
      '_____________________ knew you from your civilian life first.',
      'You refused to tell ___________________ your secret identity when they asked.',
    ],
    influencePrompt: 'You look up to your teammates; they seem to have this superhero thing figured out. Give two of them Influence over you.',
  },
  the_legacy: {
    teamHistoryPrompt: 'All things considered, we did well and impressed an established hero. Who was it?',
    relationshipsPrompt: [
      'You once got caught doing something that shames your legacy with ______________.',
      'You trust ______________ and told them an important secret of your legacy.',
    ],
    influencePrompt: "You're a part of this team, for better or worse, and you care what they think. Give Influence to all of your teammates.",
  },
  the_nova: {
    teamHistoryPrompt: 'We destroyed our surroundings in the fight. Where was it? What did we destroy?',
    relationshipsPrompt: [
      'You hang out all the time with __________________ to blow off steam.',
      'You once hurt ________________ when you lost control of your powers.',
    ],
    influencePrompt: 'Choose your demeanor: happy facade or locked down. If you choose happy facade, give Influence to three teammates. If you choose locked down, give Influence to one teammate.',
  },
  the_outsider: {
    teamHistoryPrompt: "We didn't trust each other at first, but that changed. How? Why?",
    relationshipsPrompt: [
      "You've been learning about Earth by spending time with _____________.",
      'You have a crush on ________________ but you keep it under wraps.',
    ],
    influencePrompt: "Choose your demeanor: haughty or cheerful. If you're haughty, you think you're better than them. Give no one Influence. If you're cheerful, you're thrilled to be here. Give everyone Influence over you.",
  },
  the_protege: {
    teamHistoryPrompt: "We stuck together after all was said and done. Why? How'd we keep in contact?",
    relationshipsPrompt: [
      'You and ____________________ teamed up a few times before the rest of you came together.',
      'Your mentor is cautious; they asked you to keep an eye on __________________.',
    ],
    influencePrompt: 'Choose your demeanor: playful or business. If you choose playful, give Influence to two teammates. If you choose business, give Influence to no teammates.',
  },
  the_transformed: {
    teamHistoryPrompt: 'We drew attention and ire from plenty during the fight. One important person in particular now hates and fears us. Who is it?',
    relationshipsPrompt: [
      '___________________ comforted you when you were at your lowest.',
      '___________________ knew you before you changed.',
    ],
    influencePrompt: "You try not to care what other people think, even if you can't shut everyone out. Give Influence to one teammate.",
  },
  the_harbinger: {
    teamHistoryPrompt: "We averted a disaster from the future's history books. What was the disaster? What effect do we hope it had on the timeline?",
    relationshipsPrompt: [
      "____________________ turns away from the hero's path, according to your history books. You have to prevent that from happening.",
      "You've always idolized ____________________, but it's too awkward to admit it to them now that you've met them in real life. Keep it cool, keep it cool.",
    ],
    influencePrompt: 'Every member of your team has the power to change the future—your future. Give everyone influence over you.',
  },
  the_nomad: {
    teamHistoryPrompt: "We had to deal with a danger I'd met while traveling the farscapes. What was it, and how did we send it away?",
    relationshipsPrompt: [
      "__________________ knows plenty that I don't about this world, its people, and how to deal with them; I should follow their lead while I'm here.",
      "__________________ is...well...boring. But that's okay! I'm going to make them more interesting.",
    ],
    influencePrompt: "You're here, but not, and it's going to take some time before you really commit. Give no one Influence over you.",
  },
  the_scion: {
    teamHistoryPrompt: 'Someone important learned about my lineage and condemned us all. Who? Why?',
    relationshipsPrompt: [
      "____________________ is the only one who understands what I'm going through; I told them which part of me I wished was more like my parent.",
      "My parent once fought and thrashed _____________________; I've got to find a way to make it up to them.",
    ],
    influencePrompt: "This team may be the key to proving you're different from your parent, but you don't want to be defined by your peers, either. Give Influence to 2 teammates.",
  },
  the_reformed: {
    teamHistoryPrompt: 'We fought a terrible enemy from my old life. Who was it and what did they take from me?',
    relationshipsPrompt: [
      "I've earned the trust of _________________, and I follow their example of what a hero should be.",
      'I did something terrible to __________________ once. I hope they can forgive me one day.',
    ],
    influencePrompt: 'Do you talk openly about your days as a villain? If so, give each team member Influence over you. If not, just give Influence to the one teammate whose example you most closely follow.',
  },
  the_newborn: {
    teamHistoryPrompt: 'The team discovered you during the incident; thanks to them, you reached the outside world and helped in the fight. Where and how did they find you? Who gave you your first nickname?',
    relationshipsPrompt: [
      '________________ is an exemplary human; they show you around and tell you how things work.',
      "The behavior of ________________ confuses you again and again; you're determined to understand humanity better by studying them.",
    ],
    influencePrompt: "You're receptive to how people think and behave around you. Give Influence to all of your teammates.",
  },
  the_innocent: {
    teamHistoryPrompt: "My future self was involved, and I tried to stop them. It took the rest of the team to help me succeed. How did we stymie my future self's plans?",
    relationshipsPrompt: [
      '__________________ is helping me understand this weirdo future. I follow their lead.',
      'I saved someone important to __________________; they\'re now my biggest defender.',
    ],
    influencePrompt: 'These people are your guides, your friends, and the ones helping you find a better way. But you are careful about whose guidance you follow. Give Influence over you to two teammates.',
  },
  the_star: {
    teamHistoryPrompt: 'We, as a team, attracted the attention of a major media outlet within the city, thanks to our efforts. Who are they? Why do they support us?',
    relationshipsPrompt: [
      '__________________ might wind up being more of a star than me some day.',
      '__________________ would be a great sidekick; I try to keep them around.',
    ],
    influencePrompt: 'Choose how you see the team: as a means to an end, or as something worthwhile on its own. If you see the team as a means to an end, give no one Influence. If you see the team as something worthwhile, give three teammates Influence.',
  },
  the_joined: {
    teamHistoryPrompt: 'The connection between our two halves was threatened by the crisis. How? By what?',
    relationshipsPrompt: [
      'When you have problems with your other half, you talk to _________________.',
      'You are jealous of the relationship between your other half and _________________, and you keep trying to interject yourself.',
    ],
    influencePrompt: "Are you more or less trusting than your other half? If more trusting, give out one more Influence than they did. If less, then give out one less Influence than they did. If you didn't get Influence over your other half, then take it now. If you didn't give Influence to your other half, then give it now.",
  },
  the_soldier: {
    teamHistoryPrompt: 'Our victory secured an important resource for A.E.G.I.S. What was it?',
    relationshipsPrompt: [
      '____________________ is crucial to the long-term success of A.E.G.I.S. I must protect them.',
      "_____________________ isn't always thrilled with the way A.E.G.I.S. handles things. I've come to value their critiques, even if I don't agree with them.",
    ],
    influencePrompt: 'Respect is earned, soldier. Tell two of your teammates what they did to earn your esteem and give them Influence. Everyone else will have to match their efforts.',
  },
  the_brain: {
    teamHistoryPrompt: 'I created something lasting and beneficial for the whole team. What was it?',
    relationshipsPrompt: [
      'You told ____________________ about your shame and asked them for their confidence.',
      'You wish you could be a better hero, more like _____________________.',
    ],
    influencePrompt: 'You need these people as much as they need you. Give Influence to two of your teammates.',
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
