const STORAGE_KEY = 'masks_character';

const UI_LEFT_WIDTH_KEY = 'masks_ui_left_width';
const UI_RULES_OPEN_KEY = 'masks_ui_rules_open';
const UI_THEME_KEY = 'masks_ui_theme';
const STATE_SCHEMA_VERSION = 1;

const LABEL_MIN = -2;
const LABEL_MAX = 3;

const LABEL_ORDER = ['danger', 'freak', 'savior', 'superior', 'mundane', 'soldier'];
const LABEL_DISPLAY = {
  danger: 'Danger',
  freak: 'Freak',
  savior: 'Savior',
  superior: 'Superior',
  mundane: 'Mundane',
  soldier: 'Soldier',
};

const POTENTIAL_BOXES = 5;

const STANDARD_ADVANCEMENTS = [
  'Take another move from your playbook',
  'Take another move from your playbook',
  'Take a move from another playbook',
  'Take a move from another playbook',
  'Someone permanently loses Influence over you; add +1 to a Label',
  'Rearrange your Labels as you choose, and add +1 to a Label',
  'Unlock your Moment of Truth',
];

const ADULT_ADVANCEMENTS = [
  "Unlock your Moment of Truth after it's been used once",
  'Change playbooks',
  'Take an adult move',
  'Take an adult move',
  'Lock a Label, and add +1 to a Label of your choice',
  'Retire from the life or become a paragon of the city',
];

const GM_SHEET_CORE_SECTIONS = [
  'Make Halcyon City feel like a comic book world in motion.',
  'Keep the spotlight on the heroes and their messy lives.',
  'Push hard on consequences when they miss or hesitate.',
  'Use Conditions, Influence, and collateral damage to escalate scenes.',
  'Ask provocative questions and build from the answers.',
];

const GM_HARD_MOVE_EXAMPLES = [
  'Separate them from each other or from what they need.',
  'Capture someone, expose someone, or put someone in immediate danger.',
  'Inflict a condition and show the emotional fallout.',
  'Take away an opportunity, asset, or position of control.',
  'Escalate the threat level with new dangers or collateral damage.',
  'Announce off-panel trouble and cut back at the worst time.',
  'Shift labels via NPC influence or social pressure.',
  'Turn their move back on them with a twist or hard bargain.',
];

const PLAYBOOK_ADVANCEMENT_EXTRAS = {
  the_bull: [
    "Choose another two roles for The Bull’s Heart",
    'Add +1 to any two Labels',
  ],
};

const PLAYBOOK_PDF_BY_ID = {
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

const SPECIAL_MOVES = {
  take_a_powerful_blow: {
    id: 'take_a_powerful_blow',
    name: 'Take a Powerful Blow',
    type: 'special',
    label: 'none',
    description: 'Roll 2d6 + number of conditions currently marked.',
    results: {
      '10+': 'Outcome text not loaded (add to data when available).',
      '7-9': 'Outcome text not loaded (add to data when available).',
      '6-': 'Miss: The GM makes a hard move.',
    },
  },
  reject_influence: {
    id: 'reject_influence',
    name: 'Reject Influence',
    type: 'special',
    label: 'none',
    description: 'Roll 2d6. Insecure can apply a penalty.',
    results: {
      '10+': 'Outcome text not loaded (add to data when available).',
      '7-9': 'Outcome text not loaded (add to data when available).',
      '6-': 'Miss: The GM makes a hard move.',
    },
  },
};

// A minimal, explicit map for a few common “replacement label” moves.
// Each entry means: for basicMoveId, if selectedMoves includes modifierMoveId, offer a toggle.
const BASIC_MOVE_LABEL_OVERRIDES = [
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

const BEACON_DRIVES = [
  { id: 'lead_team_successfully_in_battle', text: 'lead the team successfully in battle' },
  { id: 'kiss_someone_dangerous', text: 'kiss someone dangerous' },
  { id: 'punch_someone_you_probably_shouldnt', text: 'punch someone you probably shouldn’t' },
  { id: 'help_teammate_when_most_need_you', text: 'help a teammate when they most need you' },
  { id: 'take_down_threat_all_on_your_own', text: 'take down a threat all on your own' },
  { id: 'outperform_an_adult_hero', text: 'outperform an adult hero' },
  { id: 'pull_off_a_ridiculous_stunt', text: 'pull off a ridiculous stunt' },
  { id: 'save_a_teammates_life', text: 'save a teammate’s life' },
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
  { id: 'reject_someone_who_says_you_shouldnt_be_here', text: 'reject someone who tells you “you shouldn’t be here”' },
];

const BEACON_DRIVE_IDS = new Set(BEACON_DRIVES.map((d) => d.id));

const BRAIN_SHAME_OPTIONS = [
  'A prototype AI',
  'A cosmic phenomenon',
  'A catastrophic weapon',
  'A dangerous chemical',
  'A living monstrosity',
  'An altered former ally',
];

const DOOMED_DOOMSIGNS = [
  { key: 'darkVisions', label: 'Dark Visions', rulesText: 'Mark doom track to have a vision of the future.' },
  { key: 'infinitePowers', label: 'Infinite Powers', rulesText: 'Mark doom track to use any ability from any playbook, once.' },
  { key: 'portal', label: 'Portal', rulesText: 'Mark doom track to open a portal to a safe destination.' },
];

const NOVA_FLARES = [
  { id: 'reality_storm', text: 'Reality storm: Spend 1 burn to create a massive environmental change.' },
  { id: 'shield', text: 'Shield: Spend 1 burn to ignore all harm from an attack.' },
  { id: 'move', text: 'Move: Spend 1 burn to teleport/move anywhere in sight.' },
  { id: 'construct', text: 'Construct: Spend 1 burn to make a solid energy construct.' },
  { id: 'moat', text: 'Moat: Spend 1 burn to create a barrier of energy.' },
  { id: 'overcharge', text: 'Overcharge: Spend 1 burn to take +1 forward on your next roll.' },
  { id: 'elemental_push', text: 'Elemental Push: Spend 1 burn to trap someone in an element.' },
  { id: 'nova', text: 'Nova: Spend all Burn to unleash a devastating area attack.' },
];

const PROTEGE_RESOURCES = [
  { id: 'hidden_base', text: 'A hidden base' },
  { id: 'advanced_tech', text: 'Advanced tech' },
  { id: 'powerful_vehicle', text: 'A powerful vehicle' },
  { id: 'files_intel', text: 'Extensive files/intel' },
  { id: 'teleporters_transportation', text: 'Teleporters/Transportation' },
];

const SCION_RESPECT_ROLES = [
  "Your parent’s greatest enemy",
  "Your parent’s greatest victim",
  'Your personal idol',
  "The city’s greatest leader",
  "The city’s greatest hero",
  "The city’s biggest celebrity",
];

const PLAYBOOK_ABILITY_SUGGESTIONS = {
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

const PLAYBOOK_BACKSTORY_QUESTIONS = {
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
    'What’s the greatest accomplishment of your legacy?',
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
    'Why don’t you just try to hide yourself away?',
    'Why do you care about the team?',
  ],
  the_harbinger: [
    'How did you travel from the future to the present day?',
    'What keeps you from returning to the future?',
    'Why are your memories and knowledge of the future scrambled?',
    'What is the most important part of your future that you want to avert?',
    'Why must you join this team specifically to achieve your mission’s goals?',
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
    'Who told you about your parent’s true nature?',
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
    'Someone outside the team thinks you’d be better off on your own. Who are they and why do they think that?',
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

const PLAYBOOK_NARRATIVE_PROMPTS = {
  the_beacon: {
    teamHistoryPrompt: 'We found signs that this incident was just the start of something bigger. What were the signs?',
    relationshipsPrompt: [
      '____________________ is awesome, and you take every chance you get to hang out with them.',
      'You’ve got to prove yourself to_____________________ before you feel like a real hero.',
    ],
    influencePrompt: 'You are so excited to be here. Give Influence over you to three of your teammates.',
  },
  the_bull: {
    teamHistoryPrompt: 'We defeated a dangerous enemy. Who or what was it?',
    relationshipsPrompt: [
      '_______________ is your love. You’ve opened up to them about the worst parts of your past.',
      '_______________ is your rival. They tried to control you at a crucial moment.',
    ],
    influencePrompt: 'You’re selective about who you let in. Give your love and rival Influence over you, but that’s it.',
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
      'You told _______________ all about your doom and the danger you’re in.',
      'You’d love to kiss ________________ before your doom comes.',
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
    influencePrompt: 'You’re a part of this team, for better or worse, and you care what they think. Give Influence to all of your teammates.',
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
    teamHistoryPrompt: 'We didn’t trust each other at first, but that changed. How? Why?',
    relationshipsPrompt: [
      'You’ve been learning about Earth by spending time with _____________.',
      'You have a crush on ________________ but you keep it under wraps.',
    ],
    influencePrompt: 'Choose your demeanor: haughty or cheerful. If you’re haughty, you think you’re better than them. Give no one Influence. If you’re cheerful, you’re thrilled to be here. Give everyone Influence over you.',
  },
  the_protege: {
    teamHistoryPrompt: 'We stuck together after all was said and done. Why? How’d we keep in contact?',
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
    influencePrompt: 'You try not to care what other people think, even if you can’t shut everyone out. Give Influence to one teammate.',
  },
  the_harbinger: {
    teamHistoryPrompt: 'We averted a disaster from the future’s history books. What was the disaster? What effect do we hope it had on the timeline?',
    relationshipsPrompt: [
      '____________________ turns away from the hero’s path, according to your history books. You have to prevent that from happening.',
      'You’ve always idolized ____________________, but it’s too awkward to admit it to them now that you’ve met them in real life. Keep it cool, keep it cool.',
    ],
    influencePrompt: 'Every member of your team has the power to change the future—your future. Give everyone influence over you.',
  },
  the_nomad: {
    teamHistoryPrompt: 'We had to deal with a danger I’d met while traveling the farscapes. What was it, and how did we send it away?',
    relationshipsPrompt: [
      '__________________ knows plenty that I don’t about this world, its people, and how to deal with them; I should follow their lead while I’m here.',
      '__________________ is...well...boring. But that’s okay! I’m going to make them more interesting.',
    ],
    influencePrompt: 'You’re here, but not, and it’s going to take some time before you really commit. Give no one Influence over you.',
  },
  the_scion: {
    teamHistoryPrompt: 'Someone important learned about my lineage and condemned us all. Who? Why?',
    relationshipsPrompt: [
      '____________________ is the only one who understands what I’m going through; I told them which part of me I wished was more like my parent.',
      'My parent once fought and thrashed _____________________; I’ve got to find a way to make it up to them.',
    ],
    influencePrompt: 'This team may be the key to proving you’re different from your parent, but you don’t want to be defined by your peers, either. Give Influence to 2 teammates.',
  },
  the_reformed: {
    teamHistoryPrompt: 'We fought a terrible enemy from my old life. Who was it and what did they take from me?',
    relationshipsPrompt: [
      'I’ve earned the trust of _________________, and I follow their example of what a hero should be.',
      'I did something terrible to __________________ once. I hope they can forgive me one day.',
    ],
    influencePrompt: 'Do you talk openly about your days as a villain? If so, give each team member Influence over you. If not, just give Influence to the one teammate whose example you most closely follow.',
  },
  the_newborn: {
    teamHistoryPrompt: 'The team discovered you during the incident; thanks to them, you reached the outside world and helped in the fight. Where and how did they find you? Who gave you your first nickname?',
    relationshipsPrompt: [
      '________________ is an exemplary human; they show you around and tell you how things work.',
      'The behavior of ________________ confuses you again and again; you’re determined to understand humanity better by studying them.',
    ],
    influencePrompt: 'You’re receptive to how people think and behave around you. Give Influence to all of your teammates.',
  },
  the_innocent: {
    teamHistoryPrompt: 'My future self was involved, and I tried to stop them. It took the rest of the team to help me succeed. How did we stymie my future self ’s plans?',
    relationshipsPrompt: [
      '__________________ is helping me understand this weirdo future. I follow their lead.',
      'I saved someone important to __________________; they’re now my biggest defender.',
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
    influencePrompt: 'Are you more or less trusting than your other half? If more trusting, give out one more Influence than they did. If less, then give out one less Influence than they did. If you didn’t get Influence over your other half, then take it now. If you didn’t give Influence to your other half, then give it now.',
  },
  the_soldier: {
    teamHistoryPrompt: 'Our victory secured an important resource for A.E.G.I.S. What was it?',
    relationshipsPrompt: [
      '____________________ is crucial to the long-term success of A.E.G.I.S. I must protect them.',
      '_____________________ isn’t always thrilled with the way A.E.G.I.S. handles things. I’ve come to value their critiques, even if I don’t agree with them.',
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

const D6_FACE_WORD = {
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
};

let gameData = null;

let state = {
  characterName: 'New Character',
  heroName: '',
  realName: '',
  look: '',
  abilitiesText: '',
  backstoryAnswers: ['', '', '', '', ''],
  teamHistory: '',
  relationshipsText: '',
  influenceNotes: '',
  potentialTrack: [false, false, false, false, false],
  advancements: { standard: [], adult: [] },
  advancementsExtraByPlaybook: {},
  playbook: '',
  labels: {
    danger: 0,
    freak: 0,
    savior: 0,
    superior: 0,
    mundane: 0,
    soldier: 0,
  },
  conditions: {
    afraid: false,
    angry: false,
    guilty: false,
    hopeless: false,
    insecure: false,
  },
  selectedMoves: [],
  notes: '',
  diceMode: 'virtual',
  teamPool: 0,
  ongoingMod: 0,
  // per-basic-move label overrides (only used when an override is available)
  labelChoiceByBasicMove: {},

  // Playbook edge-case state
  creation: { playbookId: '', addOneLabel: 'danger', addOneDone: true },
  beacon: { activeDriveIds: [], struckDriveIds: [], strikeReward: 'potential' },

  brain: { shameType: '', amendsMade: false },
  bull: { love: '', rival: '', roles: ['Defender'], heartTarget: false },

  doomed: {
    nemesis: '',
    doomTrack: [false, false, false, false, false],
    doomsigns: { darkVisions: false, infinitePowers: false, portal: false, custom: [] },
    sanctuary: { features: ['', '', ''], downsides: ['', ''] },
  },

  harbinger: {
    connections: [{ name: '', futureRole: '' }, { name: '', futureRole: '' }, { name: '', futureRole: '' }, { name: '', futureRole: '' }],
    notes: '',
    futureStudiesActive: false,
  },
  innocent: { futureSelf: '' },
  janus: {
    secretIdentity: '',
    obligations: [{ name: '', boxes: [false, false, false, false] }, { name: '', boxes: [false, false, false, false] }, { name: '', boxes: [false, false, false, false] }],
    gameFaceActive: false,
  },
  joined: { otherHalf: '', influence: 'more', copiedPartner: false, shifted: false },

  legacy: { name: '', members: ['', ''] },
  newborn: { lessons: [{ mentor: '', lesson: '' }, { mentor: '', lesson: '' }, { mentor: '', lesson: '' }, { mentor: '', lesson: '' }] },

  nova: { burn: 0, flares: [] },
  protege: { mentor: '', resources: [false, false, false, false, false] },
  reformed: { obligations: [] },
  nomad: { pastFactions: [], influenceGivenOut: 0 },
  soldier: { personalOngoing: false, resourcesOngoing: false },

  scion: { respectTracks: [] },
  star: { audience: [] },
};

const DEFAULT_STATE = JSON.parse(JSON.stringify(state));
const TOAST_DEFAULT_MS = 3000;

let toastTimerSeq = 0;
let confirmResolver = null;

const els = {
  appStatus: document.getElementById('appStatus'),
  themeToggle: document.getElementById('themeToggle'),
  characterName: document.getElementById('characterName'),
  heroName: document.getElementById('heroName'),
  realName: document.getElementById('realName'),
  look: document.getElementById('look'),
  abilitiesText: document.getElementById('abilities'),
  abilitiesSuggestedHint: document.getElementById('abilitiesSuggestedHint'),
  backstory1: document.getElementById('backstory1'),
  backstory2: document.getElementById('backstory2'),
  backstory3: document.getElementById('backstory3'),
  backstory4: document.getElementById('backstory4'),
  backstory5: document.getElementById('backstory5'),
  backstoryLabel1: document.getElementById('backstoryLabel1'),
  backstoryLabel2: document.getElementById('backstoryLabel2'),
  backstoryLabel3: document.getElementById('backstoryLabel3'),
  backstoryLabel4: document.getElementById('backstoryLabel4'),
  backstoryLabel5: document.getElementById('backstoryLabel5'),
  teamHistoryLabel: document.getElementById('teamHistoryLabel'),
  teamHistory: document.getElementById('teamHistory'),
  relationshipsText: document.getElementById('relationships'),
  relationshipsPromptHint: document.getElementById('relationshipsPromptHint'),
  influenceNotes: document.getElementById('influence'),
  influencePromptHint: document.getElementById('influencePromptHint'),
  playbook: document.getElementById('playbook'),
  labels: document.getElementById('labels'),
  shiftUp: document.getElementById('shiftUp'),
  shiftDown: document.getElementById('shiftDown'),
  applyShift: document.getElementById('applyShift'),
  conditions: document.getElementById('conditions'),
  playbookEdgeArea: document.getElementById('playbookEdgeArea'),
  playbookMoves: document.getElementById('playbookMoves'),
  potentialTrack: document.getElementById('potentialTrack'),
  potentialHint: document.getElementById('potentialHint'),
  advancements: document.getElementById('advancements'),
  notes: document.getElementById('notes'),
  exportCharacter: document.getElementById('exportCharacter'),

  // Views
  viewHome: document.getElementById('viewHome'),
  viewGM: document.getElementById('viewGM'),
  viewApp: document.getElementById('viewApp'),

  // Home actions
  homeContinue: document.getElementById('homeContinue'),
  homeCreateNew: document.getElementById('homeCreateNew'),
  homeGMMode: document.getElementById('homeGMMode'),
  homeImportCharacter: document.getElementById('homeImportCharacter'),

  // Create/Play navigation
  navHome: document.getElementById('navHome'),
  gmNavHome: document.getElementById('gmNavHome'),
  changePlaybook: document.getElementById('changePlaybook'),
  createNext: document.getElementById('createNext'),
  editCharacter: document.getElementById('editCharacter'),
  startPlaying: document.getElementById('startPlaying'),

  // Read-only display (Create details + Play view)
  playbookCreateDisplay: document.getElementById('playbookCreateDisplay'),
  playbookDisplay: document.getElementById('playbookDisplay'),
  playbookPdfSelectLink: document.getElementById('playbookPdfSelectLink'),
  playbookPdfCreateLink: document.getElementById('playbookPdfCreateLink'),
  playbookPdfPlayLink: document.getElementById('playbookPdfPlayLink'),

  actionSelector: document.getElementById('actionSelector'),
  overrideArea: document.getElementById('overrideArea'),
  preRoll: document.getElementById('preRoll'),
  virtualRoll: document.getElementById('virtualRoll'),
  manualRoll: document.getElementById('manualRoll'),
  rollVirtual: document.getElementById('rollVirtual'),
  manualDie1: document.getElementById('manualDie1'),
  manualDie2: document.getElementById('manualDie2'),
  rollManual: document.getElementById('rollManual'),
  resolution: document.getElementById('resolution'),

  forward: document.getElementById('forward'),
  ongoingMod: document.getElementById('ongoingMod'),
  teamPool: document.getElementById('teamPool'),
  spendTeam: document.getElementById('spendTeam'),
  teamSpendPlus2Row: document.getElementById('teamSpendPlus2Row'),
  teamSpendPlus2: document.getElementById('teamSpendPlus2'),
  bullHeartOngoingRow: document.getElementById('bullHeartOngoingRow'),
  bullHeartOngoing: document.getElementById('bullHeartOngoing'),
  otherMod: document.getElementById('otherMod'),

  layout: document.getElementById('layout'),
  panelCharacterHost: document.getElementById('panelCharacterHost'),
  panelCharacter: document.getElementById('panelCharacter'),
  panelAction: document.getElementById('panelAction'),
  panelRules: document.getElementById('panelRules'),
  splitterLC: document.getElementById('splitterLC'),
  toggleRules: document.getElementById('toggleRules'),
  openRules: document.getElementById('openRules'),

  rulesReference: document.getElementById('rulesReference'),
  gmReference: document.getElementById('gmReference'),

  createDialog: document.getElementById('createDialog'),
  createDialogBody: document.getElementById('createDialogBody'),
  dialogToastRegion: document.getElementById('dialogToastRegion'),
  confirmDialog: document.getElementById('confirmDialog'),
  confirmTitle: document.getElementById('confirmTitle'),
  confirmMessage: document.getElementById('confirmMessage'),
  confirmCancel: document.getElementById('confirmCancel'),
  confirmAccept: document.getElementById('confirmAccept'),
  toastRegion: document.getElementById('toastRegion'),
};

function setStatus(msg) {
  els.appStatus.textContent = msg;
}

function showToast(message, { duration = TOAST_DEFAULT_MS } = {}) {
  const targetRegion = (els.createDialog?.open && els.dialogToastRegion)
    ? els.dialogToastRegion
    : els.toastRegion;
  if (!targetRegion) return;
  const text = String(message || '').trim();
  if (!text) return;

  const id = `toast-${Date.now()}-${++toastTimerSeq}`;
  const node = document.createElement('div');
  node.className = 'toast';
  node.id = id;
  node.setAttribute('role', 'status');
  node.textContent = text;
  targetRegion.appendChild(node);

  window.setTimeout(() => {
    node.remove();
  }, Math.max(400, Number(duration) || TOAST_DEFAULT_MS));
}

function resolveConfirm(ok) {
  if (confirmResolver) {
    const fn = confirmResolver;
    confirmResolver = null;
    fn(Boolean(ok));
  }
}

function showConfirm(message, {
  title = 'Confirm action',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
} = {}) {
  if (!els.confirmDialog) return Promise.resolve(false);

  if (els.confirmTitle) els.confirmTitle.textContent = title;
  if (els.confirmMessage) els.confirmMessage.textContent = String(message || '');
  if (els.confirmAccept) els.confirmAccept.textContent = confirmLabel;
  if (els.confirmCancel) els.confirmCancel.textContent = cancelLabel;

  if (els.confirmDialog.open) {
    els.confirmDialog.close();
  }

  return new Promise((resolve) => {
    confirmResolver = resolve;
    els.confirmDialog.showModal();
  });
}

function mountCharacterPanelIntoDialog() {
  if (!els.createDialogBody || !els.panelCharacter) return;
  if (els.panelCharacter.parentElement !== els.createDialogBody) {
    els.createDialogBody.appendChild(els.panelCharacter);
  }
}

function restoreCharacterPanelToHost() {
  if (!els.panelCharacterHost || !els.panelCharacter) return;
  if (els.panelCharacter.parentElement !== els.panelCharacterHost) {
    els.panelCharacterHost.appendChild(els.panelCharacter);
  }
}

function openCreateDialog() {
  if (!els.createDialog) return;
  mountCharacterPanelIntoDialog();
  if (!els.createDialog.open) {
    els.createDialog.showModal();
  }
}

function closeCreateDialog() {
  if (els.createDialog?.open) {
    els.createDialog.close();
  }
  restoreCharacterPanelToHost();
}

function applyTheme(theme, { save = true } = {}) {
  const nextTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  document.body.dataset.theme = nextTheme;

  if (els.themeToggle) {
    const isLight = nextTheme === 'light';
    els.themeToggle.textContent = isLight ? 'Dark Mode' : 'Light Mode';
    els.themeToggle.setAttribute('aria-pressed', String(isLight));
    els.themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  }

  if (save) localStorage.setItem(UI_THEME_KEY, nextTheme);
}

function clampLabel(n) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(LABEL_MIN, Math.min(LABEL_MAX, n));
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function sanitizeExternalState(parsed) {
  if (!isPlainObject(parsed)) throw new Error('Character file must contain a JSON object at the top level.');

  const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
  const next = { ...base, ...parsed };

  next.version = Number.isFinite(Number(parsed.version)) ? Number(parsed.version) : 0;

  next.labels = { ...base.labels, ...(isPlainObject(parsed.labels) ? parsed.labels : {}) };
  for (const k of Object.keys(base.labels)) {
    next.labels[k] = clampLabel(Number(next.labels[k]));
  }

  next.conditions = { ...base.conditions, ...(isPlainObject(parsed.conditions) ? parsed.conditions : {}) };
  for (const c of Object.keys(base.conditions)) {
    next.conditions[c] = Boolean(next.conditions[c]);
  }

  next.selectedMoves = Array.isArray(parsed.selectedMoves)
    ? parsed.selectedMoves.filter((x) => typeof x === 'string')
    : [];

  next.teamPool = Math.max(0, Math.floor(Number(parsed.teamPool ?? 0) || 0));
  next.ongoingMod = Number.isFinite(Number(parsed.ongoingMod)) ? Number(parsed.ongoingMod) : 0;
  next.playbook = typeof parsed.playbook === 'string' ? parsed.playbook : '';
  next.diceMode = parsed.diceMode === 'manual' ? 'manual' : 'virtual';
  next.labelChoiceByBasicMove = isPlainObject(parsed.labelChoiceByBasicMove) ? parsed.labelChoiceByBasicMove : {};

  ensurePlaybookDataDefaults(next);

  if (next.version > STATE_SCHEMA_VERSION) {
    setStatus(`Loaded newer character schema v${next.version}. Some fields may be ignored.`);
  }

  return next;
}

function stateForExport() {
  const out = JSON.parse(JSON.stringify(state));
  out.version = STATE_SCHEMA_VERSION;
  return out;
}

function resetStateForPlaybookSwitch() {
  state.selectedMoves = [];
  state.labelChoiceByBasicMove = {};

  // Reset temporary/action modifiers that should not carry over to a new playbook.
  state.ongoingMod = 0;
  if (els.ongoingMod) els.ongoingMod.value = '0';
  if (els.forward) els.forward.value = '0';
  if (els.spendTeam) els.spendTeam.checked = false;
  if (els.teamSpendPlus2) els.teamSpendPlus2.checked = false;
  if (els.bullHeartOngoing) els.bullHeartOngoing.checked = false;
  if (els.otherMod) els.otherMod.value = '0';

  // Reset playbook-scoped toggles so they do not apply after switching playbooks.
  if (isPlainObject(state.janus)) state.janus.gameFaceActive = false;
  if (isPlainObject(state.soldier)) {
    state.soldier.personalOngoing = false;
    state.soldier.resourcesOngoing = false;
  }
  if (isPlainObject(state.harbinger)) state.harbinger.futureStudiesActive = false;
  if (isPlainObject(state.bull)) state.bull.heartTarget = false;
}

function setRulesOpen(isOpen, { save = true } = {}) {
  const open = Boolean(isOpen);
  document.body.classList.toggle('rulesClosed', !open);
  if (els.openRules) els.openRules.hidden = open;
  if (save) localStorage.setItem(UI_RULES_OPEN_KEY, open ? '1' : '0');
}

function setLeftWidthPx(px, { save = true } = {}) {
  if (!els.layout) return;
  const n = Number(px);
  if (!Number.isFinite(n)) return;
  els.layout.style.setProperty('--leftWidth', `${Math.round(n)}px`);
  if (save) localStorage.setItem(UI_LEFT_WIDTH_KEY, String(Math.round(n)));
}

function loadUiPrefs() {
  const themeRaw = localStorage.getItem(UI_THEME_KEY);
  applyTheme(themeRaw === 'light' || themeRaw === 'dark' ? themeRaw : 'dark', { save: false });

  const rulesOpenRaw = localStorage.getItem(UI_RULES_OPEN_KEY);
  const rulesOpen = rulesOpenRaw == null ? false : rulesOpenRaw === '1';
  setRulesOpen(rulesOpen, { save: false });

  const leftRaw = localStorage.getItem(UI_LEFT_WIDTH_KEY);
  const left = Number(leftRaw);
  if (Number.isFinite(left) && left >= 240 && left <= 1200) {
    setLeftWidthPx(left, { save: false });
  }
}

function viewFromHash() {
  const h = (window.location.hash || '').replace(/^#/, '').trim();
  if (h === 'create' || h === 'play' || h === 'home' || h === 'gm') return h;
  return 'home';
}

function setCreateStep(step) {
  const s = step === 'playbook' ? 'playbook' : 'details';
  if (els.createDialog) {
    els.createDialog.dataset.createStep = s;
  }
}

function setView(view, { updateHash = true, replace = true, render = true } = {}) {
  const v = view === 'create' || view === 'play' || view === 'gm' ? view : 'home';
  document.body.dataset.view = v;

  if (v === 'create') {
    const s = els.createDialog?.dataset?.createStep;
    if (s !== 'playbook' && s !== 'details') setCreateStep('details');
    openCreateDialog();
  } else {
    closeCreateDialog();
  }

  if (updateHash) {
    const next = `#${v}`;
    if (replace) {
      window.history.replaceState(null, '', next);
    } else {
      window.location.hash = next;
    }
  }

  if (render && gameData) renderAll();
}

function validateCreation() {
  const pb = gameData?.playbooks?.[state.playbook];
  const base = pb?.base_labels || null;
  if (!base) return null;

  if (base.choice_add_one_to_any && !state.creation?.addOneDone) {
    return 'Finish character creation: apply your +1 to any label.';
  }

  if (base.special_init === 'copy_partner_then_shift') {
    if (!state.joined?.copiedPartner) return 'Finish character creation (The Joined): import/copy your partner’s labels.';
    if (!state.joined?.shifted) return 'Finish character creation (The Joined): shift one label up and one label down.';
  }

  return null;
}

function resetCharacterState() {
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));

  if (gameData) {
    const playbookIds = Object.keys(gameData.playbooks || {});
    state.playbook = playbookIds[0] || '';

    ensurePlaybookDataDefaults(state);

    const pb = gameData.playbooks?.[state.playbook];
    const base = pb?.base_labels;
    const specialInit = base?.special_init;

    if (base && specialInit !== 'copy_partner_then_shift') {
      for (const [k, v] of Object.entries(base)) {
        if (k === 'choice_add_one_to_any') continue;
        if (k === 'special_init') continue;
        if (k in state.labels) state.labels[k] = clampLabel(Number(v));
      }

      if (base.choice_add_one_to_any) {
        state.creation.playbookId = state.playbook;
        state.creation.addOneDone = false;
      }
    }
  }

  saveStateToStorage();
}

function wireLayoutEvents() {
  if (els.toggleRules) {
    els.toggleRules.addEventListener('click', () => setRulesOpen(false));
  }

  if (els.openRules) {
    els.openRules.addEventListener('click', () => setRulesOpen(true));
  }

  if (els.splitterLC && els.panelCharacter && els.layout) {
    let startX = 0;
    let startW = 0;
    let dragging = false;

    const clampWidth = (w) => {
      const layoutW = els.layout.getBoundingClientRect().width;
      const max = Math.max(320, Math.min(900, Math.floor(layoutW * 0.7)));
      return Math.max(260, Math.min(max, Math.round(w)));
    };

    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      setLeftWidthPx(clampWidth(startW + dx), { save: false });
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove('resizing');

      const w = els.panelCharacter.getBoundingClientRect().width;
      setLeftWidthPx(clampWidth(w), { save: true });

      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    els.splitterLC.addEventListener('pointerdown', (e) => {
      if (window.matchMedia('(max-width: 1100px)').matches) return;
      dragging = true;
      startX = e.clientX;
      startW = els.panelCharacter.getBoundingClientRect().width;
      document.body.classList.add('resizing');
      els.splitterLC.setPointerCapture?.(e.pointerId);

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });

    els.splitterLC.addEventListener('keydown', (e) => {
      if (window.matchMedia('(max-width: 1100px)').matches) return;
      const key = e.key;
      if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
      e.preventDefault();
      const delta = key === 'ArrowLeft' ? -20 : 20;
      const w = els.panelCharacter.getBoundingClientRect().width;
      setLeftWidthPx(clampWidth(w + delta), { save: true });
    });
  }
}

function ensurePlaybookDataDefaults(target) {
  if (!target || typeof target !== 'object') return;

  const normalizeChecklist = (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr
      .map((x) => {
        if (typeof x === 'string') return { text: x, checked: false };
        return { text: (x?.text ?? '').toString(), checked: Boolean(x?.checked) };
      })
      .filter((x) => x.text.trim().length > 0 || x.checked);
  };

  const normalizeFixedChecklist = (arr, count) => {
    const src = Array.isArray(arr) ? arr : [];
    const mapped = src
      .map((x) => {
        if (typeof x === 'string') return { text: x, checked: false };
        return { text: (x?.text ?? '').toString(), checked: Boolean(x?.checked) };
      })
      .slice(0, count);

    while (mapped.length < count) mapped.push({ text: '', checked: false });
    return mapped;
  };

  if (typeof target.realName !== 'string') target.realName = '';
  if (typeof target.look !== 'string') target.look = '';
  if (typeof target.abilitiesText !== 'string') target.abilitiesText = '';

  if (!Array.isArray(target.backstoryAnswers)) target.backstoryAnswers = ['', '', '', '', ''];
  while (target.backstoryAnswers.length < 5) target.backstoryAnswers.push('');
  target.backstoryAnswers = target.backstoryAnswers.slice(0, 5).map((x) => (x ?? '').toString());

  if (typeof target.teamHistory !== 'string') target.teamHistory = '';
  if (typeof target.relationshipsText !== 'string') target.relationshipsText = '';
  if (typeof target.influenceNotes !== 'string') target.influenceNotes = '';

  const og = Number(target.ongoingMod);
  target.ongoingMod = Number.isFinite(og) ? og : 0;

  if (!Array.isArray(target.potentialTrack)) target.potentialTrack = [false, false, false, false, false];
  while (target.potentialTrack.length < 5) target.potentialTrack.push(false);
  target.potentialTrack = target.potentialTrack.slice(0, 5).map((x) => Boolean(x));

  const legacyAdv = target.advancements && typeof target.advancements === 'object' ? target.advancements : {};
  target.advancements = {
    standard: Array.isArray(legacyAdv.standard) ? legacyAdv.standard.map(Boolean) : [],
    adult: Array.isArray(legacyAdv.adult) ? legacyAdv.adult.map(Boolean) : [],
  };

  while (target.advancements.standard.length < STANDARD_ADVANCEMENTS.length) target.advancements.standard.push(false);
  target.advancements.standard = target.advancements.standard.slice(0, STANDARD_ADVANCEMENTS.length);

  while (target.advancements.adult.length < ADULT_ADVANCEMENTS.length) target.advancements.adult.push(false);
  target.advancements.adult = target.advancements.adult.slice(0, ADULT_ADVANCEMENTS.length);

  if (!target.advancementsExtraByPlaybook || typeof target.advancementsExtraByPlaybook !== 'object' || Array.isArray(target.advancementsExtraByPlaybook)) {
    target.advancementsExtraByPlaybook = {};
  }

  for (const [pbId, items] of Object.entries(PLAYBOOK_ADVANCEMENT_EXTRAS)) {
    const existing = normalizeChecklist(target.advancementsExtraByPlaybook[pbId]);
    const existingByLower = new Map(existing.map((x) => [(x.text || '').toLowerCase(), Boolean(x.checked)]));
    const canonicalLower = new Set(items.map((t) => (t || '').toLowerCase()));

    const merged = items.map((text) => ({
      text,
      checked: Boolean(existingByLower.get((text || '').toLowerCase())),
    }));

    // Preserve any additional user-entered items (if present) after the canonical list.
    for (const ex of existing) {
      const key = (ex.text || '').toLowerCase();
      if (!key.trim() || canonicalLower.has(key)) continue;
      merged.push({ text: ex.text, checked: Boolean(ex.checked) });
    }

    target.advancementsExtraByPlaybook[pbId] = merged;
  }

  target.creation = {
    playbookId: target.playbook || '',
    addOneLabel: 'danger',
    addOneDone: true,
    ...(target.creation && typeof target.creation === 'object' ? target.creation : {}),
  };
  if (typeof target.creation.playbookId !== 'string') target.creation.playbookId = target.playbook || '';
  if (typeof target.creation.addOneLabel !== 'string') target.creation.addOneLabel = 'danger';
  target.creation.addOneDone = Boolean(target.creation.addOneDone);

  // Beacon: Drives (fixed list, mark 4 at a time, strike when fulfilled)
  const legacyBeacon = target.beacon && typeof target.beacon === 'object' ? target.beacon : {};
  const legacyDrives = normalizeChecklist(legacyBeacon.drives);

  target.beacon = {
    activeDriveIds: [],
    struckDriveIds: [],
    strikeReward: 'potential',
    ...(legacyBeacon && typeof legacyBeacon === 'object' ? legacyBeacon : {}),
  };

  if (!Array.isArray(target.beacon.activeDriveIds)) target.beacon.activeDriveIds = [];
  if (!Array.isArray(target.beacon.struckDriveIds)) target.beacon.struckDriveIds = [];
  if (typeof target.beacon.strikeReward !== 'string') target.beacon.strikeReward = 'potential';

  // Migrate legacy freeform drives -> activeDriveIds (best-effort text match)
  if (legacyDrives.length > 0 && target.beacon.activeDriveIds.length === 0 && target.beacon.struckDriveIds.length === 0) {
    const byLower = new Map(BEACON_DRIVES.map((d) => [d.text.toLowerCase(), d.id]));
    const active = [];
    for (const item of legacyDrives) {
      if (!item.checked) continue;
      const id = byLower.get((item.text || '').toLowerCase());
      if (id && !active.includes(id)) active.push(id);
    }
    target.beacon.activeDriveIds = active.slice(0, 4);
  }

  // Normalize + dedupe + enforce invariants
  target.beacon.activeDriveIds = Array.from(new Set(target.beacon.activeDriveIds.filter((id) => BEACON_DRIVE_IDS.has(id)))).slice(0, 4);
  target.beacon.struckDriveIds = Array.from(new Set(target.beacon.struckDriveIds.filter((id) => BEACON_DRIVE_IDS.has(id))));
  target.beacon.activeDriveIds = target.beacon.activeDriveIds.filter((id) => !target.beacon.struckDriveIds.includes(id));

  if (target.beacon.strikeReward === 'influence') target.beacon.strikeReward = 'take_influence';
  if (!['potential', 'clear_condition', 'take_influence'].includes(target.beacon.strikeReward)) target.beacon.strikeReward = 'potential';

  // Brain (AEGIS): Shame
  const legacyBrain = target.brain && typeof target.brain === 'object' ? target.brain : {};
  target.brain = {
    shameType: '',
    amendsMade: false,
  };
  if (typeof legacyBrain.shameType === 'string') target.brain.shameType = legacyBrain.shameType;
  if (typeof legacyBrain.shame === 'string' && !target.brain.shameType) target.brain.shameType = legacyBrain.shame;
  if (typeof target.brainShame === 'string' && !target.brain.shameType) target.brain.shameType = target.brainShame;

  target.brain.shameType = (target.brain.shameType ?? '').toString();
  target.brain.amendsMade = Boolean(legacyBrain.amendsMade);

  const legacyBull = target.bull && typeof target.bull === 'object' ? target.bull : {};
  const legacyBullRole = typeof legacyBull.role === 'string'
    ? legacyBull.role
    : (typeof target.bullRole === 'string' ? target.bullRole : '');

  target.bull = {
    love: '',
    rival: '',
    roles: [],
    heartTarget: false,
    ...legacyBull,
  };

  target.bull.love = (target.bull.love ?? '').toString();
  target.bull.rival = (target.bull.rival ?? '').toString();
  target.bull.heartTarget = Boolean(target.bull.heartTarget);

  const allowedBullRoles = new Set(['Defender', 'Friend', 'Listener', 'Enabler']);
  let rolesRaw = [];
  if (Array.isArray(target.bull.roles)) {
    rolesRaw = target.bull.roles;
  } else if (legacyBullRole) {
    rolesRaw = [legacyBullRole];
  }

  const roles = rolesRaw
    .map((x) => (x ?? '').toString())
    .filter((x) => allowedBullRoles.has(x));

  target.bull.roles = Array.from(new Set(roles.length ? roles : ['Defender']));

  // Doomed: Nemesis, Doom Track, Doomsigns, Sanctuary
  const legacyDoomed = target.doomed && typeof target.doomed === 'object' ? target.doomed : {};

  const legacyDoomsignItems = normalizeChecklist(legacyDoomed.doomsigns);
  const legacySanctuary = legacyDoomed.sanctuary && typeof legacyDoomed.sanctuary === 'object' ? legacyDoomed.sanctuary : {};

  target.doomed = {
    nemesis: (legacyDoomed.nemesis ?? '').toString(),
    doomTrack: Array.isArray(legacyDoomed.doomTrack) ? legacyDoomed.doomTrack.slice(0, 5).map(Boolean) : [false, false, false, false, false],
    doomsigns: {
      darkVisions: Boolean(legacyDoomed.doomsigns?.darkVisions),
      infinitePowers: Boolean(legacyDoomed.doomsigns?.infinitePowers),
      portal: Boolean(legacyDoomed.doomsigns?.portal),
      custom: Array.isArray(legacyDoomed.doomsigns?.custom) ? legacyDoomed.doomsigns.custom.map((x) => (x ?? '').toString()).filter((s) => s.trim()) : [],
    },
    sanctuary: {
      features: Array.isArray(legacySanctuary.features) ? legacySanctuary.features.map((x) => (x ?? '').toString()).slice(0, 3) : [],
      downsides: Array.isArray(legacySanctuary.downsides) ? legacySanctuary.downsides.map((x) => (x ?? '').toString()).slice(0, 2) : [],
      notes: (legacySanctuary.notes ?? legacySanctuary.details ?? '').toString(),
    },
  };

  while (target.doomed.doomTrack.length < 5) target.doomed.doomTrack.push(false);

  // Migrate legacy doomsigns checklist into fixed doomsigns + custom list
  if (legacyDoomsignItems.length > 0) {
    const byLower = new Map(DOOMED_DOOMSIGNS.map((d) => [d.label.toLowerCase(), d.key]));
    for (const item of legacyDoomsignItems) {
      const t = (item.text ?? '').toString().trim();
      if (!t) continue;
      if (!item.checked) continue;
      const k = byLower.get(t.toLowerCase());
      if (k && k in target.doomed.doomsigns) {
        target.doomed.doomsigns[k] = true;
      } else {
        target.doomed.doomsigns.custom.push(t);
      }
    }
    target.doomed.doomsigns.custom = Array.from(new Set(target.doomed.doomsigns.custom.map((s) => s.trim()).filter(Boolean)));
  }

  // Normalize sanctuary slots
  while (target.doomed.sanctuary.features.length < 3) target.doomed.sanctuary.features.push('');
  target.doomed.sanctuary.features = target.doomed.sanctuary.features.slice(0, 3);
  while (target.doomed.sanctuary.downsides.length < 2) target.doomed.sanctuary.downsides.push('');
  target.doomed.sanctuary.downsides = target.doomed.sanctuary.downsides.slice(0, 2);

  // Harbinger: Connecting the Dots (4 connections)
  const legacyHarbinger = target.harbinger && typeof target.harbinger === 'object' ? target.harbinger : {};
  const legacyNotes = (legacyHarbinger.notes ?? legacyHarbinger.connectingDots ?? '').toString();
  const rawConnections = Array.isArray(legacyHarbinger.connections) ? legacyHarbinger.connections : [];

  target.harbinger = {
    connections: rawConnections
      .slice(0, 4)
      .map((c) => ({ name: (c?.name ?? '').toString(), futureRole: (c?.futureRole ?? '').toString() })),
    notes: legacyNotes,
    futureStudiesActive: Boolean(legacyHarbinger.futureStudiesActive),
  };
  while (target.harbinger.connections.length < 4) target.harbinger.connections.push({ name: '', futureRole: '' });

  target.innocent = { futureSelf: '', ...(target.innocent && typeof target.innocent === 'object' ? target.innocent : {}) };
  target.innocent.futureSelf = (target.innocent.futureSelf ?? '').toString();

  const normalizeBoxes4 = (boxes) => {
    if (!Array.isArray(boxes)) return [false, false, false, false];
    const out = boxes.slice(0, 4).map(Boolean);
    while (out.length < 4) out.push(false);
    return out;
  };

  target.janus = {
    secretIdentity: '',
    obligations: [],
    gameFaceActive: false,
    ...(target.janus && typeof target.janus === 'object' ? target.janus : {}),
  };
  target.janus.secretIdentity = (target.janus.secretIdentity ?? '').toString();
  if (!Array.isArray(target.janus.obligations)) target.janus.obligations = [];
  target.janus.gameFaceActive = Boolean(target.janus.gameFaceActive);
  target.janus.obligations = target.janus.obligations
    .map((o) => ({ name: (o?.name ?? '').toString(), boxes: normalizeBoxes4(o?.boxes) }))
    .slice(0, 3);
  while (target.janus.obligations.length < 3) target.janus.obligations.push({ name: '', boxes: [false, false, false, false] });

  target.joined = {
    otherHalf: '',
    influence: 'more',
    copiedPartner: false,
    shifted: false,
    ...(target.joined && typeof target.joined === 'object' ? target.joined : {}),
  };
  target.joined.otherHalf = (target.joined.otherHalf ?? '').toString();
  target.joined.influence = target.joined.influence === 'less' ? 'less' : 'more';
  target.joined.copiedPartner = Boolean(target.joined.copiedPartner);
  target.joined.shifted = Boolean(target.joined.shifted);

  // Legacy (playbook): Legacy track
  const legacyLegacy = target.legacy && typeof target.legacy === 'object' ? target.legacy : {};
  const membersRaw = Array.isArray(legacyLegacy.members) ? legacyLegacy.members : (Array.isArray(legacyLegacy.legacyMembers) ? legacyLegacy.legacyMembers : []);

  target.legacy = {
    name: (legacyLegacy.name ?? legacyLegacy.legacyName ?? '').toString(),
    members: membersRaw.map((x) => (x ?? '').toString()).slice(0, 4),
  };
  while (target.legacy.members.length < 2) target.legacy.members.push('');

  // Newborn: Lessons (4 fixed slots)
  const legacyNewborn = target.newborn && typeof target.newborn === 'object' ? target.newborn : {};
  const rawLessons = Array.isArray(legacyNewborn.lessons) ? legacyNewborn.lessons : [];

  target.newborn = {
    lessons: rawLessons
      .slice(0, 4)
      .map((x) => ({ mentor: (x?.mentor ?? x?.teacher ?? '').toString(), lesson: (x?.lesson ?? '').toString() })),
  };
  while (target.newborn.lessons.length < 4) target.newborn.lessons.push({ mentor: '', lesson: '' });

  // Nova: Burn & Flares (fixed flare list, choose 4)
  const legacyNova = target.nova && typeof target.nova === 'object' ? target.nova : {};
  const legacyFlares = Array.isArray(legacyNova.flares) ? legacyNova.flares : [];

  target.nova = {
    burn: Number(legacyNova.burn ?? 0) || 0,
    flares: NOVA_FLARES.map((f) => ({ id: f.id, checked: false })),
  };

  // Migrate legacy freeform flare slots (best-effort match by name)
  if (legacyFlares.length > 0) {
    const byId = new Map(NOVA_FLARES.map((f) => [f.id, f.id]));
    const byName = new Map(NOVA_FLARES.map((f) => [f.text.split(':')[0].trim().toLowerCase(), f.id]));
    for (const item of legacyFlares) {
      if (!item) continue;
      const checked = Boolean(item.checked);
      if (!checked) continue;

      const id = typeof item.id === 'string' ? item.id : '';
      const text = (item.text ?? '').toString();
      const name = text.split(':')[0].trim().toLowerCase();

      const resolved = byId.get(id) || byName.get(name);
      if (!resolved) continue;

      const idx = target.nova.flares.findIndex((x) => x.id === resolved);
      if (idx >= 0) target.nova.flares[idx].checked = true;
    }
  }

  // Legacy field migration
  if (target.burn != null && (target.nova.burn === 0 || target.nova.burn == null)) {
    const b = Number(target.burn);
    if (Number.isFinite(b)) target.nova.burn = b;
  }

  // Protégé: Mentor & Resources (choose 2)
  const legacyProtege = target.protege && typeof target.protege === 'object' ? target.protege : {};
  const resRaw = legacyProtege.resources;

  target.protege = {
    mentor: (legacyProtege.mentor ?? '').toString(),
    resources: [false, false, false, false, false],
  };

  if (Array.isArray(resRaw)) {
    for (let i = 0; i < 5; i += 1) target.protege.resources[i] = Boolean(resRaw[i]);
  } else if (typeof resRaw === 'string') {
    const lower = resRaw.toLowerCase();
    const hits = [
      lower.includes('hidden base'),
      lower.includes('advanced tech'),
      lower.includes('vehicle'),
      lower.includes('file') || lower.includes('intel'),
      lower.includes('teleport') || lower.includes('transport'),
    ];
    for (let i = 0; i < 5; i += 1) target.protege.resources[i] = Boolean(hits[i]);
  }

  target.reformed = { obligations: [], ...(target.reformed && typeof target.reformed === 'object' ? target.reformed : {}) };
  if (!Array.isArray(target.reformed.obligations)) target.reformed.obligations = [];
  target.reformed.obligations = target.reformed.obligations
    .map((o) => ({ villain: (o?.villain ?? '').toString(), boxes: normalizeBoxes4(o?.boxes) }))
    .filter((o) => o.villain.trim() || o.boxes.some(Boolean));

  // Nomad: Past Encounters
  const legacyNomad = target.nomad && typeof target.nomad === 'object' ? target.nomad : {};
  const pastRaw = Array.isArray(legacyNomad.pastFactions) ? legacyNomad.pastFactions : [];
  const ig = Number(legacyNomad.influenceGivenOut);
  target.nomad = {
    pastFactions: pastRaw.map((x) => (x ?? '').toString()).filter((s) => s.trim()),
    influenceGivenOut: Number.isFinite(ig) ? Math.max(0, Math.min(6, Math.floor(ig))) : 0,
  };

  // Soldier: Ongoing bonuses
  const legacySoldier = target.soldier && typeof target.soldier === 'object' ? target.soldier : {};
  target.soldier = {
    personalOngoing: Boolean(legacySoldier.personalOngoing),
    resourcesOngoing: Boolean(legacySoldier.resourcesOngoing),
  };

  // Scion: Respect Tracks
  const legacyScion = target.scion && typeof target.scion === 'object' ? target.scion : {};
  const legacyTracks = Array.isArray(legacyScion.respectTracks) ? legacyScion.respectTracks : [];
  const legacySimple = Array.isArray(legacyScion.respect) ? legacyScion.respect : [];

  const outTracks = [];
  for (let i = 0; i < SCION_RESPECT_ROLES.length; i += 1) {
    const role = SCION_RESPECT_ROLES[i];

    const t = legacyTracks.find((x) => (x?.npcRole ?? '').toString() === role) || legacyTracks[i] || null;
    const s = legacySimple.find((x) => (x?.role ?? '').toString() === role) || legacySimple[i] || null;

    const npcName = (t?.npcName ?? t?.npc ?? s?.npc ?? '').toString();
    const track = Number(t?.track ?? (s?.checked ? 4 : 0)) || 0;
    const advancement = Boolean(t?.advancement ?? s?.advancement ?? (s?.checked && track >= 4));

    outTracks.push({ npcRole: role, npcName, track: Math.max(0, Math.min(4, Math.floor(track))), advancement });
  }

  target.scion = { respectTracks: outTracks };

  target.star = { audience: [], ...(target.star && typeof target.star === 'object' ? target.star : {}) };
  target.star.audience = normalizeChecklist(target.star.audience);

  // More legacy field migrations
  if (typeof target.bullLove === 'string' && !target.bull.love) target.bull.love = target.bullLove;
  if (typeof target.bullRival === 'string' && !target.bull.rival) target.bull.rival = target.bullRival;
  if (typeof target.bullRole === 'string') {
    const r = target.bullRole.trim();
    if (r && ['Defender', 'Friend', 'Listener', 'Enabler'].includes(r) && !target.bull.roles.includes(r)) {
      target.bull.roles = [...target.bull.roles, r];
    }
  }
}

function loadStateFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state = sanitizeExternalState(parsed);
  } catch (err) {
    setStatus('Autosave data was invalid and was skipped.');
    // ignore storage corruption; user can continue
  }
}

function saveStateToStorage() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateForExport()));
    setStatus('Saved locally.');
  } catch (err) {
    setStatus('Local save failed. Export your character file as backup.');
  }
}

function safeFilename(name) {
  const base = (name || 'character').toString().trim() || 'character';
  return base.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
}

function exportCharacter() {
  const blob = new Blob([JSON.stringify(stateForExport(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFilename(state.characterName)}_masks.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function importCharacterFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const next = sanitizeExternalState(parsed);

    state = next;
    saveStateToStorage();
    renderAll();
    setStatus('Character imported successfully.');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid character file.';
    throw new Error(msg);
  }
}

function getMarkedConditionCount() {
  return Object.values(state.conditions).filter(Boolean).length;
}

function getMoveNameById(moveId) {
  if (!gameData) return moveId;
  if (gameData.basic_moves?.[moveId]?.name) return gameData.basic_moves[moveId].name;
  if (moveId === 'reject_influence') return 'Reject Influence';
  if (moveId === 'take_a_powerful_blow') return 'Take a Powerful Blow';
  return moveId;
}

function renderLabels() {
  els.labels.innerHTML = '';

  const showSoldier = state.playbook === 'the_soldier';

  for (const key of LABEL_ORDER) {
    if (key === 'soldier' && !showSoldier) continue;

    const row = document.createElement('div');
    row.className = 'labelRow';

    const name = document.createElement('div');
    name.className = 'labelName';
    name.textContent = LABEL_DISPLAY[key] ?? key;

    const input = document.createElement('input');
    input.type = 'number';
    input.min = String(LABEL_MIN);
    input.max = String(LABEL_MAX);
    input.step = '1';
    input.value = String(state.labels[key] ?? 0);
    input.addEventListener('change', () => {
      state.labels[key] = clampLabel(Number(input.value));
      input.value = String(state.labels[key]);
      saveStateToStorage();
      renderPreRoll();
    });

    row.appendChild(name);
    row.appendChild(input);
    els.labels.appendChild(row);
  }
}

function describeConditionPenalty(condKey, cond) {
  const penaltyMoves = (cond?.penalty_moves || []).map(getMoveNameById);
  const movesText = penaltyMoves.length ? penaltyMoves.join(' or ') : 'specific moves';
  const val = Number(cond?.penalty_value ?? -2);
  const valText = val < 0 ? `${val}` : `+${val}`;
  return `${valText} to ${movesText}`;
}

function renderConditions() {
  els.conditions.innerHTML = '';
  if (!gameData) return;

  const conds = gameData.system?.conditions || {};
  const order = ['afraid', 'angry', 'guilty', 'hopeless', 'insecure'];

  for (const key of order) {
    const cond = conds[key];
    const row = document.createElement('label');
    row.className = 'conditionRow';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(state.conditions[key]);
    cb.addEventListener('change', () => {
      state.conditions[key] = cb.checked;
      saveStateToStorage();
      renderPreRoll();
    });

    const txt = document.createElement('div');
    txt.className = 'conditionText';

    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = cond?.name ?? key;

    const desc = document.createElement('div');
    desc.className = 'desc';
    desc.textContent = describeConditionPenalty(key, cond);

    txt.appendChild(name);
    txt.appendChild(desc);

    row.appendChild(cb);
    row.appendChild(txt);
    els.conditions.appendChild(row);
  }
}

function renderShiftSelectors() {
  const labels = state.playbook === 'the_soldier'
    ? ['danger', 'freak', 'savior', 'superior', 'mundane', 'soldier']
    : ['danger', 'freak', 'savior', 'superior', 'mundane'];

  const fill = (sel) => {
    sel.innerHTML = '';
    for (const k of labels) {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = LABEL_DISPLAY[k] ?? k;
      sel.appendChild(o);
    }
  };

  fill(els.shiftUp);
  fill(els.shiftDown);
  if (els.shiftDown.value === els.shiftUp.value && labels.length > 1) {
    els.shiftDown.value = labels[1];
  }
}

function shiftLabel(upKey, downKey) {
  if (!upKey || !downKey || upKey === downKey) return;

  let capped = false;

  const upNow = Number(state.labels[upKey] ?? 0);
  const downNow = Number(state.labels[downKey] ?? 0);

  const upNext = upNow + 1;
  const downNext = downNow - 1;

  if (upNext > LABEL_MAX || upNext < LABEL_MIN) capped = true;
  if (downNext > LABEL_MAX || downNext < LABEL_MIN) capped = true;

  state.labels[upKey] = clampLabel(upNext);
  state.labels[downKey] = clampLabel(downNext);

  saveStateToStorage();
  renderLabels();
  renderPreRoll();

  if (capped) {
    showToast('Label capped. You must mark a Condition.');
  }
}

function renderPlaybookSelect() {
  els.playbook.innerHTML = '';
  if (!gameData) return;

  const entries = Object.entries(gameData.playbooks || {})
    .map(([id, pb]) => ({ id, name: pb?.name ?? id }))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const e of entries) {
    const o = document.createElement('option');
    o.value = e.id;
    o.textContent = e.name;
    els.playbook.appendChild(o);
  }

  if (!state.playbook || !gameData.playbooks?.[state.playbook]) {
    state.playbook = entries[0]?.id ?? '';
  }
  els.playbook.value = state.playbook;

  const pbName = gameData.playbooks?.[state.playbook]?.name ?? state.playbook;

  if (els.playbookCreateDisplay) {
    els.playbookCreateDisplay.textContent = pbName;
  }

  if (els.playbookDisplay) {
    els.playbookDisplay.textContent = pbName;
  }

  renderPlaybookPdfLinks();
}

function renderPlaybookPdfLinks() {
  const fileName = PLAYBOOK_PDF_BY_ID[state.playbook] || null;
  const href = fileName ? `playbooks/${fileName}` : '';
  const pbName = gameData?.playbooks?.[state.playbook]?.name || 'this playbook';
  const links = [els.playbookPdfSelectLink, els.playbookPdfCreateLink, els.playbookPdfPlayLink];

  for (const link of links) {
    if (!link) continue;
    if (!href) {
      link.hidden = true;
      link.removeAttribute('href');
      continue;
    }

    link.hidden = false;
    link.href = href;
    link.setAttribute('aria-label', `Open ${pbName} playbook PDF in a new tab`);
  }
}

function renderPotentialTrack() {
  if (!els.potentialTrack) return;

  const arr = Array.isArray(state.potentialTrack) ? state.potentialTrack : [];
  const boxes = [];
  for (let i = 0; i < POTENTIAL_BOXES; i += 1) boxes.push(Boolean(arr[i]));

  const marked = boxes.filter(Boolean).length;

  els.potentialTrack.innerHTML = '';

  for (let i = 0; i < POTENTIAL_BOXES; i += 1) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = boxes[i];
    cb.addEventListener('change', () => {
      const next = [...boxes];
      next[i] = cb.checked;
      state.potentialTrack = next;
      saveStateToStorage();
      renderPotentialTrack();
      renderAdvancements();
    });

    const txt = document.createElement('div');
    txt.className = 'name';
    txt.textContent = `Potential ${i + 1}`;

    row.appendChild(cb);
    row.appendChild(txt);
    els.potentialTrack.appendChild(row);
  }

  if (els.potentialHint) {
    els.potentialHint.innerHTML = '';

    const msg = document.createElement('div');
    msg.textContent = marked >= POTENTIAL_BOXES
      ? 'Potential track is full. Choose an advancement.'
      : `${marked}/${POTENTIAL_BOXES} marked. (On a miss, mark potential.)`;

    els.potentialHint.appendChild(msg);

    if (marked >= POTENTIAL_BOXES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn secondary';
      btn.style.marginTop = '8px';
      btn.textContent = 'Clear Potential (after advancing)';
      btn.addEventListener('click', () => {
        state.potentialTrack = [false, false, false, false, false];
        saveStateToStorage();
        renderPotentialTrack();
        renderAdvancements();
      });
      els.potentialHint.appendChild(btn);
    }
  }
}

function renderAdvancements() {
  if (!els.advancements) return;

  const adv = state.advancements && typeof state.advancements === 'object' ? state.advancements : { standard: [], adult: [] };
  const std = Array.isArray(adv.standard) ? adv.standard : [];
  const adult = Array.isArray(adv.adult) ? adv.adult : [];

  const stdBoxes = [];
  for (let i = 0; i < STANDARD_ADVANCEMENTS.length; i += 1) stdBoxes.push(Boolean(std[i]));

  const adultBoxes = [];
  for (let i = 0; i < ADULT_ADVANCEMENTS.length; i += 1) adultBoxes.push(Boolean(adult[i]));

  const stdCount = stdBoxes.filter(Boolean).length;

  els.advancements.innerHTML = '';

  const makeHeader = (text) => {
    const h = document.createElement('div');
    h.className = 'muted';
    h.style.fontWeight = '800';
    h.style.marginTop = '6px';
    h.textContent = text;
    return h;
  };

  els.advancements.appendChild(makeHeader(`Standard (${stdCount}/5 before Adult)`));

  for (let i = 0; i < STANDARD_ADVANCEMENTS.length; i += 1) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = stdBoxes[i];
    cb.addEventListener('change', () => {
      const nextStd = [...stdBoxes];
      nextStd[i] = cb.checked;
      state.advancements = { ...adv, standard: nextStd, adult: adultBoxes };
      saveStateToStorage();
      renderAdvancements();
    });

    const txt = document.createElement('div');
    txt.className = 'desc';
    txt.textContent = STANDARD_ADVANCEMENTS[i];

    row.appendChild(cb);
    row.appendChild(txt);
    els.advancements.appendChild(row);
  }

  els.advancements.appendChild(makeHeader('Adult (after 5 standard advancements)'));

  const adultLocked = stdCount < 5;
  for (let i = 0; i < ADULT_ADVANCEMENTS.length; i += 1) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = adultBoxes[i];
    cb.disabled = adultLocked;
    cb.addEventListener('change', () => {
      if (adultLocked) return;
      const nextAdult = [...adultBoxes];
      nextAdult[i] = cb.checked;
      state.advancements = { ...adv, standard: stdBoxes, adult: nextAdult };
      saveStateToStorage();
      renderAdvancements();
    });

    const txt = document.createElement('div');
    txt.className = 'desc';
    txt.textContent = ADULT_ADVANCEMENTS[i];

    row.appendChild(cb);
    row.appendChild(txt);
    els.advancements.appendChild(row);
  }

  if (adultLocked) {
    const hint = document.createElement('div');
    hint.className = 'hint';
    hint.textContent = 'Adult advancements unlock after you take 5 standard advancements.';
    els.advancements.appendChild(hint);
  }

  const pbId = state.playbook;
  const extra = state.advancementsExtraByPlaybook && typeof state.advancementsExtraByPlaybook === 'object'
    ? state.advancementsExtraByPlaybook[pbId]
    : null;

  const extraList = Array.isArray(extra) ? extra : [];
  if (extraList.length) {
    els.advancements.appendChild(makeHeader('Playbook-specific'));

    for (let i = 0; i < extraList.length; i += 1) {
      const item = extraList[i];
      const text = (item?.text ?? '').toString();
      if (!text.trim()) continue;

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(item?.checked);
      cb.addEventListener('change', () => {
        const curObj = state.advancementsExtraByPlaybook && typeof state.advancementsExtraByPlaybook === 'object'
          ? state.advancementsExtraByPlaybook
          : {};
        const cur = Array.isArray(curObj[pbId]) ? curObj[pbId] : [];
        const next = cur.map((x, idx) => (idx === i ? { ...x, checked: cb.checked } : x));
        state.advancementsExtraByPlaybook = { ...curObj, [pbId]: next };
        saveStateToStorage();
        renderAdvancements();
      });

      const txt = document.createElement('div');
      txt.className = 'desc';
      txt.textContent = text;

      row.appendChild(cb);
      row.appendChild(txt);
      els.advancements.appendChild(row);
    }
  }
}

function renderPlaybookEdgeArea() {
  const pb = gameData?.playbooks?.[state.playbook];
  if (!pb) {
    els.playbookEdgeArea.innerHTML = '<div class="muted">No playbook loaded.</div>';
    return;
  }

  ensurePlaybookDataDefaults(state);

  const wrap = document.createElement('div');

  const addHeading = (text) => {
    const h = document.createElement('div');
    h.style.marginTop = '10px';
    h.style.fontWeight = '800';
    h.style.fontSize = '12px';
    h.style.color = '#d8deea';
    h.textContent = text;
    wrap.appendChild(h);
  };

  const addHint = (text) => {
    const d = document.createElement('div');
    d.className = 'muted';
    d.style.marginTop = '6px';
    d.textContent = text;
    wrap.appendChild(d);
  };

  const addTextInput = (labelText, value, onChange) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.style.marginTop = '10px';

    const s = document.createElement('span');
    s.textContent = labelText;

    const input = document.createElement('input');
    input.type = 'text';
    input.value = (value ?? '').toString();
    input.addEventListener('change', () => onChange(input.value));

    row.appendChild(s);
    row.appendChild(input);
    wrap.appendChild(row);
    return input;
  };

  const addNumberInput = (labelText, value, onChange) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.style.marginTop = '10px';

    const s = document.createElement('span');
    s.textContent = labelText;

    const input = document.createElement('input');
    input.type = 'number';
    input.step = '1';
    input.value = String(Number(value ?? 0) || 0);
    input.addEventListener('change', () => onChange(Number(input.value) || 0));

    row.appendChild(s);
    row.appendChild(input);
    wrap.appendChild(row);
    return input;
  };

  const addTextarea = (labelText, value, onChange) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.style.marginTop = '10px';

    const s = document.createElement('span');
    s.textContent = labelText;

    const ta = document.createElement('textarea');
    ta.rows = 4;
    ta.value = (value ?? '').toString();
    ta.addEventListener('change', () => onChange(ta.value));

    row.appendChild(s);
    row.appendChild(ta);
    wrap.appendChild(row);
    return ta;
  };

  const addSelect = (labelText, options, value, onChange) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.style.marginTop = '10px';

    const s = document.createElement('span');
    s.textContent = labelText;

    const sel = document.createElement('select');
    for (const opt of options) {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      sel.appendChild(o);
    }
    sel.value = value;
    sel.addEventListener('change', () => onChange(sel.value));

    row.appendChild(s);
    row.appendChild(sel);
    wrap.appendChild(row);
    return sel;
  };

  const renderChecklistEditor = (heading, arr, setArr, placeholder) => {
    addHeading(heading);

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < arr.length; i += 1) {
      const item = arr[i];
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(item.checked);

      const box = document.createElement('div');

      const input = document.createElement('input');
      input.type = 'text';
      input.value = (item.text ?? '').toString();

      cb.addEventListener('change', () => {
        const next = [...arr];
        next[i] = { ...next[i], checked: cb.checked };
        setArr(next);
      });

      input.addEventListener('change', () => {
        const next = [...arr];
        next[i] = { ...next[i], text: input.value };
        setArr(next);
      });

      const remove = document.createElement('button');
      remove.className = 'btn secondary';
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        const next = arr.filter((_, idx) => idx !== i);
        setArr(next);
        renderPlaybookEdgeArea();
      });

      box.appendChild(input);
      box.appendChild(remove);

      row.appendChild(cb);
      row.appendChild(box);
      list.appendChild(row);
    }

    const addRow = document.createElement('div');
    addRow.className = 'rollBox';
    addRow.style.marginTop = '8px';

    const addInput = document.createElement('input');
    addInput.type = 'text';
    addInput.placeholder = placeholder;

    const addBtn = document.createElement('button');
    addBtn.className = 'btn secondary';
    addBtn.type = 'button';
    addBtn.textContent = 'Add';
    addBtn.addEventListener('click', () => {
      const text = addInput.value.trim();
      if (!text) return;
      setArr([...arr, { text, checked: false }]);
      addInput.value = '';
      renderPlaybookEdgeArea();
    });

    addRow.appendChild(addInput);
    addRow.appendChild(addBtn);

    wrap.appendChild(list);
    wrap.appendChild(addRow);
  };

  const renderStringListEditor = (heading, arr, setArr, placeholder, opts = {}) => {
    const minItems = Math.max(0, Number(opts.minItems ?? 0) || 0);
    const maxItems = Math.max(minItems, Number(opts.maxItems ?? 999) || 999);
    const itemName = (opts.itemName ?? 'Item').toString();

    addHeading(heading);
    if (opts.hint) addHint(opts.hint);

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    const safeArr = Array.isArray(arr) ? arr : [];

    for (let i = 0; i < safeArr.length; i += 1) {
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = `${itemName} ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const input = document.createElement('input');
      input.type = 'text';
      input.value = (safeArr[i] ?? '').toString();
      input.addEventListener('change', () => {
        const next = [...safeArr];
        next[i] = input.value;
        setArr(next);
      });

      const remove = document.createElement('button');
      remove.className = 'btn secondary';
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.disabled = safeArr.length <= minItems;
      remove.addEventListener('click', () => {
        if (safeArr.length <= minItems) return;
        setArr(safeArr.filter((_, idx) => idx !== i));
        renderPlaybookEdgeArea();
      });

      right.appendChild(input);
      right.appendChild(remove);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    const addRow = document.createElement('div');
    addRow.className = 'rollBox';
    addRow.style.marginTop = '8px';

    const addInput = document.createElement('input');
    addInput.type = 'text';
    addInput.placeholder = placeholder;

    const addBtn = document.createElement('button');
    addBtn.className = 'btn secondary';
    addBtn.type = 'button';
    addBtn.textContent = 'Add';
    addBtn.disabled = safeArr.length >= maxItems;
    addBtn.addEventListener('click', () => {
      if (safeArr.length >= maxItems) return;
      const text = addInput.value.trim();
      if (!text) return;
      setArr([...safeArr, text]);
      addInput.value = '';
      renderPlaybookEdgeArea();
    });

    addRow.appendChild(addInput);
    addRow.appendChild(addBtn);

    wrap.appendChild(list);
    wrap.appendChild(addRow);
  };

  const renderObligationsEditor = (heading, arr, setArr) => {
    addHeading(heading);

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    const renderBoxes = (boxes, onChange) => {
      const boxRow = document.createElement('div');
      boxRow.style.display = 'flex';
      boxRow.style.gap = '10px';
      boxRow.style.alignItems = 'center';
      for (let j = 0; j < 4; j += 1) {
        const lab = document.createElement('label');
        lab.style.display = 'flex';
        lab.style.gap = '6px';
        lab.style.alignItems = 'center';
        lab.className = 'muted';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(boxes[j]);
        cb.addEventListener('change', () => {
          const nextBoxes = [...boxes];
          nextBoxes[j] = cb.checked;
          onChange(nextBoxes);
        });

        const t = document.createElement('span');
        t.textContent = `Owed ${j + 1}`;

        lab.appendChild(cb);
        lab.appendChild(t);
        boxRow.appendChild(lab);
      }
      return boxRow;
    };

    for (let i = 0; i < arr.length; i += 1) {
      const item = arr[i];
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.style.display = 'grid';
      left.style.gap = '8px';

      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.placeholder = 'Villain / contact name';
      nameInput.value = (item.villain ?? '').toString();
      nameInput.addEventListener('change', () => {
        const next = [...arr];
        next[i] = { ...next[i], villain: nameInput.value };
        setArr(next);
      });

      const boxes = renderBoxes(item.boxes ?? [false, false, false, false], (nextBoxes) => {
        const next = [...arr];
        next[i] = { ...next[i], boxes: nextBoxes };
        setArr(next);
      });

      const remove = document.createElement('button');
      remove.className = 'btn secondary';
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        const next = arr.filter((_, idx) => idx !== i);
        setArr(next);
      });

      left.appendChild(nameInput);
      left.appendChild(boxes);
      left.appendChild(remove);

      const spacer = document.createElement('div');
      spacer.className = 'muted';
      spacer.textContent = 'Obligation';

      row.appendChild(spacer);
      row.appendChild(left);
      list.appendChild(row);
    }

    const addBtn = document.createElement('button');
    addBtn.className = 'btn secondary';
    addBtn.type = 'button';
    addBtn.textContent = 'Add obligation';
    addBtn.addEventListener('click', () => {
      setArr([...arr, { villain: '', boxes: [false, false, false, false] }]);
    });

    wrap.appendChild(list);
    wrap.appendChild(addBtn);
  };

  // Character creation: +1 to any label (most playbooks)
  if (pb?.base_labels?.choice_add_one_to_any) {
    const needsAddOne = state.creation.playbookId !== state.playbook || !state.creation.addOneDone;
    if (needsAddOne) {
      addHeading('Character Creation');
      addHint('Choose one label to add +1.');

      const labels = ['danger', 'freak', 'savior', 'superior', 'mundane'];

      const sel = document.createElement('select');
      for (const k of labels) {
        const o = document.createElement('option');
        o.value = k;
        o.textContent = LABEL_DISPLAY[k] ?? k;
        sel.appendChild(o);
      }
      sel.value = labels.includes(state.creation.addOneLabel) ? state.creation.addOneLabel : labels[0];
      sel.addEventListener('change', () => {
        state.creation.addOneLabel = sel.value;
        saveStateToStorage();
      });

      const btn = document.createElement('button');
      btn.className = 'btn secondary';
      btn.type = 'button';
      btn.textContent = 'Apply +1';
      btn.addEventListener('click', () => {
        const k = sel.value;
        const before = Number(state.labels[k] ?? 0);
        state.labels[k] = clampLabel(before + 1);
        saveStateToStorage();
        renderLabels();
        renderPreRoll();

        state.creation.playbookId = state.playbook;
        state.creation.addOneDone = true;
        saveStateToStorage();
        renderPlaybookEdgeArea();

        if (before + 1 !== state.labels[k]) {
          showToast('Label capped. You must mark a Condition.');
        }
      });

      const row = document.createElement('div');
      row.className = 'rollBox';
      row.style.marginTop = '8px';
      row.appendChild(sel);
      row.appendChild(btn);
      wrap.appendChild(row);
    }
  }

  // Joined initialization override
  if (state.playbook === 'the_joined') {
    addHeading('The Joined');
    addHint('Initialization: copy your other half’s Labels, then shift one up and one down.');

    addTextInput('Other Half', state.joined.otherHalf, (v) => {
      state.joined.otherHalf = v;
      saveStateToStorage();
    });

    addSelect(
      'Influence (trust)',
      [
        { value: 'more', label: 'More trusting' },
        { value: 'less', label: 'Less trusting' },
      ],
      state.joined.influence,
      (v) => {
        state.joined.influence = v === 'less' ? 'less' : 'more';
        saveStateToStorage();
      },
    );

    const importRow = document.createElement('div');
    importRow.className = 'rollBox';
    importRow.style.marginTop = '10px';

    const file = document.createElement('input');
    file.type = 'file';
    file.accept = 'application/json,.json';

    const btn = document.createElement('button');
    btn.className = 'btn secondary';
    btn.type = 'button';
    btn.textContent = 'Import Partner Labels';

    btn.addEventListener('click', () => file.click());

    file.addEventListener('change', async () => {
      const f = file.files?.[0];
      file.value = '';
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        const labels = parsed?.labels;
        if (!labels || typeof labels !== 'object') throw new Error('Partner file missing labels');

        for (const k of ['danger', 'freak', 'savior', 'superior', 'mundane', 'soldier']) {
          if (k in state.labels && k in labels) state.labels[k] = clampLabel(Number(labels[k]));
        }

        state.joined.copiedPartner = true;
        state.joined.shifted = false;
        saveStateToStorage();
        renderLabels();
        renderPreRoll();
        renderPlaybookEdgeArea();
      } catch (e) {
        showToast(`Could not import partner: ${e?.message || 'unknown error'}`);
      }
    });

    importRow.appendChild(btn);
    importRow.appendChild(file);
    wrap.appendChild(importRow);

    if (state.joined.copiedPartner) {
      addHint('Now choose one label to shift up and one to shift down.');

      const labels = ['danger', 'freak', 'savior', 'superior', 'mundane'];
      const up = document.createElement('select');
      const down = document.createElement('select');
      for (const k of labels) {
        const o1 = document.createElement('option');
        o1.value = k;
        o1.textContent = LABEL_DISPLAY[k] ?? k;
        up.appendChild(o1);

        const o2 = document.createElement('option');
        o2.value = k;
        o2.textContent = LABEL_DISPLAY[k] ?? k;
        down.appendChild(o2);
      }
      up.value = labels[0];
      down.value = labels[1];

      const apply = document.createElement('button');
      apply.className = 'btn secondary';
      apply.type = 'button';
      apply.textContent = 'Apply Joined Shift';
      apply.addEventListener('click', () => {
        if (up.value === down.value) {
          showToast('Choose different labels for up/down.');
          return;
        }
        shiftLabel(up.value, down.value);
        state.joined.shifted = true;
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const row = document.createElement('div');
      row.className = 'rollBox';
      row.style.marginTop = '8px';
      row.appendChild(up);
      row.appendChild(down);
      row.appendChild(apply);
      wrap.appendChild(row);

      if (state.joined.shifted) {
        addHint('Joined initialization complete.');
      }
    }
  }

  // Trackers and inputs by playbook
  if (state.playbook === 'the_beacon') {
    addHeading('Drives');
    addHint('Choose four drives to mark at the start of play. When you fulfill a marked drive, strike it out and choose one: mark potential, clear a condition, or take Influence over someone involved.');

    ensurePlaybookDataDefaults(state);

    const active = Array.isArray(state.beacon.activeDriveIds) ? state.beacon.activeDriveIds : [];
    const struck = new Set(Array.isArray(state.beacon.struckDriveIds) ? state.beacon.struckDriveIds : []);
    const total = BEACON_DRIVES.length;

    const rewardRow = document.createElement('label');
    rewardRow.className = 'field';
    rewardRow.style.marginTop = '10px';

    const rewardLabel = document.createElement('span');
    rewardLabel.textContent = 'When you strike a drive, remind me:';

    const rewardSel = document.createElement('select');
    for (const opt of [
      { value: 'potential', label: 'Mark potential' },
      { value: 'clear_condition', label: 'Clear a condition' },
      { value: 'take_influence', label: 'Take Influence over someone involved' },
    ]) {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      rewardSel.appendChild(o);
    }
    rewardSel.value = state.beacon.strikeReward;
    rewardSel.addEventListener('change', () => {
      state.beacon.strikeReward = rewardSel.value;
      saveStateToStorage();
    });

    rewardRow.appendChild(rewardLabel);
    rewardRow.appendChild(rewardSel);
    wrap.appendChild(rewardRow);

    const activeBlock = document.createElement('div');
    activeBlock.className = 'driveBlock';
    activeBlock.style.marginTop = '10px';

    const activeTitle = document.createElement('div');
    activeTitle.className = 'driveTitle';
    activeTitle.textContent = `Active drives (${active.length}/4)`;
    activeBlock.appendChild(activeTitle);

    const activeList = document.createElement('div');
    activeList.className = 'driveList';

    const maybeClearCondition = () => {
      const marked = Object.entries(state.conditions).filter(([, v]) => Boolean(v));
      if (marked.length === 0) {
        showToast('No conditions are currently marked.');
        return;
      }
      const names = marked.map(([k]) => (gameData?.system?.conditions?.[k]?.name ?? k));
      const picked = window.prompt(`Clear which condition?\n\n${names.join('\n')}`, names[0]);
      if (!picked) return;
      const entry = marked.find(([k]) => (gameData?.system?.conditions?.[k]?.name ?? k) === picked) || marked.find(([k]) => k === picked);
      if (!entry) return;
      state.conditions[entry[0]] = false;
      saveStateToStorage();
      renderConditions();
      renderPreRoll();
    };

    const strikeDrive = (id) => {
      if (!active.includes(id)) return;
      state.beacon.activeDriveIds = active.filter((x) => x !== id);
      if (!struck.has(id)) state.beacon.struckDriveIds = [...state.beacon.struckDriveIds, id];
      saveStateToStorage();
      renderPlaybookEdgeArea();

      if (state.beacon.strikeReward === 'clear_condition') {
        maybeClearCondition();
      } else if (state.beacon.strikeReward === 'potential') {
        showToast('Drive struck out. Reminder: mark potential.');
      } else {
        showToast('Drive struck out. Reminder: take Influence over someone involved.');
      }

      if ((state.beacon.struckDriveIds || []).length >= total) {
        showToast('All Beacon drives are struck out. Change playbooks, retire from the life, or become a paragon of the city.');
      }
    };

    if (active.length === 0) {
      const d = document.createElement('div');
      d.className = 'muted';
      d.textContent = struck.size > 0 ? 'All currently marked drives are struck out. Choose and mark four new drives.' : 'Mark four drives to start.';
      activeList.appendChild(d);
    } else {
      for (const id of active) {
        const drive = BEACON_DRIVES.find((x) => x.id === id);
        const row = document.createElement('div');
        row.className = 'driveRow';

        const text = document.createElement('div');
        text.className = 'driveText';
        text.textContent = drive?.text ?? id;

        const btn = document.createElement('button');
        btn.className = 'btn secondary driveStrike';
        btn.type = 'button';
        btn.textContent = 'Strike';
        btn.addEventListener('click', () => strikeDrive(id));

        row.appendChild(text);
        row.appendChild(btn);
        activeList.appendChild(row);
      }
    }

    activeBlock.appendChild(activeList);
    wrap.appendChild(activeBlock);

    const remaining = total - struck.size;
    const status = document.createElement('div');
    status.className = 'muted';
    status.style.marginTop = '8px';
    status.textContent = struck.size >= total ? 'All drives struck out.' : `${remaining} drives remaining unstruck.`;
    wrap.appendChild(status);

    const allDetails = document.createElement('details');
    allDetails.open = document.body.dataset.view === 'create';
    allDetails.style.marginTop = '10px';

    const allSummary = document.createElement('summary');
    allSummary.textContent = 'All drives';
    allDetails.appendChild(allSummary);

    const allWrap = document.createElement('div');
    allWrap.className = 'driveList';

    for (const drive of BEACON_DRIVES) {
      const row = document.createElement('label');
      row.className = 'drivePickRow';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = active.includes(drive.id);

      const isStruck = struck.has(drive.id);
      const atLimit = active.length >= 4 && !cb.checked;

      cb.disabled = isStruck || atLimit;
      cb.addEventListener('change', () => {
        const cur = Array.isArray(state.beacon.activeDriveIds) ? state.beacon.activeDriveIds : [];
        const next = cb.checked ? [...cur, drive.id] : cur.filter((id) => id !== drive.id);
        state.beacon.activeDriveIds = Array.from(new Set(next)).slice(0, 4);
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const text = document.createElement('span');
      text.textContent = drive.text;
      if (isStruck) row.classList.add('driveStruck');

      row.appendChild(cb);
      row.appendChild(text);
      allWrap.appendChild(row);
    }

    allDetails.appendChild(allWrap);
    wrap.appendChild(allDetails);
  }

  if (state.playbook === 'the_brain') {
    addHeading('Your Shame');
    addHint('Whenever you are confronted with your shame, either mark a condition or shift Superior down and Danger up.');
    addHint('End of session: if you took steps to make amends, mark potential. If not, give Influence to a teammate.');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    const groupName = 'brainShameType';
    for (const opt of BRAIN_SHAME_OPTIONS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const rb = document.createElement('input');
      rb.type = 'radio';
      rb.name = groupName;
      rb.value = opt;
      rb.checked = state.brain.shameType === opt;
      rb.addEventListener('change', () => {
        if (!rb.checked) return;
        state.brain.shameType = opt;
        saveStateToStorage();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = opt;
      block.appendChild(name);

      row.appendChild(rb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const amendsRow = document.createElement('label');
    amendsRow.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(state.brain.amendsMade);
    cb.addEventListener('change', () => {
      state.brain.amendsMade = cb.checked;
      saveStateToStorage();
    });

    const block = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = 'Amends made this session';
    const desc = document.createElement('div');
    desc.className = 'desc';
    desc.textContent = 'Did you take steps to make amends for your shame?';
    block.appendChild(name);
    block.appendChild(desc);

    amendsRow.appendChild(cb);
    amendsRow.appendChild(block);
    wrap.appendChild(amendsRow);
  }

  if (state.playbook === 'the_bull') {
    addHeading("The Bull's Heart");
    addHint('You always have exactly one Love and one Rival. Take +1 ongoing to any action that impresses your Love or frustrates your Rival.');

    addTextInput('Love', state.bull.love, (v) => {
      state.bull.love = v;
      saveStateToStorage();
    });

    addTextInput('Rival', state.bull.rival, (v) => {
      state.bull.rival = v;
      saveStateToStorage();
    });

    addHeading('Roles');
    addHint('Select the roles you have for your Love/Rival. (You start with one; some advancements can add more.)');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    const roles = [
      {
        key: 'Defender',
        name: 'Defender',
        desc: 'When you leap to defend your Love or Rival in battle, roll +Danger instead of +Savior to defend them.',
      },
      {
        key: 'Friend',
        name: 'Friend',
        desc: 'When you comfort or support your Love or Rival, mark potential on a hit. When they comfort or support you, mark potential when they roll a hit.',
      },
      {
        key: 'Listener',
        name: 'Listener',
        desc: 'When you pierce the mask of your Love or Rival, you can trade questions to ask an additional question, even on a miss.',
      },
      {
        key: 'Enabler',
        name: 'Enabler',
        desc: 'When you provoke your Love or Rival to rash or poorly thought out action, roll +Danger.',
      },
    ];

    for (const r of roles) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Array.isArray(state.bull.roles) && state.bull.roles.includes(r.key);
      cb.addEventListener('change', () => {
        const cur = Array.isArray(state.bull.roles) ? state.bull.roles : [];
        if (!cb.checked && cur.length <= 1) {
          cb.checked = true;
          return;
        }
        const next = cb.checked ? [...cur, r.key] : cur.filter((x) => x !== r.key);
        state.bull.roles = Array.from(new Set(next));
        saveStateToStorage();
        renderPlaybookEdgeArea();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = r.name;
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = r.desc;
      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    if (Array.isArray(state.bull.roles) && state.bull.roles.includes('Friend')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn secondary';
      btn.style.marginTop = '10px';
      btn.textContent = 'Love/Rival comforted you on a hit → Mark potential';
      btn.addEventListener('click', () => {
        markPotential();
        renderPlaybookEdgeArea();
      });
      wrap.appendChild(btn);
    }
  }

  if (state.playbook === 'the_doomed') {
    addHeading('Nemesis & Doom');
    addTextInput('Nemesis', state.doomed.nemesis, (v) => {
      state.doomed.nemesis = v;
      saveStateToStorage();
    });

    addHeading('Doom Track');
    addHint('When you bring your doom closer, mark a box. When your track fills, clear it and take a Doomsign.');

    const track = document.createElement('div');
    track.style.display = 'flex';
    track.style.gap = '10px';
    track.style.flexWrap = 'wrap';
    track.style.marginTop = '8px';

    for (let i = 0; i < 5; i += 1) {
      const lab = document.createElement('label');
      lab.style.display = 'flex';
      lab.style.gap = '6px';
      lab.style.alignItems = 'center';
      lab.className = 'muted';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.doomed.doomTrack[i]);
      cb.addEventListener('change', () => {
        state.doomed.doomTrack[i] = cb.checked;
        saveStateToStorage();
      });

      const t = document.createElement('span');
      t.textContent = `Doom ${i + 1}`;

      lab.appendChild(cb);
      lab.appendChild(t);
      track.appendChild(lab);
    }

    wrap.appendChild(track);

    const clear = document.createElement('button');
    clear.className = 'btn secondary';
    clear.type = 'button';
    clear.style.marginTop = '8px';
    clear.textContent = 'Clear Doom track';
    clear.addEventListener('click', () => {
      state.doomed.doomTrack = [false, false, false, false, false];
      saveStateToStorage();
      renderPlaybookEdgeArea();
    });
    wrap.appendChild(clear);

    addHeading('Doomsigns');

    const doomsignsList = document.createElement('div');
    doomsignsList.className = 'movesChecklist';
    doomsignsList.style.marginTop = '8px';

    for (const sign of DOOMED_DOOMSIGNS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.doomed.doomsigns?.[sign.key]);
      cb.addEventListener('change', () => {
        state.doomed.doomsigns = { ...(state.doomed.doomsigns || {}), [sign.key]: cb.checked };
        saveStateToStorage();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = sign.label;
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = sign.rulesText;
      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      doomsignsList.appendChild(row);
    }

    wrap.appendChild(doomsignsList);

    renderStringListEditor(
      'Custom Doomsigns',
      state.doomed.doomsigns?.custom || [],
      (next) => {
        state.doomed.doomsigns = { ...(state.doomed.doomsigns || {}), custom: next };
        saveStateToStorage();
      },
      'Add a custom Doomsign...',
      { itemName: 'Doomsign' },
    );

    addHeading('Sanctuary');
    addHint('Choose 3 features and 2 downsides.');

    addHeading('Features');
    for (let i = 0; i < 3; i += 1) {
      addTextInput(`Feature ${i + 1}`, state.doomed.sanctuary.features[i], (v) => {
        const next = [...state.doomed.sanctuary.features];
        next[i] = v;
        state.doomed.sanctuary.features = next;
        saveStateToStorage();
      });
    }

    addHeading('Downsides');
    for (let i = 0; i < 2; i += 1) {
      addTextInput(`Downside ${i + 1}`, state.doomed.sanctuary.downsides[i], (v) => {
        const next = [...state.doomed.sanctuary.downsides];
        next[i] = v;
        state.doomed.sanctuary.downsides = next;
        saveStateToStorage();
      });
    }

    addTextarea('Notes (optional)', state.doomed.sanctuary.notes, (v) => {
      state.doomed.sanctuary.notes = v;
      saveStateToStorage();
    });
  }

  if (state.playbook === 'the_harbinger') {
    addHeading('Connecting the Dots');
    addHint('Connect characters in the present to the catastrophic roles they play in your broken future.');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < 4; i += 1) {
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = `Connection ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const name = document.createElement('input');
      name.type = 'text';
      name.placeholder = 'Name (present)';
      name.value = (state.harbinger.connections[i]?.name ?? '').toString();

      const role = document.createElement('input');
      role.type = 'text';
      role.placeholder = 'Future role';
      role.value = (state.harbinger.connections[i]?.futureRole ?? '').toString();

      name.addEventListener('change', () => {
        const next = [...state.harbinger.connections];
        next[i] = { ...next[i], name: name.value };
        state.harbinger.connections = next;
        saveStateToStorage();
      });

      role.addEventListener('change', () => {
        const next = [...state.harbinger.connections];
        next[i] = { ...next[i], futureRole: role.value };
        state.harbinger.connections = next;
        saveStateToStorage();
      });

      right.appendChild(name);
      right.appendChild(role);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const hasStudies = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('twenty_first_century_studies');
    if (hasStudies) {
      addHeading('21st century studies');
      addHint('Toggle on when acting on answers from your future knowledge to take +1 ongoing.');

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.harbinger.futureStudiesActive);
      cb.addEventListener('change', () => {
        state.harbinger.futureStudiesActive = cb.checked;
        saveStateToStorage();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = 'Acting on “future knows” answers (+1 ongoing)';
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = 'Turn off when it no longer applies.';

      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      wrap.appendChild(row);
    }
  }

  if (state.playbook === 'the_innocent') {
    addHeading('Your Future Self');
    addTextInput('Future Self', state.innocent.futureSelf, (v) => {
      state.innocent.futureSelf = v;
      saveStateToStorage();
    });
  }

  if (state.playbook === 'the_janus') {
    addHeading('Janus');
    addTextInput('Secret Identity', state.janus.secretIdentity, (v) => {
      state.janus.secretIdentity = v;
      saveStateToStorage();
    });

    addHeading('Obligations');
    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < 3; i += 1) {
      const item = state.janus.obligations[i];
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const title = document.createElement('div');
      title.className = 'muted';
      title.textContent = `Obligation ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.placeholder = 'Name / responsibility';
      nameInput.value = (item.name ?? '').toString();
      nameInput.addEventListener('change', () => {
        state.janus.obligations[i].name = nameInput.value;
        saveStateToStorage();
      });

      const boxRow = document.createElement('div');
      boxRow.style.display = 'flex';
      boxRow.style.gap = '10px';
      boxRow.style.alignItems = 'center';

      for (let j = 0; j < 4; j += 1) {
        const lab = document.createElement('label');
        lab.style.display = 'flex';
        lab.style.gap = '6px';
        lab.style.alignItems = 'center';
        lab.className = 'muted';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(item.boxes[j]);
        cb.addEventListener('change', () => {
          state.janus.obligations[i].boxes[j] = cb.checked;
          saveStateToStorage();
        });

        const t = document.createElement('span');
        t.textContent = `Box ${j + 1}`;

        lab.appendChild(cb);
        lab.appendChild(t);
        boxRow.appendChild(lab);
      }

      right.appendChild(nameInput);
      right.appendChild(boxRow);

      row.appendChild(title);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    if (Array.isArray(state.selectedMoves) && state.selectedMoves.includes('game_face')) {
      addHeading('Game face');
      addHint('When you commit yourself to save someone or defeat a villain, mark a condition to take +1 ongoing while pursuing that goal.');

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.janus.gameFaceActive);
      cb.addEventListener('change', () => {
        state.janus.gameFaceActive = cb.checked;
        saveStateToStorage();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = 'Game face active (+1 ongoing)';
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = 'Toggle off when you stop pursuing the goal.';

      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      wrap.appendChild(row);
    }
  }

  if (state.playbook === 'the_legacy') {
    addHeading('The Legacy Track');
    addHint('Name the different members of your legacy (at least two, up to four).');

    addTextInput('Legacy name (optional)', state.legacy.name, (v) => {
      state.legacy.name = v;
      saveStateToStorage();
    });

    renderStringListEditor(
      'Legacy members',
      state.legacy.members,
      (next) => {
        state.legacy.members = next;
        saveStateToStorage();
      },
      'Add legacy member...',
      { minItems: 2, maxItems: 4, itemName: 'Member' },
    );
  }

  if (state.playbook === 'the_newborn') {
    addHeading('Lessons');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < 4; i += 1) {
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = `Lesson ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const mentor = document.createElement('input');
      mentor.type = 'text';
      mentor.placeholder = 'Who taught you?';
      mentor.value = (state.newborn.lessons[i]?.mentor ?? '').toString();

      const lesson = document.createElement('input');
      lesson.type = 'text';
      lesson.placeholder = 'What did they teach you?';
      lesson.value = (state.newborn.lessons[i]?.lesson ?? '').toString();

      mentor.addEventListener('change', () => {
        const next = [...state.newborn.lessons];
        next[i] = { ...next[i], mentor: mentor.value };
        state.newborn.lessons = next;
        saveStateToStorage();
      });

      lesson.addEventListener('change', () => {
        const next = [...state.newborn.lessons];
        next[i] = { ...next[i], lesson: lesson.value };
        state.newborn.lessons = next;
        saveStateToStorage();
      });

      right.appendChild(mentor);
      right.appendChild(lesson);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);
  }

  if (state.playbook === 'the_nova') {
    addHeading('Nova');

    // Burn with +/- controls
    const burnRow = document.createElement('div');
    burnRow.className = 'rollBox';
    burnRow.style.marginTop = '10px';

    const burnLabel = document.createElement('div');
    burnLabel.className = 'muted';
    burnLabel.textContent = 'Burn';

    const dec = document.createElement('button');
    dec.className = 'btn secondary';
    dec.type = 'button';
    dec.textContent = '−';

    const inc = document.createElement('button');
    inc.className = 'btn secondary';
    inc.type = 'button';
    inc.textContent = '+';

    const burnInput = document.createElement('input');
    burnInput.type = 'number';
    burnInput.step = '1';
    burnInput.style.width = '90px';
    burnInput.value = String(Number(state.nova.burn ?? 0) || 0);

    const syncBurn = (next) => {
      state.nova.burn = Math.max(0, Number(next) || 0);
      burnInput.value = String(state.nova.burn);
      saveStateToStorage();
    };

    dec.addEventListener('click', () => syncBurn((Number(state.nova.burn ?? 0) || 0) - 1));
    inc.addEventListener('click', () => syncBurn((Number(state.nova.burn ?? 0) || 0) + 1));
    burnInput.addEventListener('change', () => syncBurn(burnInput.value));

    burnRow.appendChild(burnLabel);
    burnRow.appendChild(dec);
    burnRow.appendChild(burnInput);
    burnRow.appendChild(inc);
    wrap.appendChild(burnRow);

    // Fixed flares list (choose 4)
    addHeading('Flares');
    addHint('Choose four flares to check.');

    const selectedCount = (state.nova.flares || []).filter((x) => Boolean(x?.checked)).length;
    const byId = new Map((state.nova.flares || []).map((x, idx) => [x?.id, idx]));

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (const flare of NOVA_FLARES) {
      const idx = byId.get(flare.id);
      const item = idx != null ? state.nova.flares[idx] : { id: flare.id, checked: false };

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(item.checked);
      cb.disabled = !cb.checked && selectedCount >= 4;

      cb.addEventListener('change', () => {
        const next = [...state.nova.flares];
        const nowSelected = next.filter((x) => Boolean(x?.checked)).length;
        if (cb.checked && nowSelected >= 4) {
          cb.checked = false;
          showToast('Choose up to four flares.');
          return;
        }

        const targetIdx = byId.get(flare.id);
        if (targetIdx == null) return;

        next[targetIdx] = { ...next[targetIdx], checked: cb.checked };
        state.nova.flares = next;
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const block = document.createElement('div');
      const [nameText, ...rest] = flare.text.split(':');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = nameText.trim();
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = rest.join(':').trim();
      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const status = document.createElement('div');
    status.className = 'muted';
    status.style.marginTop = '8px';
    status.textContent = `${selectedCount}/4 flares selected.`;
    wrap.appendChild(status);
  }

  if (state.playbook === 'the_protege') {
    addHeading('Protégé');

    addTextInput('Mentor', state.protege.mentor, (v) => {
      state.protege.mentor = v;
      saveStateToStorage();
    });

    addHeading('Resources');
    addHint('Choose two resources your mentor provides you.');

    const selected = (state.protege.resources || []).filter(Boolean).length;
    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < PROTEGE_RESOURCES.length; i += 1) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.protege.resources[i]);
      cb.disabled = !cb.checked && selected >= 2;

      cb.addEventListener('change', () => {
        const next = [...state.protege.resources];
        const nowSelected = next.filter(Boolean).length;
        if (cb.checked && nowSelected >= 2) {
          cb.checked = false;
          showToast('Choose exactly two resources.');
          return;
        }
        next[i] = cb.checked;
        state.protege.resources = next;
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = PROTEGE_RESOURCES[i].text;
      block.appendChild(name);

      row.appendChild(cb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const status = document.createElement('div');
    status.className = 'muted';
    status.style.marginTop = '8px';
    status.textContent = `${selected}/2 resources selected.`;
    wrap.appendChild(status);
  }

  if (state.playbook === 'the_reformed') {
    renderObligationsEditor('Obligations', state.reformed.obligations, (next) => {
      state.reformed.obligations = next;
      saveStateToStorage();
    });
  }

  if (state.playbook === 'the_nomad') {
    renderStringListEditor(
      'Past Encounters',
      state.nomad.pastFactions,
      (next) => {
        state.nomad.pastFactions = next;
        saveStateToStorage();
      },
      'Add a faction...',
      { itemName: 'Faction', hint: "Track the intergalactic or dimensional factions you've run from." },
    );

    addHeading('Putting Down Roots');
    addHint('Track your Influence given out (max 6). Note: Reject Influence is at -2 by default for the Nomad (applied automatically in rolls).');

    addNumberInput('Influence given out (0–6)', state.nomad.influenceGivenOut, (v) => {
      state.nomad.influenceGivenOut = Math.max(0, Math.min(6, Math.floor(Number(v) || 0)));
      saveStateToStorage();
      renderPreRoll();
    });
  }

  if (state.playbook === 'the_soldier') {
    const hasPersonal = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('it_kinda_feels_personal');
    const hasResources = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('ask_for_resources');

    addHeading('Soldier: Ongoing');

    if (!hasPersonal && !hasResources) {
      addHint('Select Soldier moves to enable ongoing toggles.');
    }

    if (hasPersonal) {
      addHint('It kinda feels personal: when active, adds +1 ongoing against the person who misled/betrayed you (toggle off once they are brought to justice).');

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.soldier.personalOngoing);
      cb.addEventListener('change', () => {
        state.soldier.personalOngoing = cb.checked;
        saveStateToStorage();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = 'Personal vendetta active (+1 ongoing)';
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = 'Use when rolling against the betrayer.';

      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      wrap.appendChild(row);
    }

    if (hasResources) {
      addHint('Ask for Resources (10+): while deploying the classified/experimental gear, take +1 ongoing (toggle off when it no longer applies).');

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.soldier.resourcesOngoing);
      cb.addEventListener('change', () => {
        state.soldier.resourcesOngoing = cb.checked;
        saveStateToStorage();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = 'Deploying resources (+1 ongoing)';
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = 'Use after a 10+ on Ask for Resources.';

      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      wrap.appendChild(row);
    }
  }

  if (state.playbook === 'the_scion') {
    addHeading('Respect Tracks');
    addHint('The first time you reach 4 Respect on an individual, take an advancement.');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < SCION_RESPECT_ROLES.length; i += 1) {
      const role = SCION_RESPECT_ROLES[i];
      const item = state.scion.respectTracks[i];

      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = role;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const npc = document.createElement('input');
      npc.type = 'text';
      npc.placeholder = 'NPC name';
      npc.value = (item?.npcName ?? '').toString();
      npc.addEventListener('change', () => {
        const next = [...state.scion.respectTracks];
        next[i] = { ...next[i], npcName: npc.value };
        state.scion.respectTracks = next;
        saveStateToStorage();
      });

      const trackRow = document.createElement('div');
      trackRow.style.display = 'flex';
      trackRow.style.gap = '10px';
      trackRow.style.alignItems = 'center';
      trackRow.style.flexWrap = 'wrap';

      const trackLabel = document.createElement('div');
      trackLabel.className = 'muted';
      trackLabel.textContent = 'Respect:';

      trackRow.appendChild(trackLabel);

      const currentTrack = Math.max(0, Math.min(4, Number(item?.track ?? 0) || 0));
      for (let j = 0; j < 4; j += 1) {
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = j < currentTrack;
        cb.addEventListener('change', () => {
          const next = [...state.scion.respectTracks];
          const was = Math.max(0, Math.min(4, Number(next[i]?.track ?? 0) || 0));
          const value = cb.checked ? j + 1 : j;
          next[i] = { ...next[i], track: value };
          state.scion.respectTracks = next;
          saveStateToStorage();
          renderPlaybookEdgeArea();

          if (was < 4 && value === 4) {
            showToast('Respect track filled. Reminder: the first time you reach 4 Respect on an individual, take an advancement.');
          }
        });
        trackRow.appendChild(cb);
      }

      const advLab = document.createElement('label');
      advLab.className = 'muted';
      advLab.style.display = 'flex';
      advLab.style.gap = '6px';
      advLab.style.alignItems = 'center';

      const advCb = document.createElement('input');
      advCb.type = 'checkbox';
      advCb.checked = Boolean(item?.advancement);
      advCb.addEventListener('change', () => {
        const next = [...state.scion.respectTracks];
        next[i] = { ...next[i], advancement: advCb.checked };
        state.scion.respectTracks = next;
        saveStateToStorage();
      });

      const advText = document.createElement('span');
      advText.textContent = 'Adv';
      advLab.appendChild(advCb);
      advLab.appendChild(advText);

      trackRow.appendChild(advLab);

      right.appendChild(npc);
      right.appendChild(trackRow);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);
  }

  if (state.playbook === 'the_star') {
    renderChecklistEditor('Audience Demands', state.star.audience, (next) => {
      state.star.audience = next;
      saveStateToStorage();
    }, 'Add a demand...');
  }

  if (wrap.childNodes.length === 0) {
    const msg = document.createElement('div');
    msg.className = 'muted';
    msg.textContent = `${pb.name} trackers: none configured yet.`;
    wrap.appendChild(msg);
  }

  els.playbookEdgeArea.innerHTML = '';
  els.playbookEdgeArea.appendChild(wrap);
}

function renderPlaybookMovesChecklist() {
  els.playbookMoves.innerHTML = '';
  if (!gameData) return;
  const pb = gameData.playbooks?.[state.playbook];
  const moves = pb?.playbook_moves || [];

  for (const m of moves) {
    if (!m?.id || !m?.name) continue;

    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = state.selectedMoves.includes(m.id);

    cb.addEventListener('change', () => {
      const exists = state.selectedMoves.includes(m.id);
      if (cb.checked && !exists) state.selectedMoves = [...state.selectedMoves, m.id];
      if (!cb.checked && exists) state.selectedMoves = state.selectedMoves.filter((x) => x !== m.id);
      saveStateToStorage();
      if (els.teamSpendPlus2Row) {
        const hasTroublemaker = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('troublemaker');
        const hasWontLetYouDown = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('wont_let_you_down');
        const showPlus2 = hasTroublemaker || hasWontLetYouDown;

        els.teamSpendPlus2Row.hidden = !showPlus2;

        const span = els.teamSpendPlus2Row.querySelector('span');
        if (span) {
          if (hasTroublemaker) span.textContent = 'Troublemaker (+2 for 1 Team)';
          else if (hasWontLetYouDown) span.textContent = "Won't let you down (+2 for 2 Team)";
          else span.textContent = 'Spend Team (+2)';
        }

        if (!showPlus2 && els.teamSpendPlus2) els.teamSpendPlus2.checked = false;
      }
      renderActionSelector();
      renderPreRoll();
    });

    const block = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = m.name;
    const desc = document.createElement('div');
    desc.className = 'desc';
    desc.textContent = m.description ?? '';

    block.appendChild(name);
    block.appendChild(desc);

    row.appendChild(cb);
    row.appendChild(block);
    els.playbookMoves.appendChild(row);
  }
}

function getSelectedActionId() {
  return els.actionSelector.value || '';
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
  els.actionSelector.innerHTML = '';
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
    els.actionSelector.appendChild(og);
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
    els.actionSelector.value = basics[0]?.id ?? '';
  }
}

function getMoveById(actionId) {
  if (!actionId) return null;
  if (SPECIAL_MOVES[actionId]) return SPECIAL_MOVES[actionId];

  const bm = gameData?.basic_moves?.[actionId];
  if (bm) return { id: actionId, ...bm, category: 'basic' };

  const am = gameData?.adult_moves?.[actionId];
  if (am) return { id: actionId, ...am, category: 'adult' };

  const pb = gameData?.playbooks?.[state.playbook];
  const pbm = (pb?.playbook_moves || []).find((m) => m.id === actionId);
  if (pbm) return { ...pbm, id: pbm.id, category: 'playbook' };

  return null;
}

function computeConditionPenalty(actionId) {
  if (!gameData) return { total: 0, breakdown: [] };

  const conds = gameData.system?.conditions || {};
  let total = 0;
  const breakdown = [];

  for (const [key, marked] of Object.entries(state.conditions)) {
    if (!marked) continue;
    const c = conds[key];
    const moves = c?.penalty_moves || [];
    if (moves.includes(actionId)) {
      const v = Number(c?.penalty_value ?? -2);
      total += v;
      breakdown.push({ condition: key, value: v });
    }
  }

  const capped = Math.max(-8, Math.min(8, total));
  if (capped !== total) {
    breakdown.push({ condition: 'penalty cap', value: capped - total });
  }

  return { total: capped, breakdown };
}

function computeMoveBonuses(actionId) {
  let total = 0;
  const breakdown = [];

  // Delinquent: "I don't care what you think!" — +2 to Reject Influence.
  if (actionId === 'reject_influence' && Array.isArray(state.selectedMoves) && state.selectedMoves.includes('i_dont_care_what_you_think')) {
    total += 2;
    breakdown.push({ value: 2, source: "I don't care what you think!" });
  }

  // Nomad: Putting Down Roots — reject Influence at -2 by default.
  if (actionId === 'reject_influence' && state.playbook === 'the_nomad') {
    total -= 2;
    breakdown.push({ value: -2, source: 'Putting Down Roots' });
  }

  return { total, breakdown };
}

function computeOngoingBonuses() {
  let total = 0;
  const breakdown = [];

  // Janus: Game face — +1 ongoing toward your committed goal while active.
  if (state.playbook === 'the_janus'
    && Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes('game_face')
    && Boolean(state.janus?.gameFaceActive)) {
    total += 1;
    breakdown.push({ value: 1, source: 'Game face' });
  }

  // Harbinger: 21st century studies — +1 ongoing while acting on answers.
  if (state.playbook === 'the_harbinger'
    && Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes('twenty_first_century_studies')
    && Boolean(state.harbinger?.futureStudiesActive)) {
    total += 1;
    breakdown.push({ value: 1, source: '21st century studies' });
  }

  // Soldier: It kinda feels personal — +1 ongoing vs the betrayer while active.
  if (state.playbook === 'the_soldier'
    && Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes('it_kinda_feels_personal')
    && Boolean(state.soldier?.personalOngoing)) {
    total += 1;
    breakdown.push({ value: 1, source: 'It kinda feels personal' });
  }

  // Soldier: Ask for Resources (10+) — +1 ongoing to deploying them while active.
  if (state.playbook === 'the_soldier'
    && Array.isArray(state.selectedMoves)
    && state.selectedMoves.includes('ask_for_resources')
    && Boolean(state.soldier?.resourcesOngoing)) {
    total += 1;
    breakdown.push({ value: 1, source: 'Ask for Resources' });
  }

  return { total, breakdown };
}

function getActiveLabelForMove(move) {
  if (!move) return { labelKey: 'none', source: 'none' };

  if (move.id === 'take_a_powerful_blow') {
    return { labelKey: 'conditions_count', source: 'conditions' };
  }

  if (move.id === 'reject_influence') {
    return { labelKey: 'none', source: 'none' };
  }

  const base = (move.category === 'playbook' && move.type === 'roll')
    ? (move.label || 'none')
    : (move.label || 'none');

  const overrides = BASIC_MOVE_LABEL_OVERRIDES.filter((o) => o.basicMoveId === move.id && state.selectedMoves.includes(o.modifierMoveId));

  const bullRoles = Array.isArray(state.bull?.roles) ? state.bull.roles : [];
  const bullHeartTarget = state.playbook === 'the_bull' && Boolean(state.bull?.heartTarget);

  const bullDefenderRole = bullHeartTarget && bullRoles.includes('Defender') && move.id === 'defend_someone';
  const bullEnablerRole = bullHeartTarget && bullRoles.includes('Enabler') && move.id === 'provoke_someone';

  const bullChoices = (bullDefenderRole || bullEnablerRole) ? [base, 'danger'] : [];

  const baseChoices = overrides.length
    ? Array.from(new Set(overrides.flatMap((o) => o.choices)))
    : (bullChoices.length ? Array.from(new Set(bullChoices.filter((x) => x && x !== 'none'))) : [base]);

  const choices = [...baseChoices];

  // Soldier: when acting on orders, you can use Soldier instead of the normal label.
  const canOfferSoldier = state.playbook === 'the_soldier' && base !== 'none' && base !== 'conditions_count' && base !== 'soldier';
  if (canOfferSoldier && !choices.includes('soldier')) choices.push('soldier');

  const picked = state.labelChoiceByBasicMove?.[move.id];
  const labelKey = choices.includes(picked) ? picked : choices[0];

  if (labelKey === 'soldier' && canOfferSoldier) return { labelKey, source: 'soldier_override' };
  if (overrides.length) {
    const src = overrides.map((o) => o.modifierMoveId).join('+');
    return { labelKey, source: labelKey === base ? 'base' : `move:${src}` };
  }
  if (bullDefenderRole) return { labelKey, source: labelKey === base ? 'base' : 'bull:heart_defender' };
  if (bullEnablerRole) return { labelKey, source: labelKey === base ? 'base' : 'bull:heart_enabler' };
  return { labelKey, source: 'base' };
}

function renderOverrideArea(move) {
  if (!move) {
    els.overrideArea.hidden = true;
    els.overrideArea.innerHTML = '';
    return;
  }

  if (move.id === 'take_a_powerful_blow' || move.id === 'reject_influence') {
    els.overrideArea.hidden = true;
    els.overrideArea.innerHTML = '';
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
    els.overrideArea.hidden = true;
    els.overrideArea.innerHTML = '';
    return;
  }

  els.overrideArea.hidden = false;
  els.overrideArea.innerHTML = '';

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

  els.overrideArea.appendChild(title);

  if (showBullHeartToggle) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = bullHeartTarget;
    cb.addEventListener('change', () => {
      state.bull.heartTarget = cb.checked;
      saveStateToStorage();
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
    els.overrideArea.appendChild(row);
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
      saveStateToStorage();
      renderPreRoll();
    });

    row.appendChild(label);
    row.appendChild(sel);
    els.overrideArea.appendChild(row);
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

  const forward = Number(els.forward?.value || 0) || 0;

  const ongoingInfo = computeOngoingBonuses();
  const manualOngoing = Number(els.ongoingMod?.value || state.ongoingMod || 0) || 0;
  const ongoing = manualOngoing + ongoingInfo.total;

  const otherMod = Number(els.otherMod?.value || 0) || 0;
  const bullHeartBonus = els.bullHeartOngoing?.checked ? 1 : 0;

  const teamPool = Math.max(0, Number(els.teamPool?.value || 0) || 0);
  const wantSpendTeam = Boolean(els.spendTeam?.checked);

  const hasTroublemaker = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('troublemaker');
  const hasWontLetYouDown = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('wont_let_you_down');

  const wantPlus2 = Boolean(els.teamSpendPlus2?.checked) && (hasTroublemaker || hasWontLetYouDown);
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
    els.preRoll.innerHTML = '<div class="muted">Select an action to see the math.</div>';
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

  els.preRoll.innerHTML = '';
  els.preRoll.appendChild(pre);
}

function roll2d6() {
  const d1 = 1 + Math.floor(Math.random() * 6);
  const d2 = 1 + Math.floor(Math.random() * 6);
  return { sum: d1 + d2, d1, d2 };
}

function tierForTotal(n) {
  if (n >= 10) return '10+';
  if (n >= 7) return '7-9';
  return '6-';
}

function badgeForTier(tier) {
  if (tier === '10+') return { cls: 'good', text: '10+' };
  if (tier === '7-9') return { cls: 'warn', text: '7–9' };
  return { cls: 'bad', text: '6 or less' };
}

function markPotential() {
  const arr = Array.isArray(state.potentialTrack) ? [...state.potentialTrack] : [];
  while (arr.length < POTENTIAL_BOXES) arr.push(false);
  const track = arr.slice(0, POTENTIAL_BOXES).map(Boolean);

  const idx = track.findIndex((x) => !x);
  if (idx === -1) return { didMark: false, full: true };

  track[idx] = true;
  state.potentialTrack = track;
  saveStateToStorage();

  renderPotentialTrack();
  renderAdvancements();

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
    els.forward.value = '0';
  }
  if (ctx.wantSpendTeam) {
    els.spendTeam.checked = false;
    if (els.teamSpendPlus2) els.teamSpendPlus2.checked = false;
    if (ctx.spendTeam) {
      const nextPool = Math.max(0, ctx.teamPool - ctx.teamCost);
      state.teamPool = nextPool;
      els.teamPool.value = String(nextPool);
      saveStateToStorage();
    }
  }
  if (ctx.bullHeartBonus && els.bullHeartOngoing) {
    els.bullHeartOngoing.checked = false;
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

  els.resolution.innerHTML = '';
  els.resolution.appendChild(headline);
  if (diceVisual.children.length) els.resolution.appendChild(diceVisual);
  els.resolution.appendChild(pre);
}

function renderDiceMode() {
  const radios = Array.from(document.querySelectorAll('input[name="diceMode"]'));
  for (const r of radios) r.checked = (r.value === state.diceMode);

  if (state.diceMode === 'virtual') {
    els.virtualRoll.hidden = false;
    els.manualRoll.hidden = true;
  } else {
    els.virtualRoll.hidden = true;
    els.manualRoll.hidden = false;
  }
}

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

function renderRulesReference() {
  if (!gameData || !els.rulesReference) return;
  els.rulesReference.innerHTML = '';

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

  els.rulesReference.appendChild(basics);
  els.rulesReference.appendChild(adults);
}

function renderGmReference() {
  if (!gameData || !els.gmReference) return;
  els.gmReference.innerHTML = '';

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
  for (const item of GM_SHEET_CORE_SECTIONS) {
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
  for (const item of GM_HARD_MOVE_EXAMPLES) {
    const li = document.createElement('li');
    li.textContent = item;
    ghList.appendChild(li);
  }
  ghb.appendChild(ghList);
  gmHard.appendChild(ghb);

  els.gmReference.appendChild(basics);
  els.gmReference.appendChild(gmCore);
  els.gmReference.appendChild(gmHard);
}

function renderAll() {
  ensurePlaybookDataDefaults(state);

  els.characterName.value = state.characterName ?? '';
  els.heroName.value = state.heroName ?? '';
  els.realName.value = state.realName ?? '';
  els.look.value = state.look ?? '';
  els.abilitiesText.value = state.abilitiesText ?? '';

  const back = Array.isArray(state.backstoryAnswers) ? state.backstoryAnswers : [];
  els.backstory1.value = (back[0] ?? '').toString();
  els.backstory2.value = (back[1] ?? '').toString();
  els.backstory3.value = (back[2] ?? '').toString();
  els.backstory4.value = (back[3] ?? '').toString();
  els.backstory5.value = (back[4] ?? '').toString();

  const backstoryQuestions = PLAYBOOK_BACKSTORY_QUESTIONS[state.playbook] || [];
  const backstoryLabels = [els.backstoryLabel1, els.backstoryLabel2, els.backstoryLabel3, els.backstoryLabel4, els.backstoryLabel5];
  const backstoryInputs = [els.backstory1, els.backstory2, els.backstory3, els.backstory4, els.backstory5];

  for (let i = 0; i < 5; i += 1) {
    const question = backstoryQuestions[i] || `Question ${i + 1}`;
    if (backstoryLabels[i]) backstoryLabels[i].textContent = question;
    if (backstoryInputs[i]) backstoryInputs[i].placeholder = 'Your answer...';
  }

  const narrativePrompts = PLAYBOOK_NARRATIVE_PROMPTS[state.playbook] || null;

  if (els.teamHistoryLabel) {
    els.teamHistoryLabel.textContent = narrativePrompts?.teamHistoryPrompt || 'When our team first came together...';
  }

  if (els.teamHistory) {
    els.teamHistory.placeholder = 'Your answer...';
  }

  if (els.relationshipsPromptHint) {
    const rel = narrativePrompts?.relationshipsPrompt || [];
    els.relationshipsPromptHint.textContent = rel.length
      ? `Prompt 1: ${rel[0]}\nPrompt 2: ${rel[1] || ''}`
      : '';
  }

  if (els.relationshipsText) {
    els.relationshipsText.placeholder = 'Your answer...';
  }

  if (els.influencePromptHint) {
    els.influencePromptHint.textContent = narrativePrompts?.influencePrompt || '';
  }

  if (els.influenceNotes) {
    els.influenceNotes.placeholder = 'Your answer...';
  }

  els.teamHistory.value = state.teamHistory ?? '';
  els.relationshipsText.value = state.relationshipsText ?? '';
  els.influenceNotes.value = state.influenceNotes ?? '';

  els.notes.value = state.notes ?? '';
  els.teamPool.value = String(Math.max(0, Number(state.teamPool ?? 0) || 0));
  if (els.ongoingMod) els.ongoingMod.value = String(Number(state.ongoingMod ?? 0) || 0);

  renderPlaybookSelect();

  if (els.abilitiesSuggestedHint) {
    const suggestion = PLAYBOOK_ABILITY_SUGGESTIONS[state.playbook] || '';
    els.abilitiesSuggestedHint.textContent = suggestion
      ? `Suggested for this playbook: ${suggestion} You can still write any abilities you want.`
      : 'Suggested abilities appear here when you choose a playbook. You can always write any abilities you want.';
  }

  if (els.teamSpendPlus2Row) {
    const hasTroublemaker = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('troublemaker');
    const hasWontLetYouDown = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('wont_let_you_down');
    const showPlus2 = hasTroublemaker || hasWontLetYouDown;

    els.teamSpendPlus2Row.hidden = !showPlus2;

    const span = els.teamSpendPlus2Row.querySelector('span');
    if (span) {
      if (hasTroublemaker) span.textContent = 'Troublemaker (+2 for 1 Team)';
      else if (hasWontLetYouDown) span.textContent = "Won't let you down (+2 for 2 Team)";
      else span.textContent = 'Spend Team (+2)';
    }

    if (!showPlus2 && els.teamSpendPlus2) els.teamSpendPlus2.checked = false;
  }

  if (els.bullHeartOngoingRow) {
    const isBull = state.playbook === 'the_bull';
    els.bullHeartOngoingRow.hidden = !isBull;
    if (!isBull && els.bullHeartOngoing) els.bullHeartOngoing.checked = false;
  }

  renderLabels();
  renderShiftSelectors();
  renderConditions();
  renderPotentialTrack();
  renderAdvancements();
  renderPlaybookEdgeArea();
  renderPlaybookMovesChecklist();
  renderActionSelector();
  renderDiceMode();
  renderRulesReference();
  renderGmReference();
  renderPreRoll();
}

function wireEvents() {
  if (els.confirmAccept) {
    els.confirmAccept.addEventListener('click', () => {
      resolveConfirm(true);
      els.confirmDialog?.close();
    });
  }

  if (els.confirmCancel) {
    els.confirmCancel.addEventListener('click', () => {
      resolveConfirm(false);
      els.confirmDialog?.close();
    });
  }

  if (els.confirmDialog) {
    els.confirmDialog.addEventListener('cancel', () => {
      resolveConfirm(false);
    });
    els.confirmDialog.addEventListener('close', () => {
      resolveConfirm(false);
    });
  }

  if (els.createDialog) {
    els.createDialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      setView('home');
    });
    els.createDialog.addEventListener('close', () => {
      if (document.body.dataset.view === 'create') {
        setView('home');
      }
    });
  }

  if (els.themeToggle) {
    els.themeToggle.addEventListener('click', () => {
      const currentTheme = document.body.dataset.theme === 'light' ? 'light' : 'dark';
      applyTheme(currentTheme === 'light' ? 'dark' : 'light');
    });
  }

  // Home navigation
  if (els.homeContinue) {
    els.homeContinue.addEventListener('click', () => {
      if (!gameData) return;
      const msg = validateCreation();
      if (msg) {
        setView('create');
        setCreateStep('details');
        showToast(msg);
        return;
      }
      setView('play');
    });
  }

  if (els.homeCreateNew) {
    els.homeCreateNew.addEventListener('click', async () => {
      const ok = await showConfirm('Create a new character? This will overwrite the autosaved character in this browser.', {
        title: 'Create new character?',
        confirmLabel: 'Create',
      });
      if (!ok) return;
      resetCharacterState();
      setView('create');
      setCreateStep('playbook');
    });
  }

  if (els.homeGMMode) {
    els.homeGMMode.addEventListener('click', () => {
      setView('gm');
    });
  }

  if (els.homeImportCharacter) {
    els.homeImportCharacter.addEventListener('change', async () => {
      const file = els.homeImportCharacter.files?.[0];
      els.homeImportCharacter.value = '';
      try {
        await importCharacterFile(file);
        setStatus('Character loaded.');
        setView('create');
        setCreateStep('details');
      } catch (e) {
        setStatus('Load failed.');
        showToast(`Could not load character: ${e?.message || 'unknown error'}`);
      }
    });
  }

  // Create/Play navigation
  if (els.navHome) els.navHome.addEventListener('click', () => setView('home'));
  if (els.gmNavHome) els.gmNavHome.addEventListener('click', () => setView('home'));

  if (els.createNext) {
    els.createNext.addEventListener('click', () => {
      if (!gameData) return;
      if (!state.playbook) {
        showToast('Choose a playbook first.');
        return;
      }
      setCreateStep('details');
    });
  }

  if (els.changePlaybook) {
    els.changePlaybook.addEventListener('click', () => {
      setCreateStep('playbook');
    });
  }

  if (els.editCharacter) {
    els.editCharacter.addEventListener('click', () => {
      setView('create');
      setCreateStep('details');
    });
  }

  if (els.startPlaying) {
    els.startPlaying.addEventListener('click', () => {
      if (!gameData) return;
      const msg = validateCreation();
      if (msg) {
        showToast(msg);
        return;
      }
      setView('play');
    });
  }

  els.characterName.addEventListener('change', () => {
    state.characterName = els.characterName.value;
    saveStateToStorage();
  });

  els.heroName.addEventListener('change', () => {
    state.heroName = els.heroName.value;
    saveStateToStorage();
  });

  els.realName.addEventListener('change', () => {
    state.realName = els.realName.value;
    saveStateToStorage();
  });

  els.look.addEventListener('change', () => {
    state.look = els.look.value;
    saveStateToStorage();
  });

  els.abilitiesText.addEventListener('change', () => {
    state.abilitiesText = els.abilitiesText.value;
    saveStateToStorage();
  });

  const wireBackstory = (idx, el) => {
    el.addEventListener('change', () => {
      const next = Array.isArray(state.backstoryAnswers) ? [...state.backstoryAnswers] : ['', '', '', '', ''];
      while (next.length < 5) next.push('');
      next[idx] = el.value;
      state.backstoryAnswers = next.slice(0, 5);
      saveStateToStorage();
    });
  };
  wireBackstory(0, els.backstory1);
  wireBackstory(1, els.backstory2);
  wireBackstory(2, els.backstory3);
  wireBackstory(3, els.backstory4);
  wireBackstory(4, els.backstory5);

  els.teamHistory.addEventListener('change', () => {
    state.teamHistory = els.teamHistory.value;
    saveStateToStorage();
  });

  els.relationshipsText.addEventListener('change', () => {
    state.relationshipsText = els.relationshipsText.value;
    saveStateToStorage();
  });

  els.influenceNotes.addEventListener('change', () => {
    state.influenceNotes = els.influenceNotes.value;
    saveStateToStorage();
  });

  els.notes.addEventListener('change', () => {
    state.notes = els.notes.value;
    saveStateToStorage();
  });

  els.playbook.addEventListener('change', () => {
    state.playbook = els.playbook.value;

    resetStateForPlaybookSwitch();

    ensurePlaybookDataDefaults(state);

    const pb = gameData?.playbooks?.[state.playbook];
    const base = pb?.base_labels || null;
    const specialInit = base?.special_init;

    // Reset creation prompt for the new playbook
    state.creation.playbookId = state.playbook;
    state.creation.addOneDone = !Boolean(base?.choice_add_one_to_any);

    if (specialInit === 'copy_partner_then_shift') {
      // Joined: bypass standard initialization
      for (const k of Object.keys(state.labels)) state.labels[k] = 0;
      state.joined = { otherHalf: '', influence: 'more', copiedPartner: false, shifted: false };
    } else if (base) {
      for (const [k, v] of Object.entries(base)) {
        if (k === 'choice_add_one_to_any') continue;
        if (k === 'special_init') continue;
        if (k in state.labels) state.labels[k] = clampLabel(Number(v));
      }
    }

    // Reformed starts with two obligations on one villain and one on another.
    if (state.playbook === 'the_reformed' && Array.isArray(state.reformed?.obligations) && state.reformed.obligations.length === 0) {
      state.reformed.obligations = [
        { villain: '', boxes: [true, true, false, false] },
        { villain: '', boxes: [true, false, false, false] },
      ];
    }

    saveStateToStorage();
    renderAll();
  });

  els.applyShift.addEventListener('click', () => {
    shiftLabel(els.shiftUp.value, els.shiftDown.value);
  });

  els.exportCharacter.addEventListener('click', exportCharacter);

  const radios = Array.from(document.querySelectorAll('input[name="diceMode"]'));
  for (const r of radios) {
    r.addEventListener('change', () => {
      state.diceMode = r.value === 'manual' ? 'manual' : 'virtual';
      saveStateToStorage();
      renderDiceMode();
    });
  }

  els.actionSelector.addEventListener('change', () => {
    renderPreRoll();
  });

  els.forward.addEventListener('change', renderPreRoll);
  els.spendTeam.addEventListener('change', renderPreRoll);
  if (els.teamSpendPlus2) els.teamSpendPlus2.addEventListener('change', renderPreRoll);
  if (els.bullHeartOngoing) els.bullHeartOngoing.addEventListener('change', renderPreRoll);
  els.otherMod.addEventListener('change', renderPreRoll);

  if (els.ongoingMod) {
    els.ongoingMod.addEventListener('change', () => {
      state.ongoingMod = Number(els.ongoingMod.value || 0) || 0;
      els.ongoingMod.value = String(state.ongoingMod);
      saveStateToStorage();
      renderPreRoll();
    });
  }

  els.teamPool.addEventListener('change', () => {
    state.teamPool = Math.max(0, Number(els.teamPool.value || 0) || 0);
    els.teamPool.value = String(state.teamPool);
    saveStateToStorage();
    renderPreRoll();
  });

  els.rollVirtual.addEventListener('click', () => {
    const r = roll2d6();
    resolveRoll({
      diceSum: r.sum,
      diceDetailText: `2d6(${r.d1}+${r.d2})=${r.sum}`,
      d1: r.d1,
      d2: r.d2,
    });
  });

  els.rollManual.addEventListener('click', () => {
    const d1 = Number(els.manualDie1.value);
    const d2 = Number(els.manualDie2.value);
    if (!Number.isInteger(d1) || d1 < 1 || d1 > 6 || !Number.isInteger(d2) || d2 < 1 || d2 > 6) {
      showToast('Enter valid die values (1–6) for both dice.');
      return;
    }
    const v = d1 + d2;
    resolveRoll({
      diceSum: v,
      diceDetailText: `2d6(${d1}+${d2})=${v}`,
      d1,
      d2,
    });
  });
}

async function init() {
  // Default to home to avoid a flash of the full dashboard.
  setView('home', { updateHash: false, render: false });

  setStatus('Loading game data...');
  loadStateFromStorage();
  loadUiPrefs();
  wireLayoutEvents();

  try {
    const resp = await fetch('./masks_game_data.json', { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    gameData = await resp.json();
  } catch (e) {
    setStatus('Failed to load masks_game_data.json. If you opened this via file://, serve the folder with a local web server.');
    // Keep UI usable for basic state editing.
    return;
  }

  // ensure state.playbook is valid and default to first.
  const playbookIds = Object.keys(gameData.playbooks || {});
  if (!state.playbook || !playbookIds.includes(state.playbook)) {
    state.playbook = playbookIds[0] || '';
  }

  ensurePlaybookDataDefaults(state);

  // Apply base labels once if labels look untouched (all zero)
  const allZero = Object.values(state.labels || {}).every((v) => Number(v) === 0);
  const pb = gameData.playbooks?.[state.playbook];
  const base = pb?.base_labels;
  const specialInit = base?.special_init;

  if (allZero && base && specialInit !== 'copy_partner_then_shift') {
    for (const [k, v] of Object.entries(base)) {
      if (k === 'choice_add_one_to_any') continue;
      if (k === 'special_init') continue;
      if (k in state.labels) state.labels[k] = clampLabel(Number(v));
    }

    // For new characters, show the +1 label choice if applicable
    if (base.choice_add_one_to_any) {
      state.creation.playbookId = state.playbook;
      state.creation.addOneDone = false;
    }

    saveStateToStorage();
  }

  // keep teamPool reflected
  els.teamPool.value = String(Math.max(0, Number(state.teamPool ?? 0) || 0));

  setStatus('Ready.');
  wireEvents();
  renderAll();

  // Respect deep links (#home/#create/#play). If none, stay on Home.
  const hasHash = Boolean(window.location.hash);
  const desired = hasHash ? viewFromHash() : 'home';
  if (desired === 'play') {
    const msg = validateCreation();
    setView(msg ? 'create' : 'play', { updateHash: hasHash, render: false });
  } else {
    setView(desired, { updateHash: hasHash, render: false });
  }
}

init();
