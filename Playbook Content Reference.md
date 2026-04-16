# **Masks: A New Generation \- Playbook Content & UI Reference**

**INSTRUCTIONS FOR AI AGENT:** This document is a UI/spec reference for playbook-driven character creation. Prefer capturing choices, constraints, and state requirements; link out to the PDFs for full rules text where possible.

## **0\. GLOBAL ELEMENTS (Applies to ALL Playbooks)**

**Standard Text Inputs:** Every playbook requires standard text inputs/text areas for: Hero Name, Real Name, Look, Abilities, Backstory (5 questions), "When our team first came together", Relationships, and Influence.

**[CREATOR WIZARD FLOW] (Recommended):**
1. Choose playbook
2. Fill global details (names + look + abilities + backstory + team/relationships + initial Influence)
3. Fill playbook-specific setup (custom trackers, extra labels, etc.)
4. Choose starting playbook moves (default: choose 2, unless a playbook overrides)
5. Review → Start Playing

**Standard State Requirements (suggested):**
- Names: heroName (string), realName (string)
- Look: look (string or structured object)
- Abilities: abilities (array of strings)
- Backstory: backstoryAnswers (array of 5 strings)
- Team history: teamHistory (string)
- Relationships: relationships (array of strings)
- Influence: influence (array/object; depends on whether the app tracks a team roster)
- Move picks: selectedMoves (array of move ids)

**Standard Advancements:** Unless specifically overridden by a playbook's unique UI, every playbook has the following standard advancements (rendered as checkboxes):

* \[ \] Take another move from your playbook  
* \[ \] Take another move from your playbook  
* \[ \] Take a move from another playbook  
* \[ \] Take a move from another playbook  
* \[ \] Someone permanently loses Influence over you; add \+1 to a Label  
* \[ \] Rearrange your Labels as you choose, and add \+1 to a Label  
* \[ \] Unlock your Moment of Truth

**Standard Adult Advancements (Unlocked after 5 standard advancements):**

* \[ \] Unlock your Moment of Truth after it's been used once  
* \[ \] Change playbooks  
* \[ \] Take an adult move  
* \[ \] Take an adult move  
* \[ \] Lock a Label, and add \+1 to a Label of your choice  
* \[ \] Retire from the life or become a paragon of the city

## **1\. THE BEACON**

**Starting Labels:** Danger \-1, Freak \-1, Savior \+2, Superior 0, Mundane \+2

**Look:** Boy/Girl/Ambiguous/Transgressing. Asian or South Asian/Black/Hispanic or Latino/Indigenous/Middle Eastern/White. Smiling face/Naive face/Calculating face. Stylish clothing/Comfortable clothing/Simple clothing. Flashy costume/Iconic costume/Makeshift costume/No costume.

**Abilities (Choose 2):** Bow and trick arrows, swords, camouflage and stealth, martial arts, phasing, acrobatics.

**Backstory:** 1\. How did you gain your skills? 2\. When did you first put on your costume? 3\. Who, outside of the team, thinks you shouldn't be a superhero? 4\. Why do you try to be a hero? 5\. Why do you care about the team?

**Team:** We found out that we needed each other to fulfill our potential. How did this happen?

**Relationships:** \* \_\_\_\_\_\_\_\_\_\_\_\_\_ is the only person who gets me; I'll follow them anywhere.

* I'm determined to impress \_\_\_\_\_\_\_\_\_\_\_\_\_ with my skills.  
  **Influence:** You are so excited to be here. Give Influence to three of your teammates.

**Playbook Moves:**

* \[ \] **Straight. Up. Creepin'.:** When you roll to pierce the mask of someone whose life you've been secretly studying, roll \+Freak instead of \+Mundane.  
* \[ \] **No filter:** When you successfully comfort or support someone, you both clear a condition. On a miss, they mark a condition but you still clear one.  
* \[ \] **Suck it up:** When you take a powerful physical blow, roll \+Savior. (10+: survive and immediately Defend or Engage as if rolled a 10+; 7-9: survive but mark 2 conditions; Miss: incapacitated).  
* \[ \] **Won't let you down:** When you help a teammate, you can spend 2 Team from the pool to add \+2 to their roll.  
* \[ \] **Strike a blow:** When you directly engage a threat, you can roll \+Savior instead of \+Danger.  
* \[ \] **C'mon, Lucky:** When you comfort or support someone, you may roll \+Savior instead of \+Mundane.

**\[CUSTOM UI\] DRIVES (Fixed list + strike-out):**

*State Requirement:* `beacon: { activeDriveIds: string[<=4], struckDriveIds: string[], strikeReward: 'potential' | 'clear_condition' | 'take_influence' }`

*Rules Summary:* Choose up to four active drives. When you fulfill one, strike it out and choose one: mark potential; clear a condition; take Influence over someone involved. When all four active drives are struck out, choose up to four new active drives.

*Drive List (fixed):*

* \[ \] lead the team successfully in battle
* \[ \] kiss someone dangerous
* \[ \] punch someone you probably shouldn’t
* \[ \] help a teammate when they most need you
* \[ \] take down a threat all on your own
* \[ \] outperform an adult hero
* \[ \] pull off a ridiculous stunt
* \[ \] save a teammate’s life
* \[ \] get drunk or high with a teammate
* \[ \] drive a fantastical vehicle
* \[ \] get a new costume
* \[ \] get a new hero name
* \[ \] earn the respect of a hero you admire
* \[ \] make out with a teammate
* \[ \] punch out a teammate
* \[ \] break up with someone
* \[ \] stop a fight with calm words
* \[ \] tell someone your true feelings for them
* \[ \] travel to an incredible place (or time)
* \[ \] reject someone who tells you “you shouldn’t be here”

**Moment of Truth:** This is the moment when you show them exactly why you belong here. You do any one thing, take out any one enemy, no matter how insane, no matter how ridiculous, because that’s you. Their jaws are gonna drop when you’re done. Of course, pulling off a stunt like this tends to bring unwanted attention and a dangerous reputation...

**Team Moves:**

* When you share a triumphant celebration with someone, tell them how they’re awesome and add a Team to the pool. If they tell you how you’re awesome in return, add another Team.  
* When you share a vulnerability or weakness with someone, ask them to confirm or deny that you should be here. If they confirm it, mark potential and give them Influence. If they deny it, mark Angry and shift one Label up and one Label down.

## **2\. THE BULL**

**Starting Labels:** Danger \+2, Freak \+1, Savior \-1, Superior \+1, Mundane \-1

**Look:** Man/Woman/Ambiguous/Transgressing. (Standard Ethnicities). Brooding face/Scarred face/Flawless face. Calloused hands/Scarred hands/Oversized hands. Simple clothing/Casual clothing/Dirty clothing. Tough costume/Mutated skin/Minimal costume/No costume.

**Abilities (Choose 2):** Superhuman physique, flaming weaponry, impossibly sharp weapons, tactile telekinesis, leaping, enhanced senses.

**Backstory:** 1\. Who changed you? 2\. How did you escape from them? 3\. Who, outside the team, tries to take care of you now? 4\. Why do you try to be a hero? 5\. Why do you care about the team?

**Team:** We defeated a dangerous enemy. Who or what was it?

**Relationships:** \* \_\_\_\_\_\_\_\_\_\_\_\_\_ is your love. You’ve opened up to them; give them Influence over you.

* \_\_\_\_\_\_\_\_\_\_\_\_\_ is your rival. You try to one-up them; take Influence over them.  
  **Influence:** You’re selective about who you let in. Give Influence to 1 teammate.

**Playbook Moves:**

* \[ \] **In a china shop:** When you directly engage a threat, you can cause significant collateral damage to your environment to choose an additional option, even on a miss.  
* \[ \] **Defender:** When you leap to defend your Love or Rival in battle, roll \+Danger instead of \+Savior to defend them.  
* \[ \] **Smash:** When you smash your way through scenery to get to or away from something, roll \+Danger. (10+: the world breaks and you get what you want. 7-9: choose one—mark a condition, leave something behind, take something with you. Miss: devastation or wind up somewhere worse).  
* \[ \] **There when it matters:** When you defend someone, on a hit you can hold 1 instead of choosing from the list. Spend hold when they are in danger to arrive on the scene ready to help.  
* \[ \] **Thick and thin bones:** When you take a powerful physical blow, you may choose to either mark a condition or take a \-1 forward.  
* \[ \] **You've got a head for this:** When you assess the situation, you can always ask "Who here is most vulnerable to me?", even on a miss.

**\[CUSTOM UI\] THE BULL'S HEART:**

*State Requirement:* Two strings (loveName, rivalName) and one enum (currentRole: 'defender' or 'listener').

*Text:* You always have exactly one Love and one Rival. When you act to protect your Love or prove yourself to your Rival, mark potential. Choose a role you've taken up for your Love or Rival:

* (Radio) **Defender:** When you leap to defend your Love or Rival in battle, roll \+Danger instead of \+Savior.  
* (Radio) **Listener:** When you comfort or support your Love or Rival, roll \+Mundane instead of \+Mundane.

**Moment of Truth:** This is what you were made for. You’re a weapon, and now you’re going to be unleashed. You can destroy anything in your path, and no one can stop you. You’re a force of nature. Of course, when the dust clears, you’re going to have to face the destruction you’ve caused—and the fear in the eyes of your friends.

**Team Moves:**

* Share a triumphant celebration: Ask if they think you're a monster. If they say no, clear a condition. If they say yes, mark Angry and give them Influence.  
* Share a vulnerability: Ask them if they think you're strong. If they say yes, give them Influence and add 1 Team. If they say no, mark a condition.

## **3\. THE DELINQUENT**

**Starting Labels:** Danger 0, Freak 0, Savior \-1, Superior \+2, Mundane \+1

**Look:** Smirking face/Sneering face/Distant face. Trashy clothing/Rebellious clothing/Casual clothing. Scrappy costume/Casual costume/No costume.

**Abilities (Choose 2):** Teleportation, illusions, gadgetry and hacking, psychic weapons, power negation.

**Backstory:** 1\. How did you get your powers? 2\. What do you do for fun? 3\. Who, outside the team, thinks better of you than you do? 4\. Why do you try to be a hero? 5\. Why do you care about the team?

**Team:** We totally broke some major rules to win the fight. What rules did we break? Whose rules were they?

**Relationships:** \* You keep trying to impress \_\_\_\_\_\_\_\_\_\_\_\_\_ with your antics.

* You and \_\_\_\_\_\_\_\_\_\_\_\_\_ pulled an awesome (if illegal) stunt together.  
  **Influence:** You care way more than you let on. Give Influence to three of your teammates.

**Playbook Moves:**

* \[ \] **Criminal mind:** When you assess the situation, you can always ask 'What here is useful to me?' or 'What here is the biggest threat?', even on a miss.  
* \[ \] **Troublemaker:** When you help a teammate through destructive, criminal, or rule-breaking actions, you can give them a \+2 instead of a \+1 when you spend a Team from the pool.  
* \[ \] **Are you watching closely?:** When you mislead, distract, or trick someone, roll \+Superior. (10+: fooled, you have an opportunity. 7-9: fooled, but they gain a new advantage or you are exposed. Miss: caught in the act).  
* \[ \] **I don't care what you think\!:** Whenever you reject others' Influence, add \+2 to your roll.  
* \[ \] **Trash talk:** When you provoke a villain's minion or lackey, roll \+Danger instead of \+Superior.

**Moment of Truth:** This is the moment when you show them that you're not just a joke. You're not just a prankster. You're a hero. You pull off a trick so massive, so brilliant, that no one could ever doubt your skills again. Of course, pulling off a trick like this means you're going to piss off someone very powerful...

**Team Moves:** \* Celebration: Ask them if they think you're cool. If they say yes, give them Influence. If they say no, mark a condition.

* Vulnerability: Ask them if they think you're a bad person. If they say no, clear a condition and add a Team. If they say yes, mark Angry.

## **4\. THE DOOMED**

**Starting Labels:** Danger \+1, Freak \+1, Savior \+1, Superior \-1, Mundane 0

**Abilities (Choose 1):** Telekinesis and telepathy, hexes and curses, memory manipulation, vitality absorption.

**Backstory:** 1\. When did you first learn of your doom? 2\. Where did you get your sanctuary? 3\. Who, outside of the team, is crucial to defeating your nemesis? 4\. Why do you try to be a hero? 5\. Why do you care about the team?

**Team:** We paid a high cost for victory. What was it?

**Relationships:** \* You told \_\_\_\_\_\_\_\_\_\_\_\_\_ all about your doom and the danger you're in.

* You'd love to kiss \_\_\_\_\_\_\_\_\_\_\_\_\_ before your doom comes.  
  **Influence:** These people matter for the time you have left. Give Influence to two teammates.

**Playbook Moves:**

* \[ \] **Black magic:** When you use your powers to do something terrifying or overtly magical, tell the GM what you want to do. They will give you 1 to 4 conditions you must meet to do it (e.g., drawing on your Doom track).  
* \[ \] **Dark visions:** When you assess the situation, you can ask 'What is the darkest secret here?' as an extra question, even on a miss.  
* \[ \] **Telekinetic mastery:** When you unleash your powers to move a massive object or trap an enemy, roll \+Freak.  
* \[ \] **Memory projection:** When you pierce the mask by forcibly projecting your memories into someone's mind, roll \+Freak instead of \+Mundane.  
* \[ \] **Portal creation:** When you unleash your powers to open a portal, roll \+Freak.

**\[CUSTOM UI\] NEMESIS & DOOM:**

*State Requirement:* String (nemesis), Integer (doomTrack max 5), Array of Booleans (doomsigns).

*Text:* You have a Nemesis: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

Your doom track (Checkboxes: \[ \] \[ \] \[ \] \[ \] \[ \]). When you bring your doom closer, mark a box. When your track fills, clear it and take a Doomsign.

*Doomsigns (Checkboxes):*

* \[ \] Dark Visions: Mark doom track to have a vision of the future.  
* \[ \] Infinite Powers: Mark doom track to use any ability from any playbook, once.  
* \[ \] Portal: Mark doom track to open a portal to a safe destination.  
* \[ \] (Provide standard input field for custom Doomsigns)

**\[CUSTOM UI\] SANCTUARY:**

*State Requirement:* Array of Strings (features), Array of Strings (downsides).

*Text:* You have a sanctuary. Choose 3 features (e.g., A library of old tomes, A teleporter, Med-bay) and 2 downsides (e.g., Tied to your nemesis, Difficult to access, Draws dangerous attention).

**Moment of Truth:** You tap into the dark powers that curse you. You unleash them, fully and completely, to destroy the threat before you. You are terrifying and unstoppable. But when the dust settles, your doom is one step closer...

## **5\. THE JANUS**

**Starting Labels:** Danger 0, Freak \-1, Savior 0, Superior 0, Mundane \+3

**Abilities (Choose 3):** Acrobatics/parkour, bone-crushing strength, impossible mobility, signature weapon, preternatural senses, substance mimicking.

**Backstory:** 1\. When did you first put on the mask? 2\. Why do you keep a secret identity? 3\. Who, outside of the team, knows about your dual life? 4\. Who, outside of the team, thinks you're a coward or a quitter? 5\. Why do you care about the team?

**Team:** We saved the life of someone important, either to the city or to us. Who was it?

**Relationships:** \* \_\_\_\_\_\_\_\_\_\_\_\_\_ knew you from your civilian life first.

* You refused to tell \_\_\_\_\_\_\_\_\_\_\_\_\_ your secret identity when they asked.  
  **Influence:** You look out for them; they look out for you. Give Influence to two teammates.

**Playbook Moves:**

* \[ \] **The Mask:** You wear a mask and hide your real identity. When you change into your costume, clear a condition.  
* \[ \] **Mild-mannered:** When you try to use your civilian identity to deceive, trick, or slip past someone, roll \+Mundane instead of Superior.  
* \[ \] **I'll save you\!:** When you defend a civilian who does not know your secret identity, you can roll \+Mundane instead of \+Savior.  
* \[ \] **Game face:** When you commit yourself to save someone or defeat a villain, mark a condition to take \+1 ongoing to all rolls to achieve that goal.  
* \[ \] **Wielding the shield:** When you take a powerful blow while defending someone else, you may choose to take a \-1 forward instead of marking a condition.

**\[CUSTOM UI\] THE SECRET IDENTITY & OBLIGATIONS:**

*State Requirement:* String (secretIdentity), Array of 3 Objects (obligations: {name: string, track: int (0-4)}).

*Text:* Your Secret Identity: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

Choose three obligations you must fulfill in your civilian life (e.g., Schoolwork, A job, Family, A mentor). Each obligation has a 4-box track.

* Obligation 1: \_\_\_\_\_\_\_\_\_\_ \[ \] \[ \] \[ \] \[ \]  
* Obligation 2: \_\_\_\_\_\_\_\_\_\_ \[ \] \[ \] \[ \] \[ \]  
* Obligation 3: \_\_\_\_\_\_\_\_\_\_ \[ \] \[ \] \[ \] \[ \]  
  *Rules:* When time passes, roll \+Mundane. On a 10+, all good. On a 7-9, mark one obligation. On a miss, mark two. When an obligation's track fills, it blows up in your face.

## **6\. THE LEGACY**

**Starting Labels:** Danger \-1, Freak 0, Savior \+2, Superior 0, Mundane \+1

**Abilities (Choose 2):** Super strength, flying, laser beams, golden lasso, sonic blasts, martial arts.

**Backstory:** 1\. When did you officially become part of your legacy? 2\. What is the greatest accomplishment of your legacy? 3\. How does the public perceive your legacy? 4\. Who, outside of the team, expects the most from you? 5\. Why do you care about the team?

**Team:** All the adults were glad you were there to guide them. How did you organize the team?

**Relationships:** \* You once got \_\_\_\_\_\_\_\_\_\_\_\_\_ caught in the crossfire of your legacy's enemies.

* You trust \_\_\_\_\_\_\_\_\_\_\_\_\_ to tell you when you are crossing the line.  
  **Influence:** You are part of a grand tradition. Give Influence to three of your teammates.

**Playbook Moves:**

* \[ \] **Words of the past:** When you seek the guidance of a mentor or a member of your legacy, roll \+Savior. On a 10+, they give you excellent advice and you take \+1 forward to follow it.  
* \[ \] **The legacy matters:** When you take Influence over someone from a previous generation of heroes, you can clear a condition.  
* \[ \] **I know what I'm doing:** When you command a team, roll \+Superior. On a 10+, you can spend 1 Team to give everyone a \+1 forward.  
* \[ \] **Symbols and socks:** When you comfort or support someone by telling them what your legacy means, roll \+Savior instead of \+Mundane.  
* \[ \] **Never give up, never surrender:** When you take a powerful physical blow, you may roll \+Savior instead of the normal roll. On a 10+, you take no penalty and immediately strike back.

**\[CUSTOM UI\] THE LEGACY TRACK:**

*State Requirement:* String (legacyName), Array of Strings (legacyMembers).

*Text:* Name the different members of your legacy (at least two, up to four).

## **7\. THE NOVA**

**Starting Labels:** Danger \+1, Freak \+2, Savior 0, Superior 0, Mundane \-1

**Abilities (Choose 1):** Telekinesis and telepathy, sorcery, biokinesis, elemental control, gravity manipulation, cosmic energies.

**Backstory:** 1\. When did you first use your powers? 2\. Who was the first person you accidentally hurt with your powers? 3\. Who, outside the team, helps you control your powers? 4\. Why do you try to be a hero? 5\. Why do you care about the team?

**Team:** We destroyed our surroundings in the fight. Where was it? What did we destroy?

**Relationships:** \* You hang out all the time with \_\_\_\_\_\_\_\_\_\_\_\_\_ to blow off steam.

* You once hurt \_\_\_\_\_\_\_\_\_\_\_\_\_ when you lost control of your powers.  
  **Influence:** Choose how you see the team: If you see them as your only friends, give Influence to all. If you see them as a fragile bunch of liabilities, give Influence to none.

**\[CUSTOM UI\] BURN & FLARES:**

*State Requirement:* Integer (burn min 0), Array of Booleans (selectedFlares).

*Text:* **Burn:** When you charge up your powers, roll \+Freak. On a hit, hold 3 Burn. On a 7-9, mark a condition. On a miss, hold 2 Burn and mark three conditions.

Current Burn: \[ Integer Input: 0 \]

*Flares (Choose 4 to check):*

* \[ \] Reality storm: Spend 1 burn to create a massive environmental change.  
* \[ \] Shield: Spend 1 burn to ignore all harm from an attack.  
* \[ \] Move: Spend 1 burn to teleport/move anywhere in sight.  
* \[ \] Construct: Spend 1 burn to make a solid energy construct.  
* \[ \] Moat: Spend 1 burn to create a barrier of energy.  
* \[ \] Overcharge: Spend 1 burn to take \+1 forward on your next roll.  
* \[ \] Elemental Push: Spend 1 burn to trap someone in an element.  
* \[ \] Nova: Spend all Burn to unleash a devastating area attack.

## **8\. THE OUTSIDER**

**Starting Labels:** Danger \-1, Freak \+1, Savior 0, Superior \+2, Mundane 0

**Abilities (Choose 2):** Flight, telepathy, shapeshifting, super-intellect, alien weaponry, alien physiology.

**Backstory:** 1\. Where do you come from? 2\. Why did you come to Earth? 3\. Why do you stay here? 4\. Who, outside the team, is your guide to Earth? 5\. Why do you care about the team?

**Team:** We didn't trust each other at first, but that changed. How? Why?

**Relationships:** \* You've been learning about Earth by hanging out with \_\_\_\_\_\_\_\_\_\_\_\_\_.

* \_\_\_\_\_\_\_\_\_\_\_\_\_ has a piece of your home or a part of your past.  
  **Influence:** You don't understand the people of this world, but you are trying to. Give Influence to three of your teammates.

**Playbook Moves:**

* \[ \] **Alien tech:** When you alter a human device with your alien technology, roll \+Freak. (10+: exactly what you want. 7-9: works, but unstable. Miss: violently malfunctions).  
* \[ \] **The best of them:** When you comfort or support someone by telling them how they exemplify the best of humanity, clear a condition.  
* \[ \] **Pitiful earthlings:** When you assess the situation, you can always ask 'What here is the most primitive/vulnerable thing?', even on a miss.  
* \[ \] **Not so different:** When you provoke someone by talking about how similar they are to your people, roll \+Mundane instead of \+Superior.  
* \[ \] **Kirby-craft:** You have a vehicle from your home. When you pilot it to get out of a dangerous situation, roll \+Superior.

## **9\. THE PROTÉGÉ**

**Starting Labels:** Danger \-1, Freak 0, Savior \+1, Superior \+2, Mundane 0

**Abilities (Choose 3):** Hacker, martial arts, body reading, gadgets, stealth, intimidation.

**Backstory:** 1\. How did you meet your mentor? 2\. When and why did you choose to become a hero? 3\. What do you and your mentor disagree about? 4\. Who, outside the team, knows about your training? 5\. Why do you care about the team?

**Team:** We stuck together after all was said and done. Why? How'd we keep in touch?

**Relationships:** \* You and \_\_\_\_\_\_\_\_\_\_\_\_\_ teamed up a few times before the rest of you came together.

* Your mentor doesn't trust \_\_\_\_\_\_\_\_\_\_\_\_\_; they warned you to keep an eye on them.  
  **Influence:** You're used to taking orders and following leads. Give Influence to two of your teammates.

**Playbook Moves:**

* \[ \] **Been reading the files:** You've read up on the heroes and villains of the city. When you pierce the mask of a known figure, you may roll \+Superior instead of \+Mundane.  
* \[ \] **Heroic tradition:** When you give someone advice based on your mentor's teachings, you can give them a \+1 forward to act on it.  
* \[ \] **Captain:** When you enter battle as a team, add an extra Team to the pool.  
* \[ \] **Venting:** When you spend time talking about your mentor's flaws with a teammate, you both clear a condition.  
* \[ \] **Be the boss:** When you direct a teammate to take a specific action, roll \+Savior. On a hit, they take \+1 forward to do it.

**\[CUSTOM UI\] MENTOR & RESOURCES:**

*State Requirement:* String (mentorName), Array of Booleans (resources).

*Text:* Your mentor: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

Choose two resources your mentor provides you:

* \[ \] A hidden base  
* \[ \] Advanced tech  
* \[ \] A powerful vehicle  
* \[ \] Extensive files/intel  
* \[ \] Teleporters/Transportation

## **10\. THE TRANSFORMED**

**Starting Labels:** Danger \+1, Freak \+3, Savior 0, Superior \-1, Mundane \-1

**Abilities (Choose 1):** Impenetrable armor, superhuman senses, monstrous strength, plant/animal control, toxic biology.

**Backstory:** 1\. Who were you before? 2\. When did you change? What caused it? 3\. Who, outside the team, is helping you understand your new body? 4\. Why don't you just try to hide yourself away? 5\. Why do you care about the team?

**Team:** We drew attention and ire from plenty during the fight. One important person in particular now hates and fears us. Who is it?

**Relationships:** \* \_\_\_\_\_\_\_\_\_\_\_\_\_ comforted you when you were at your lowest.

* \_\_\_\_\_\_\_\_\_\_\_\_\_ knew you before you changed.  
  **Influence:** You try not to care what other people think. Give Influence to one teammate.

**Playbook Moves:**

* \[ \] **Not human enough:** When you directly engage a threat in a terrifying fashion, mark a condition to choose an additional option, even on a miss.  
* \[ \] **Unstoppable:** When you smash your way through scenery to get to or away from something, roll \+Danger.  
* \[ \] **Coming for you:** When you mark a condition, take \+1 forward against the person you most blame for causing it.  
* \[ \] **Wish I could be:** When you comfort or support someone, if you tell them what you most envy about them, you can roll \+Freak instead of \+Mundane.  
* \[ \] **Be the monster:** When you frighten, intimidate, or cow others with your monstrous form, roll \+Freak.

## **11\. THE INNOCENT (HCHC)**

**Starting Labels:** Danger 0, Freak 0, Savior \+1, Superior \-1, Mundane \+2

**Abilities (Choose 2):** Super strength, force fields, energy projection, teleportation, emotion control.

**Backstory:** 1\. Who are you, really? 2\. How did you get here? 3\. Why haven't you gone back? 4\. Who, outside the team, knows who you really are? 5\. Why do you care about the team?

**Team:** We met my future self, and it was a disaster. What happened?

**Relationships:** \* \_\_\_\_\_\_\_\_\_\_\_\_\_ is teaching me about this time period.

* \_\_\_\_\_\_\_\_\_\_\_\_\_ is my future self's greatest enemy.  
  **Influence:** Give Influence to two teammates.

**Playbook Moves:**

* \[ \] **See you soon:** When you tell someone about their future, roll \+Mundane.  
* \[ \] **White knight:** When you give a speech on morality, roll \+Savior.  
* \[ \] **Inside joke:** When you use future knowledge to help a teammate, add 1 Team to the pool.  
* \[ \] **Makes sense to me:** When you use an advanced piece of tech, roll \+Freak.  
* \[ \] **What did I do?:** When you encounter someone affected by your future self, you can clear a condition by promising to fix it.

**\[CUSTOM UI\] YOUR FUTURE SELF:**

*State Requirement:* String (futureSelfName).

*Text:* Name the dark, corrupted adult hero/villain you are destined to become.

## **12\. THE JOINED (HCHC)**

**Starting Labels:** Special. Copies partner exactly, then shifts 1 up, 1 down.

**Abilities:** Share one ability with your partner (e.g., Shapeshifting, teleportation, illusions).

**Backstory:** 1\. How long have you two been joined? 2\. Who, outside the team, knows the truth about your connection? 3\. What is the biggest difference between you two? 4\. Why do you try to be a hero? 5\. Why do you care about the team?

**Team:** We learned we couldn't do it alone. What did we fail to do by ourselves?

**Relationships:** \* When you have problems with your other half, you talk to \_\_\_\_\_\_\_\_\_\_\_\_\_.

* You are jealous of the relationship between your other half and \_\_\_\_\_\_\_\_\_\_\_\_\_.

**\[CUSTOM UI\] THE COPY MECHANIC & INFLUENCE:**

*State Requirement:* otherHalf (String/ID), trusting (Boolean).

*Text:* The Joined copies their base labels exactly from the player they are joined to. After copying, they shift one label up and one label down.

*Influence:* Are you more or less trusting than your other half? If more trusting, give out one more Influence than they did. If less, give out one less.

**Playbook Moves:**

* \[ \] **Fastball special:** When you perform a coordinated fighting maneuver with your other half, the leader rolls the adult move *Overwhelm a vulnerable foe*. The assistant marks a condition.  
* \[ \] **Powers, activate\!:** When you and your other half pool your powers, unleash them with your combined Freak (max \+4).  
* \[ \] **Four eyes are better:** When you and your other half assess the situation from two different vantage points, one makes the move, the other asks an additional question.  
* \[ \] **Mirror, mirror:** When you pierce someone's mask, you can ask "What are you really feeling right now?", even on a miss.  
* \[ \] **Shouldering the burden:** When you push yourself to do something your other half failed at, mark a condition to use *Wield your powers*.  
* \[ \] **Going solo:** When you directly engage a threat entirely on your own, roll \+Superior instead of \+Danger.  
* \[ \] **Internal strife:** When you snipe about your other half behind their back, remove one Team from the pool and clear a condition.

## **13\. THE NEWBORN (HCHC)**

**Starting Labels:** Danger \+1, Freak \+2, Savior 0, Superior \+1, Mundane \-2

**Abilities (Choose 2):** Super strength, energy blasts, elemental control, perfect mimicry, indestructible armor.

**\[CUSTOM UI\] LESSONS:**

*State Requirement:* Array of 4 Objects (lessons: {lesson: string, mentor: string}).

*Text:* You are a blank slate learning to be human. Track who teaches you specific moral/social lessons here.

## **14\. THE REFORMED (HCHC)**

**Starting Labels:** Danger \+2, Freak \+1, Savior \-1, Superior 0, Mundane 0

**Abilities (Choose 1):** Ferromagnetic control, telepathy/mind control, plant control, darkness/shadow control, weapons mastery, venom/acid secretion.

**Backstory:** 1\. Who mentored you in supervillainy? 2\. Who first showed you that you could do good? 3\. What was your greatest crime as a villain? 4\. Who, outside of the team, still believes you're a villain? 5\. Why do you care about the team?

**Team:** We fought a terrible enemy from my past. Who was it and what did they take from me?

**Relationships:** \* I've earned the trust of \_\_\_\_\_\_\_\_\_\_\_\_\_, and I will do anything to keep it.

* \_\_\_\_\_\_\_\_\_\_\_\_\_ is my guide to being a true hero.  
  **Influence:** Give Influence to the teammate whose guidance you need most.

**Playbook Moves:**

* \[ \] **What the hell, hero:** When you call out an injustice that a hero has perpetrated, roll \+Danger.  
* \[ \] **Wrong side of the tracks:** You always get to ask an additional question when you pierce the mask of a villain, even on a miss.  
* \[ \] **Not so different:** When you provoke someone to criminal or villainous action, you can use Danger instead of Superior.  
* \[ \] **Dark past:** When you confess to a serious crime you committed as a villain, shift Danger up and any other Label down.  
* \[ \] **Blowing off steam:** When you commit a misdemeanor or small victimless crime, clear a condition.  
* \[ \] **Do me a favor:** When you go to an ordinary civilian you know for a favor, roll \+Mundane.

**\[CUSTOM UI\] OBLIGATIONS (The Villain Tracks):**

*State Requirement:* Array of 2 Objects (villainObligations: {villainName: string, track: int (0-4)}).

*Text:* Name two criminal figures. You start with 2 boxes checked on one, and 1 box checked on the other.

* Villain 1: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ \[ \] \[ \] \[ \] \[ \]  
* Villain 2: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ \[ \] \[ \] \[ \] \[ \]  
  *Rules:* When you do a favor for a villain, clear a box. When you refuse a favor, mark a box. If a track fills, they cash in all their leverage to destroy your new life.

## **15\. THE STAR (HCHC)**

**Starting Labels:** Danger \-1, Freak \+1, Savior \+1, Superior \+2, Mundane \-1

**\[CUSTOM UI\] THE AUDIENCE:**

*State Requirement:* Array of Strings (audienceDemands).

*Text:* You have an audience that watches your every move. Choose what they demand of you (e.g., Romance, Drama, Violent Justice).

## **16\. THE HARBINGER (Unbound)**

**Starting Labels:** Danger 0, Freak 0, Savior \+2, Superior \+1, Mundane \-1

**\[CUSTOM UI\] CONNECTING THE DOTS:**

*State Requirement:* Array of 4 Objects (connections: {name: string, futureRole: string}).

*Text:* Connect characters in the present to the catastrophic roles they play in your broken future.

## **17\. THE NOMAD (Unbound)**

**Starting Labels:** Danger 0, Freak \+2, Savior \-1, Superior \+2, Mundane \-1

**\[CUSTOM UI\] PAST ENCOUNTERS:**

*State Requirement:* Array of Strings (pastFactions).

*Text:* Track the intergalactic or dimensional factions you've run from.

## **18\. THE SCION (Unbound)**

**Starting Labels:** Danger \+1, Freak 0, Savior \+1, Superior 0, Mundane 0

**\[CUSTOM UI\] RESPECT TRACKS:**

*State Requirement:* Array of 6 Objects (respectTracks: {npcRole: string, npcName: string, track: int (0-4), advancement: boolean}).

*Text:* Write down the names of characters whose respect you need to earn in order to differentiate yourself from your parent.

* Your parent’s greatest enemy: \_\_\_\_\_\_\_\_\_\_\_\_\_ Respect: \[ \]\[ \]\[ \]\[ \] Adv: \[ \]  
* Your parent’s greatest victim: \_\_\_\_\_\_\_\_\_\_\_\_\_ Respect: \[ \]\[ \]\[ \]\[ \] Adv: \[ \]  
* Your personal idol: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ Respect: \[ \]\[ \]\[ \]\[ \] Adv: \[ \]  
* The city’s greatest leader: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ Respect: \[ \]\[ \]\[ \]\[ \] Adv: \[ \]  
* The city’s greatest hero: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ Respect: \[ \]\[ \]\[ \]\[ \] Adv: \[ \]  
* The city’s biggest celebrity: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ Respect: \[ \]\[ \]\[ \]\[ \] Adv: \[ \]  
  *Rules:* The first time you reach 4 Respect on an individual, take an advancement.

## **19\. THE BRAIN (AEGIS)**

**Starting Labels:** Danger 0, Freak 0, Savior \+1, Superior \+2, Mundane \-1

**Abilities (Choose 2):** Prosthetic limbs, advanced robotics, cloaking devices, hyper-hacked gear, a flying vehicle, a specialized weapon.

**Backstory:** 1\. What did you sacrifice to become a genius? 2\. Who, outside of the team, helped you realize your potential? 3\. Where is your lab? 4\. Who, outside of the team, wants your inventions? 5\. Why do you care about the team?

**Team:** I created something lasting and beneficial for the whole team. What was it?

**Relationships:** \* You told \_\_\_\_\_\_\_\_\_\_\_\_\_ about your shame and asked them for their confidence.

* You wish you could be a better hero, more like \_\_\_\_\_\_\_\_\_\_\_\_\_.  
  **Influence:** You need these people as much as they need you. Give Influence to two of your teammates.

**Playbook Moves:**

* \[ \] **Logical angle:** When you comfort or support someone by rationally pointing out their mistakes, roll \+Superior instead of \+Mundane.  
* \[ \] **Tactical genius:** When you point out the obvious flaw in a known foe’s plan, roll \+Savior.  
* \[ \] **Always prepared:** When you use a gadget you specifically brought for this situation, clear a condition.  
* \[ \] **Above the fray:** When you directly engage a threat from a safe distance using a gadget or invention, roll \+Superior instead of \+Danger.  
* \[ \] **Experimental tech:** When you unleash your powers using an untested, highly experimental device, roll \+Freak.

**\[CUSTOM UI\] YOUR SHAME:**

*State Requirement:* String (shameType), Boolean (amendsMade).

*Text:* You have a deep and abiding sense of guilt for something you created. What is your shame? (Radio): A prototype AI, A cosmic phenomenon, A catastrophic weapon, A dangerous chemical, A living monstrosity, An altered former ally.

*Rules:* Whenever you are confronted with your shame, either mark a condition or shift Superior down and Danger up. At the end of every session, answer the question: Did you take steps to make amends for your shame? If yes, mark potential. If no, give Influence to a teammate.

## **20\. THE SOLDIER (AEGIS)**

**Starting Labels:** Danger \-1, Freak 0, Savior \+2, Superior \+1, Mundane 0, Soldier \+1

**Abilities (Choose 2):** Energy blasts, super speed, enhanced strength, advanced A.E.G.I.S. weaponry, tactical shielding, infiltration tech.

**Backstory:** 1\. What tragedy led you to A.E.G.I.S.? 2\. Who was your commanding officer? 3\. Who, outside of the team, doesn't trust A.E.G.I.S.? 4\. Why do you follow orders? 5\. Why do you care about the team?

**Team:** We successfully executed a complex tactical maneuver. What was it?

**Relationships:** \* \_\_\_\_\_\_\_\_\_\_\_\_\_ is a loose cannon; you have to keep them in line.

* You respect \_\_\_\_\_\_\_\_\_\_\_\_\_'s discipline and focus.  
  **Influence:** Give Influence to one teammate who respects your training.

**Playbook Moves:**

* \[ \] **Invoke authority:** When you invoke your authority over civilians or A.E.G.I.S. staff, roll \+Soldier.  
* \[ \] **Ask for resources:** When you ask A.E.G.I.S. for additional resources or info, roll \+Soldier.  
* \[ \] **I can do this all day:** When something causes you to remove yourself from a fight, you can shift Savior down (and another up) instead.  
* \[ \] **It kinda feels personal:** When you discover that someone has misled you or betrayed your cause, mark a condition to take \+1 ongoing against them.  
* \[ \] **Mission first:** When you secure a valuable resource by defeating a powerful foe, you can shift your Savior up and any other Label down.

**\[CUSTOM UI\] THE EXTRA LABEL:**

*State Requirement:* Must initialize a 6th label called Soldier.

*Text:* Soldier functions like any other Label (-2 to \+3). Characters with Influence over you can shift it. When you’re acting on orders and relying on your training, give A.E.G.I.S. influence to use Soldier instead of any other Label when you make a basic or playbook move.