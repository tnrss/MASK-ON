# **Masks: A New Generation \- Digital Companion Master Blueprint: "MASK-ON"**

## **1\. Core Philosophy & Overview**

This application is a **Smart Character Sheet & Roll Calculator** for the tabletop roleplaying game *Masks: A New Generation*. It is designed to be run locally in a web browser (HTML/CSS/JS or React) without the need for a database or internet connection.

Its primary goals are to track fluid stats (Labels/Conditions), instantly calculate roll modifiers, handle edge cases, and provide immediate rulebook text. It acts as a localized state manager, allowing players to focus entirely on face-to-face roleplay without getting bogged down by the mechanics.

## **2\. UI / UX Layout**

The application should use a dark-themed (comic book aesthetic), three-panel dashboard layout optimized for laptops/tablets at the table.

### **Left Panel: The Character Sheet**

* **Header:** Character Name, Hero Name, Playbook dropdown.  
* **Labels (Stats):** 5 numerical inputs (Danger, Freak, Savior, Superior, Mundane) ranging strictly from \-2 to \+3. *Note: If AEGIS Soldier is selected, reveal a 6th label: "Soldier".*  
* **Conditions:** 5 Checkboxes (Afraid, Angry, Guilty, Hopeless, Insecure). Display helper text under each explaining its penalty.  
* **Playbook Edge Cases:** Space for custom trackers (e.g., Doom track, Burn, Drives) depending on the selected playbook.  
* **Playbook Moves:** A dynamic checklist of the special moves the player has selected from their playbook.  
* **Save/Load Footer:** Two buttons: "Export Character (.json)" and "Load Character (.json)".

### **Center Panel: The Action Engine**

* **The Toggle:** A prominent switch: \[ Manual Physical Dice \] \<--\> \[ Virtual App Dice \].  
* **Action Selector:** A dropdown containing Basic Moves, Playbook Moves, Adult Moves, and Special Moves.  
* **Pre-Roll Display:** When an action is selected, instantly display the math: Modifier \= \[Label\] \- \[Condition Penalties\].  
* **Input/Action Area:**  
  * *If Virtual:* A large "ROLL 2d6" button.  
  * *If Physical:* A number input field \[ Enter 2d6 sum here \] and a "Calculate Result" button.  
* **Resolution Area:** A dedicated box that pops up after calculating. It displays the final math and the **exact rulebook text** associated with the 10+, 7-9, or 6- result tier for that specific move.

### **Right Panel: Rules Reference**

* An accordion-style or tabbed library containing the full text of the Basic Moves, Team Moves, and common GM hard moves, allowing players to quickly read the rules without having to trigger a roll.

## **3\. Application State & Data Management**

### **State Structure**

The app tracks a single JSON object representing the player.

const playerState \= {  
  characterName: "Giacomo Russo",  
  heroName: "",  
  playbook: "The Reformed",  
  labels: { danger: 1, freak: 1, savior: 0, superior: 0, mundane: 1, soldier: 0 },  
  conditions: { afraid: false, angry: false, guilty: false, hopeless: false, insecure: false },  
  selectedMoves: \["what\_the\_hell\_hero", "dark\_past"\],  
  notes: "Mafia obligations: Don Canelli (2), Ellen Drummond (1)"  
  // Extensible for Playbook-specific trackers (e.g., burn: 0, doomTrack: 2\)  
};

### **The "Shifting" Mechanic (Labels)**

When a rule tells a player to "Shift your Danger up and Savior down", the UI must increment Danger by 1 and decrement Savior by 1\.

* *Hard Constraint:* If a shift forces a Label above \+3 or below \-2, the Label stays capped, and the system must automatically trigger a prompt: *"Label capped. You must mark a Condition."*

### **Save and Load System (Zero-Server Architecture)**

Since there is no backend database, use browser storage and file blobs.

* **Auto-Save (Local Storage):** Every time a Label is changed or a Condition is ticked, update window.localStorage.setItem('masks\_character', JSON.stringify(playerState)). On app load, check local storage and populate the sheet so accidental refreshes don't lose data.  
* **Export Character:** Create a function that triggers a file download of their JSON state.  
  function exportCharacter(state) {  
    const dataStr \= "data:text/json;charset=utf-8," \+ encodeURIComponent(JSON.stringify(state));  
    const downloadAnchorNode \= document.createElement('a');  
    downloadAnchorNode.setAttribute("href", dataStr);  
    downloadAnchorNode.setAttribute("download", state.characterName \+ "\_masks.json");  
    document.body.appendChild(downloadAnchorNode); // required for firefox  
    downloadAnchorNode.click();  
    downloadAnchorNode.remove();  
  }

* **Import Character:** Use an \<input type="file" accept=".json"\> to parse an uploaded file and overwrite the playerState.

## **4\. Core Engine Logic (The Math)**

Every action that requires a roll follows this exact pipeline:

### **The Roll Formula**

Result \= (2d6) \+ \[Label Modifier\] \- \[Condition Penalties\] \+ \[Status Modifiers\]

### **Calculating Condition Penalties**

Conditions are boolean checkboxes. When true, they apply a strict **\-2 penalty** to specific Basic Moves. The logic engine applies these automatically.

* **Afraid** \= \-2 to *Directly Engage a Threat* OR *Unleash Your Powers*.  
* **Angry** \= \-2 to *Comfort or Support* OR *Pierce the Mask*.  
* **Guilty** \= \-2 to *Provoke Someone* OR *Assess the Situation*.  
* **Hopeless** \= \-2 to *Unleash Your Powers*.  
* **Insecure** \= \-2 to *Defend Someone* OR *Reject Influence*.

*Important Logic Rule:* Penalties stack. If a player is both *Afraid* and *Hopeless*, and they roll Unleash Your Powers, the total Condition Penalty applied to the roll is **\-4**.

### **Status Modifiers (The Pool & Forward)**

The UI needs to support two temporary numerical modifiers that players can add to their equation:

* **\+1 Forward:** A temporary \+1 earned from a previous move. (Consumed upon use).  
* **Team Pool:** A shared resource pool. Players can spend a "Team" to add \+1 to their own roll or \+1 to an ally's roll.

### **Result Tiers**

The UI intercepts the Result and conditionally renders text from the database based on three strict tiers:

* **Miss (6 or lower):** The action fails or has severe consequences. (Default output: *"Miss: The GM makes a hard move."* unless a move specifies otherwise).  
* **Weak Hit (7 to 9):** A mixed success. The player achieves their goal but with a cost, compromise, or choice.  
* **Strong Hit (10+):** A complete success. The player achieves their goal, often with bonus effects.

## **5\. Moves & Action Selector Implementation**

To keep the UI clean, the Center Panel's main action selector should be categorized into a structured dropdown menu:

### **Category 1: Basic Moves**

Selecting a move automatically designates the Label Modifier for the roll equation.

1. **Directly Engage a Threat:** Uses Danger.  
2. **Unleash Your Powers:** Uses Freak.  
3. **Comfort or Support:** Uses Mundane.  
4. **Pierce the Mask:** Uses Mundane.  
5. **Defend Someone:** Uses Savior.  
6. **Assess the Situation:** Uses Superior.  
7. **Provoke Someone:** Uses Superior.

### **Category 2: Playbook Moves**

Dynamically populates only the moves the user has checked off in their Left Panel (e.g., The Reformed's *What the hell, hero*).

### **Category 3: Adult Moves**

The 5 advanced moves unlocked via advancement (Wield Your Powers, Overwhelm a Vulnerable Foe, Persuade with Best Interests, Empathize, Stand Up For Something).

### **Category 4: Special Moves**

* **Take a Powerful Blow:** This is a unique move that does not use a Label. The formula is 2d6 \+ \[Number of Conditions Currently Marked\]. The UI must automatically count the true conditions and insert that as the modifier.  
* **Reject Influence:** Uses 2d6 \+ 0 minus *Insecure* penalty (if marked).

## 6. Playbook Edge Cases & Custom UI Components

While the JSON database handles standard moves and standard Label generation, several playbooks require custom UI elements or complex logic overrides that must be hardcoded into the front-end application.

### Type A: Initialization Overrides (Character Creation)
Most playbooks initialize Labels by reading the `base_labels` from the JSON and prompting the user to add +1 to any label. 
* **The Joined (Exception):** If the user selects "The Joined," the standard initialization is bypassed. The UI must prompt the user: *"Who is your other half?"* and ideally allow them to import the JSON file of their partner. The app then copies those exact Labels, and prompts the user to shift one Label up and one Label down.
* **The Soldier (Exception):** Initializes with a 6th Label (`Soldier`). The UI must dynamically render a 6th stat block exclusively for this playbook.

### Type B: "Replacement" Moves (Logic Overrides)
Many playbook moves swap the Label used for a Basic Move. 
* *Example (The Beacon - Strike a blow):* "When you directly engage a threat, you can roll + Savior instead of + Danger."
* *Implementation:* If a replacement move is `true` in the player's `selectedMoves` state, the app must inject a toggle switch near the Roll button when the relevant Basic Move is selected: `[ Use Danger ] <--> [ Use Savior ]`.

### Type C: Custom Trackers & Inputs (UI Additions)
If a player selects these specific playbooks from the header, conditionally render the following elements in the Left Panel:

* **The Beacon:** Requires a checklist of "Drives."
* **The Brain:** Requires a text input for "Shame."
* **The Bull:** Requires two text input fields: `Love: [Name]` and `Rival: [Name]`, plus a "Role" dropdown (Defender/Listener).
* **The Doomed:** Requires a "Doom Track" (5 checkboxes), a checklist of "Doomsigns", and "Sanctuary" details (text inputs).
* **The Harbinger:** Requires a "Connecting the Dots" section (Names linked to past/future roles).
* **The Innocent:** Requires a text input for "Your Future Self."
* **The Janus:** Requires a text input for `Secret Identity` and three "Obligation" trackers (text input + checkboxes).
* **The Joined:** Requires a text input for "Other Half" and an Influence tracking toggle (More/Less trusting).
* **The Newborn:** Requires a "Lessons" tracker (Who taught you what).
* **The Nova:** Requires a numerical tracker for `Burn` (Starts at 0, increases/decreases dynamically) and a checklist for "Flares."
* **The Protege:** Requires text inputs for `Mentor` and `Resources`.
* **The Reformed:** Requires trackers for `Obligations` (Text input for villain name + checkboxes for obligations owed).
* **The Scion:** Requires a "Respect" tracker (4 checkboxes) for several specific NPCs (Parent's enemy, Parent's victim, Idol, etc.).
* **The Star:** Requires an "Audience" tracker with specific demands.

## 7. Consolidated Playbook Content Reference (Canonical)

This section consolidates implementation-facing guidance previously spread across separate playbook reference documents.

Use this file as the source of truth for:
- required setup prompts
- custom UI/state trackers
- known roll-label replacement behaviors

The large raw transcription doc is retained only as archival source material.

### 7.1 Global Character-Creation Requirements

All playbooks require these shared fields:
- hero name
- real name
- look
- abilities
- five backstory answers
- team history answer
- relationships text
- influence text
- selected starting playbook moves

Recommended create flow:
1. Pick playbook
2. Fill shared character details
3. Complete playbook-specific setup/tracker items
4. Pick starting playbook moves
5. Review and start play

### 7.2 Playbook-Specific UI Matrix

Core rules playbooks:
- The Beacon: drives tracker (active and struck drives, refresh cycle)
- The Bull: love/rival fields plus Bull's Heart role selector
- The Delinquent: no unique tracker beyond standard move rendering
- The Doomed: nemesis field, doom track, doomsigns, sanctuary features/downsides
- The Janus: secret identity plus three obligation tracks
- The Legacy: legacy members list
- The Nova: burn counter and flare selections
- The Outsider: no unique tracker beyond standard move rendering
- The Protege: mentor plus resource selections
- The Transformed: no unique tracker beyond standard move rendering

Additional playbooks:
- The Innocent: future-self field
- The Joined: other-half setup and special initialization flow
- The Newborn: lessons tracker
- The Star: audience tracker with demand tracking
- The Reformed: obligations tracker
- The Harbinger: Connecting the Dots matrix + memories progression
- The Nomad: Putting Down Roots influence-threshold tracker
- The Scion: respect tracker matrix
- The Brain: shame field
- The Soldier: sixth label (Soldier) + A.E.G.I.S. order-use behavior

### 7.3 Data Authority and Conflict Rules

When multiple docs disagree, resolve in this order:
1. `masks_game_data.json` for move IDs, labels, and roll text consumed by runtime
2. this master blueprint for product behavior and UI/state requirements
3. archived raw transcriptions for lore/wording context only

### 7.4 Documentation Layout Policy

Keep only high-signal implementation docs in the repository root.

- Root: this master blueprint and end-user README
- `docs/`: maintenance notes and organization guide
- `docs/archive/`: large raw/reference source material not needed for day-to-day implementation

## 8. Implemented UI Behavior Updates (April 2026)

These behaviors are now implemented in the current app and should be treated as baseline product behavior:

- Character creation runs in a native `dialog` overlay while the Home view remains visible behind it.
- Browser-native `alert` and `confirm` dialogs were replaced with:
  - in-app toast notifications for validation and status messages
  - a custom confirmation dialog for destructive actions
- Creation-step visibility is controlled by dialog state (`data-create-step`) instead of body-level CSS gating.
- Validation toasts triggered during creation are rendered in the creation dialog top layer so messages are not hidden behind the modal.
- Light/dark theme contrast fixes were applied to dialog and toast surfaces to keep text readable in both themes.