# MASK-ON

MASK-ON is a **100% local, offline-first** interactive playbook and character sheet for *Masks: A New Generation*, built for in-person play around the table with physical 2d6 dice. No accounts, no servers, and no internet connection required.

## How to Download & Play (3 Steps)

1. **Download**: Click the green **Code** button on GitHub → **Download ZIP** (or clone with `git clone https://github.com/tnrss/MASK-ON.git`).
2. **Unzip**: Extract the folder somewhere convenient (like `Documents/MASK-ON`).
3. **Launch**:
   - **macOS**: Double-click **`Start-MASK-ON.command`** *(first time only: right-click → **Open** if macOS asks to confirm)*.
   - **Windows**: Double-click **`Start-MASK-ON.bat`**.
   - **Linux**: Run **`./Start-MASK-ON.sh`**.

MASK-ON opens automatically at `http://127.0.0.1:8420`. Because the launcher always uses the same local port (`8420`), your browser automatically keeps all of your saved characters across sessions!

> **Tip**: Always use the launcher rather than double-clicking `index.html` directly, since browsers block local JSON/font loading over `file://`.
> If you prefer starting it manually from a terminal: `python3 -m http.server 8420 --bind 127.0.0.1` and open `http://127.0.0.1:8420`.

---

## Features

- **Authentic Masks Playbook Layout** — Crisp white paper theme with Steel Blue and Dark Yellow accents (plus Dark Mode and print-friendly `Cmd+P` / `Ctrl+P` support), horizontal `-2 -1 0 +1 +2 +3` Label scales, inline Potential boxes with a `+1 (6- Miss)` button, and a 2-column open playbook spread.
- **Live `2d6 +X` Modifier Boxes** — Every rollable move (Basic, Playbook, Special, Nova Burn, Innocent Path, and unlocked Adult Moves) shows a bold right-aligned `2d6 +X` modifier box that updates live with Labels, Condition penalties (`-2`), Influence (`+1`), Forward (`+1 Fwd` / `Clear Fwd`), Ongoing, Bull's Heart, and inline Label overrides.
- **At-the-Table Ergonomics** — Team Pool `−` / `+` steppers, **Enter Battle** calculator, clickable **Influence Peek** chips right on the Play tab, grouped Move headings, unlocked **Moment of Truth** banner, and collapsible **Team Moves** (celebration & vulnerability) per playbook.
- **5-Step Guided Character Builder** — Filterable 20-playbook gallery, clickable ability suggestion chips, one-click starting `+1` Label bonus, tailored backstory/relationship/Influence prompts, and live creation checklist.
- **Pinned Playbook Spotlight & Trackers** — All 20 playbooks have custom trackers and quick controls right on the Play tab (Burn/Flares, Doom Track, Beacon Drives, Bull's Heart, Brain Shame, Protégé Resources, Scion Respect, Star Audience, Joined Partner, etc.).
- **Local Character Library & Full Backups** — Autosaves locally in your browser. Switch, rename, duplicate, or delete characters on Home; export/import single character `.json` files, **Backup / Restore All Characters (.json)**, and preview or download printable playbook-scoped `.pdf` snapshots.
- **Local GM Console** — Villains with condition moves, dynamic arcs, hooks, Session 1 tracker, supporting cast NPCs, locations, and quick GM panic moves.
- **Searchable Rules Reference** — Collapsible side drawer covering Basic, Special, Team, Influence, Conditions, End of Session, and Adult moves.

---

## Project Structure

- `Start-MASK-ON.command` / `Start-MASK-ON.bat` / `Start-MASK-ON.sh`: one-click local launchers (fixed port `8420`)
- `index.html`: app layout and UI structure
- `styles.css`: playbook visual theme, responsive 2-column spread, and print stylesheet
- `app.js`: app bootstrap, view orchestration, live modifier rendering, and event wiring
- `constants.js`: static rules/constants catalogs, Team Moves, and 20-playbook metadata/prompts
- `data.js`: module-owned loaded game data
- `state.js`: default state shape and state normalization helpers
- `mechanics.js`: pure rules helpers (Label shift planning, Potential tracking, etc.)
- `roll.js`: move lookup, Label override resolution, and live modifier calculation
- `character-library.js`: multi-character `localStorage` library with full backup/restore
- `character-pdf.js`: playbook-scoped printable PDF snapshot generator
- `playbook-sheet.js`: per-playbook custom field definitions
- `sheet-moves.js`: selected/borrowed/Joined move resolver
- `ui/`: modular renderers (`character-builder.js`, `playbook-spotlight.js`, `rules-reference.js`, `gm-tools.js`, `context.js`)
- `docs/`: architecture and maintenance documentation
- `masks_game_data.json`: move and rules data
- `vendor/pdf/`: bundled local PDF generation runtime and DejaVuSans font

## Reference PDFs

Third-party rulebook and playbook PDFs are excluded from Git. Players can optionally choose a local playbook PDF from their device on Home to open it in a browser tab, or save a local reference link in **Reference Settings**. Files stay strictly on your device and are never included in character exports.

## Tests

Run the unit test suite with Node (zero external services required):

```bash
npm test
```

## License

This project is licensed under the MIT License. See `LICENSE`.
