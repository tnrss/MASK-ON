# MASKS Mechanics Audit

> Canonical cross-reference of MASK-ON mechanics against the official *Masks: A New Generation* rules (Basic Moves, Peripheral Moves, and Playbooks).

---

## Verified Core Mechanics

- **Labels**: Range `-2` to `+3`; shifting past a cap keeps the Label at cap and requires marking a Condition. Locked Labels cannot shift.
- **Condition Penalties (`-2` each)**:
  - **Afraid**: `directly_engage_a_threat`
  - **Angry**: `comfort_or_support`, `pierce_the_mask`
  - **Guilty**: `provoke_someone`, `assess_the_situation`
  - **Hopeless**: `unleash_your_powers`
  - **Insecure**: `defend_someone`, `reject_influence`
- **Basic Move Labels**:
  - Directly Engage a Threat → Danger
  - Unleash Your Powers → Freak (`10+` succeeds cleanly; `7–9` is unstable/temporary or costs a Condition)
  - Comfort or Support → Mundane
  - Pierce the Mask → Mundane
  - Defend Someone → Savior (NPC vs PC threat outcomes)
  - Assess the Situation → Superior
  - Provoke Someone → Superior
- **Take a Powerful Blow (Inverted Tiers)**:
  - Rolls `2d6 + marked Conditions` (plus `+1` when the Newborn’s *Damaged* Condition is marked).
  - Higher totals are **worse**: `10+` Severe blow (bad), `7–9` Glancing blow (warning), `6-` Stand strong & mark Potential (good).
- **Influence**:
  - Holding Influence over a target grants `+1` to all moves targeting them (including Rejecting their Influence).
  - **Reject Someone’s Influence** (`10+` choose 2, `7–9` choose 1):
    1. Clear a Condition or mark Potential by immediately acting to prove them wrong
    2. Shift one Label up and one Label down, your choice
    3. Cancel their Influence over you and take `+1` forward against them
    - On `6-`: Mark a Condition and the GM shifts your Labels.
- **Team Mechanics**:
  - **Enter Battle**: Add `2` Team (`+1` leader has Influence over everyone, `+1` shared purpose, `-1` mistrust, `-1` ill-prepared/off-balance; leader may mark a Condition to prevent removing 1 Team).
  - **Help a Teammate**: Spend `1` Team for `+1` (usable after rolling; *Troublemaker* spends `1` for `+2`, *Won’t Let You Down* spends `2` for `+2`).
  - **Act Selfishly**: Spend `1` Team to shift one Label up and one Label down (usable after rolling to alter the rolled Label).
  - **Time Passes**: Reset Team pool to `1`.
- **End of Session**:
  - Choose **one** of: Grow closer to the team (give Influence + clear a Condition or mark Potential), Grow into your own image (shift one Label up and one down), or Grow away from the team (remove someone’s Influence over you).
- **Taken Out**:
  - When forced to mark a Condition while all 5 are already marked, you are Taken Out (flee/pass out) and clear 1 Condition when returning in a later scene.

---

## Playbook Mechanics & Overrides (Phase 1 Completed)

- **The Star**: Preserves `{ loves, advantages, demands }` audience state across renders, saves, and imports.
- **The Newborn**: Preserves `lessons[i].text`, `creator`, `creatorSupport`, and tracks the extra `Damaged` Condition (`+1` to Take a Powerful Blow).
- **The Doomed**: Unlocks additional Doomsigns during play as the Doom Track fills (while enforcing 1 starting Doomsign at creation).
- **The Nova**: Includes `Charge Up Powers (Burn)` (`2d6 + marked Conditions`), End Scene Burn reset, and Flare Label overrides (`Reality storm`, `Shielding`).
- **The Innocent**: Preserves `timePeriod`, `futureSteps`, `struckSteps`, and exposes checked Future Self Path replacement moves (`Cold Dismiss`, `Aggressive Defense`, `Threaten`, `Spit in the Face`) as rollable actions.
- **The Joined**: Allows confirming manual partner Labels or copying from a live session teammate in addition to JSON import.
- **The Protégé**: Uses Label dropdowns for `Mentor embodies` / `Mentor denies`, wiring `Fireside chat`, `Heroic tradition`, and `Venting` directly to roll math.
- **Label Override Map**: Scoped `not_so_different` to `the_reformed` (`Superior` → `Danger`), removed erroneous overrides, and added all remaining playbook Label swaps.
