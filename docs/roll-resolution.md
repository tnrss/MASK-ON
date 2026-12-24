# Live 2d6 Modifier Pipeline

MASK-ON is designed for physical 2d6 dice around the table. Rather than rolling virtual dice or computing roll totals, the sheet calculates and displays a live **`2d6 +X`** modifier box beside every rollable move so players can glance at their sheet, roll real dice, and expand the move's `10+` / `7–9` / `6-` outcomes.

## Pipeline

1. **Move collection**
   - `getMoveById()` and `renderPlaybookQuickActions()` collect Basic Moves, Special Moves, selected/borrowed/Joined Playbook Moves, Nova’s `Charge Up Powers (Burn)`, Innocent’s checked Future Self Path replacement moves, and unlocked Adult Moves.
2. **Label source & inline overrides**
   - `getLabelOverrideInfo()` / `getActiveLabelForMove()` resolve the active Label and surface an inline Label `<select>` right on the move card whenever playbook overrides apply (including Protégé Mentor `embodies`/`denies`, Nova Flares, Bull’s Heart roles, Innocent `See it their way`, and Soldier acting on orders).
   - For The Bull, an inline **Love/Rival target** checkbox appears directly on affected moves (`Defend Someone`, `Comfort or Support`, `Pierce the Mask`, `Provoke Someone`).
3. **Condition penalties**
   - Automatically applies `-2` per matching marked Condition (`Afraid`, `Angry`, `Guilty`, `Hopeless`, `Insecure`) and highlights the move's modifier box in red so penalties are impossible to miss at the table.
4. **Move bonuses & Influence**
   - Automatically applies playbook bonuses (`I don't care what you think!`, `Putting Down Roots`, Newborn `Damaged` `+1` on Take a Powerful Blow, Innocent `Spit in the Face` `+2`).
   - Adds `+1` when **Influence (+1)** is toggled on in the compact Table Modifiers bar (automatically excluded from `Take a Powerful Blow` and `Charge Up Powers (Burn)`).
5. **Ongoing and temporary modifiers**
   - Combines **Forward** (with a one-click `Clear Fwd` button), **Ongoing**, active playbook Ongoing toggles (including Bull’s Heart `+1`), and **Other** modifiers in real time as you type or toggle.
6. **Tabletop display**
   - Each rollable move displays a bold right-aligned `2d6 +X` stat box plus a one-line breakdown (e.g. `Danger +2 · Afraid -2 · Influence +1`) and collapsible `10+` / `7–9` / `6-` outcomes.
   - `Take a Powerful Blow` displays `2d6 ↑` + marked Conditions with a `Cond (worse)` reminder that `6-` stands strong.
   - Potential includes a one-click `+1 (6- Miss)` button for quick tabletop tracking when physical dice come up 6 or less.
