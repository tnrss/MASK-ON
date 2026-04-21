# MASKS Mechanics Audit

> Cross-reference of the implemented game mechanics in MASK-ON against the official MASKS: A New Generation rules.
> Status: Each issue is marked CONFIRMED BUG, LIKELY BUG, or VERIFY.

---

## 🔴 CONFIRMED BUGS

---

### 1. Condition Penalties — Wrong Moves Penalized

**Where:** `masks_game_data.json` → `system.conditions`

**The problem:** Each condition in MASKS only penalizes **one** specific move. The game data has each condition penalizing two moves, which means players are getting unfair double-penalties the rulebook doesn't intend.

**Current (wrong):**

| Condition | Currently penalizes |
|---|---|
| Afraid | `directly_engage_a_threat` AND `unleash_your_powers` |
| Angry | `comfort_or_support` AND `pierce_the_mask` |
| Guilty | `provoke_someone` AND `assess_the_situation` |
| Hopeless | `unleash_your_powers` |
| Insecure | `defend_someone` AND `reject_influence` |

**Correct (per rulebook):**

| Condition | Should penalize |
|---|---|
| Afraid | `directly_engage_a_threat` only |
| Angry | `comfort_or_support` only |
| Guilty | `provoke_someone` only |
| Hopeless | `unleash_your_powers` only |
| Insecure | `defend_someone` only |

**Fix:** In `masks_game_data.json`, edit the `penalty_moves` arrays:
```json
"afraid":   { "penalty_moves": ["directly_engage_a_threat"] },
"angry":    { "penalty_moves": ["comfort_or_support"] },
"guilty":   { "penalty_moves": ["provoke_someone"] },
"hopeless": { "penalty_moves": ["unleash_your_powers"] },
"insecure": { "penalty_moves": ["defend_someone"] }
```

---

### 2. Take a Powerful Blow — Wrong Roll Modifier

**Where:** `roll.js` → `getActiveLabelForMove()`, `constants.js` → `SPECIAL_MOVES`

**The problem:** The app rolls 2d6 + the number of currently marked conditions. In MASKS, Take a Powerful Blow is a flat 2d6 roll — no modifier, no label. Conditions have nothing to do with the roll itself. They affect the *consequences* (the choices you pick from the list), not whether you succeed.

**Current (wrong):**
```js
if (move.id === 'take_a_powerful_blow') {
  return { labelKey: 'conditions_count', source: 'conditions' };
}
// → Roll total = 2d6 + (number of marked conditions)
```

**Correct:**
```
Take a Powerful Blow: Roll 2d6, no modifier.
```

**Fix in `roll.js`:**
```js
if (move.id === 'take_a_powerful_blow') {
  return { labelKey: 'none', source: 'none' };
}
```

**Fix in `constants.js`** — update the description:
```js
description: 'Roll 2d6. No modifier.',
```

---

### 3. Take a Powerful Blow — Result Text Missing

**Where:** `constants.js` → `SPECIAL_MOVES.take_a_powerful_blow.results`

**The problem:** All three result tiers show "Outcome text not loaded." This means when someone rolls Take a Powerful Blow, they get no guidance on what to do next.

**Current (wrong):**
```js
results: {
  '10+': 'Outcome text not loaded (add to data when available).',
  '7-9': 'Outcome text not loaded (add to data when available).',
  '6-': 'Miss: The GM makes a hard move.',
}
```

**Correct text (from MASKS core rulebook):**
```js
results: {
  '10+': 'On a 10+: Choose 1.\n• Lose control of your powers for a moment\n• You\'re put in a terrible spot\n• You take a powerful condition\n• You\'re taken out of the fight\n• Mark a condition',
  '7-9': 'On a 7–9: Choose 2.\n• Lose control of your powers for a moment\n• You\'re put in a terrible spot\n• You take a powerful condition\n• You\'re taken out of the fight\n• Mark a condition',
  '6-': 'On a miss: Choose 3. The GM also makes a hard move.\n• Lose control of your powers for a moment\n• You\'re put in a terrible spot\n• You take a powerful condition\n• You\'re taken out of the fight\n• Mark a condition',
}
```

> ⚠️ Double-check the exact wording in your copy of the rulebook before finalizing — the list of choices can vary slightly by printing. The key structure is: 10+ pick 1, 7-9 pick 2, 6- pick 3.

---

### 4. Reject Influence — Result Text Missing

**Where:** `constants.js` → `SPECIAL_MOVES.reject_influence.results`

**The problem:** Same issue as above — all tiers show "Outcome text not loaded."

**Correct text (from MASKS core rulebook):**
```js
results: {
  '10+': 'On a 10+: Reject their influence. Shift your Labels as you choose and take +1 forward.',
  '7-9': 'On a 7–9: Choose 1:\n• Reject their influence. Shift your Labels as you choose.\n• Accept their influence, shifting your Labels as they say, but mark potential.',
  '6-': 'On a miss: You cave. Shift your Labels as they say.',
}
```

Also, the description in `constants.js` says "Insecure can apply a penalty." That's technically true but misleading — Insecure only applies if the *other person* has Influence over you. The description should clarify this more clearly.

---

## 🟡 LIKELY BUGS — Verify Against Your Copy of the Rulebook

---

### 5. Pierce the Mask — Possibly Wrong Label

**Where:** `masks_game_data.json` → `basic_moves.pierce_the_mask.label`

**The problem:** The game data says Pierce the Mask uses **Mundane**. The official MASKS rulebook states it uses **Superior** ("When you pierce someone's mask to see the real person underneath, roll +Superior").

**Evidence in the code supporting Superior as the correct label:**
- The move override `been_reading_the_files` gives a choice of `['mundane', 'superior']` — if Mundane were already the base, there'd be no reason to include it as an override option alongside Superior
- Pierce the Mask is about reading through someone's social facade — thematically aligned with Superior (confidence, control, being "on top of things") rather than Mundane (human connection, empathy)

**Fix if confirmed:** In `masks_game_data.json`:
```json
"pierce_the_mask": { "label": "superior", ... }
```
And update all `BASIC_MOVE_LABEL_OVERRIDES` for pierce_the_mask to use `superior` as the base choice instead of `mundane`.

> ⚠️ Check your specific edition of the rulebook. If your copy says Mundane, it stays as-is.

---

### 6. Defend Someone — Result Text Wording

**Where:** `masks_game_data.json` → `basic_moves.defend_someone.results`

**The problem:** The current result text introduces a "vs NPC / vs PC" framing with a -2 penalty to the attacker's roll when defending a PC. The official MASKS rules for Defend Someone use a **hold system**, not a -2 penalty.

**Current (in game data):**
```
10+ vs PC: "Give them -2 to their roll."
7-9 vs PC: "You give them -2, but expose yourself to cost, retribution, or judgment."
```

**MASKS Defend Someone (official):**
The move generates **hold** (3 on 10+, 1 on 7-9) that you spend to:
- Redirect an attack to yourself instead
- Halve the effect or damage of an attack
- Give your ward +1 forward
- Take an action to protect them directly

There is no separate "vs PC" vs "vs NPC" track in the base rules, and there is no "-2 to their roll" mechanic in the core book.

> ⚠️ Verify the exact wording of Defend Someone in your rulebook. Some editions may differ.

---

### 7. Nova — Burn Mechanic Clamping

**Where:** `ui/playbook-edge.js`, `state.js`

**The problem:** The game data describes the Burn move as generating 3 Burn on a 10+ or 2 Burn on a miss, but the code doesn't appear to enforce a maximum cap on Burn. The Nova's Burn should reset/cap properly — in the rules, Burn is not stackable infinitely.

**What to verify:** When the Nova burns radically and already has Burn, does the app correctly set Burn to the new amount (replacing rather than adding)? Or does it accumulate unboundedly?

---

## ✅ CONFIRMED CORRECT

These mechanics were audited and match the rulebook:

- **Label range**: -2 to +3 ✓
- **Label shifting**: When a label would exceed bounds, mark a condition instead ✓
- **Tier resolution**: 10+ = strong hit, 7-9 = weak hit, 6- = miss ✓
- **Potential track**: 5 boxes, all clear on advancement ✓
- **Standard advancements**: All 7 listed correctly ✓
- **Adult advancements**: All 6 listed correctly ✓
- **Team pool spending**: 1 Team = +1 to roll ✓ (special moves Troublemaker and Won't Let You Down correctly give alternative options)
- **Forward modifier**: Consumed after one roll ✓
- **Condition marking**: Binary flags, no stacking ✓
- **Basic move labels** (all confirmed correct):
  - Directly Engage a Threat → Danger ✓
  - Unleash Your Powers → Freak ✓
  - Defend Someone → Savior ✓
  - Assess the Situation → Superior ✓
  - Provoke Someone → Superior ✓
  - Comfort or Support → Mundane ✓
- **Comfort or Support result text**: Matches rulebook ✓
- **Beacon drives**: List of 20, pick 4, strike rewards (potential/clear condition/take influence) ✓
- **Doomed doom track**: 5 boxes, doomsigns correct ✓
- **Bull's Heart**: Love/Rival fields, role system (Defender/Friend/Listener/Enabler), label swap for Defend/Provoke when heart target is active ✓
- **Janus obligations**: 4-box tracks ✓
- **Beacon strike rewards**: 3 options correct ✓
- **GM arc types**: Corruption, Invasion, Restriction, Destruction, Restoration all present ✓
- **GM villain generations**: Gold/Silver/Bronze/Modern ✓
- **Condition moves for villains**: Thematically appropriate ✓

---

## Priority Order for Fixes

1. **Condition penalties** (Bug #1) — affects every single roll in the game; must fix first
2. **Take a Powerful Blow modifier** (Bug #2) — incorrect math on a very common move
3. **Take a Powerful Blow results** (Bug #3) — broken UX, no guidance after rolling
4. **Reject Influence results** (Bug #4) — broken UX, no guidance after rolling
5. **Pierce the Mask label** (Bug #5) — verify and fix if wrong
6. **Defend Someone text** (Bug #6) — incorrect framing, misleading to players
7. **Nova burn cap** (Bug #7) — edge case, lower priority
