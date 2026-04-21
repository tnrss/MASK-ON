# MASK-ON: Session Link & Live Sync Architecture Plan

> **Goal:** Let a GM and their players connect to a shared live session using a simple code — so the GM can see everyone's labels, conditions, potential, and rolls in real time. No login, no accounts. Characters persist locally between sessions. Friends-only use.

---

## Design Philosophy

**No login required.** Each browser generates a permanent anonymous device ID on first visit and stores it in localStorage. That ID is how the app knows who you are across sessions. Cloud sync is only used for the live session — character data stays in localStorage as the source of truth.

**Firestore is a switchboard, not a database.** We're not replacing localStorage. Firestore holds only the live session state (who's connected, their current labels/conditions, roll events). When a session ends, players still have their full character saved locally. If Firestore is unreachable, the app keeps working — you just lose live GM visibility.

---

## Tech Stack

| Service | Purpose | Why |
|---|---|---|
| **Netlify** | Static hosting | Zero config, deploys from git push, free tier is generous |
| **Cloud Firestore** | Live session sync | Real-time listeners, no server to maintain, CDN-loaded SDK |
| **Firebase Anonymous Auth** | Identify users without login | Required by Firestore security rules; fully transparent to user |
| **localStorage** | Character + GM data persistence | Already working; keep it as primary storage |

**Why Anonymous Auth instead of no auth at all:** Firestore security rules require some form of identity to prevent strangers from writing to your session. Firebase Anonymous Auth gives each device a stable UID (silently, no UI shown to user) that we can use in rules. It's invisible to your players — they never see a login screen.

---

## Data Model (Firestore)

Only three collections. Character data never goes to Firestore.

```
sessions/
  {sessionCode}/                  ← e.g. "NOVA-42"
    gmDeviceId: string            ← anonymous UID of the GM
    sessionName: string
    status: "active" | "ended"
    createdAt: timestamp

    players/                      ← subcollection
      {deviceId}/
        displayName: string       ← player-chosen name shown in GM dashboard
        playbookName: string      ← e.g. "The Nova"
        labels: { danger, freak, savior, superior, mundane }
        conditions: { afraid, angry, guilty, hopeless, insecure }
        potentialTrack: [bool x5]
        teamPool: number
        lastSeen: timestamp       ← for presence detection

    events/                       ← subcollection (ephemeral roll/broadcast log)
      {eventId}/
        type: "roll" | "condition_change" | "label_shift" | "gm_broadcast" | "team_pool_change"
        fromDeviceId: string
        fromDisplayName: string
        data: { ...event payload }
        timestamp: timestamp
```

### Firestore Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Session document: GM can write, any authenticated user can read
    match /sessions/{code} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.gmDeviceId;

      // Players subcollection: each player writes only their own entry
      match /players/{deviceId} {
        allow read: if request.auth != null;
        allow write: if request.auth.uid == deviceId;
      }

      // Events subcollection: any session participant can write
      match /events/{eventId} {
        allow read: if request.auth != null;
        allow create: if request.auth != null;
      }
    }
  }
}
```

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                     MASK-ON Browser Client                   │
│                                                              │
│  ┌──────────────┐   ┌──────────────┐   ┌─────────────────┐  │
│  │  identity.js │   │  session.js  │   │  ui/party-      │  │
│  │              │   │              │   │  dashboard.js   │  │
│  │ Anonymous    │   │ Session code │   │                 │  │
│  │ Firebase UID │   │ create/join  │   │ GM party view   │  │
│  │ (no UI)      │   │ live sync    │   │ live updates    │  │
│  └──────┬───────┘   └──────┬───────┘   └────────┬────────┘  │
│         │                  │                    │            │
│         └──────────────────┴────────────────────┘            │
│                            │                                 │
│                     app.js (existing)                        │
│                     state.js (existing — unchanged)          │
│                     ui/ (existing — unchanged except GM)     │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                            │
                   Firebase (Google Cloud)
                   ├── Anonymous Auth (silent, no UI)
                   └── Cloud Firestore (live session only)
```

---

## What Changes in Each Existing File

| File | Change |
|---|---|
| `index.html` | Add Firebase SDK script tags; add session panel UI; add player name prompt |
| `app.js` | Call identity init on load; hook session sync into roll resolution and condition/label changes |
| `ui/gm-tools.js` | Add Party Dashboard section (new render function); add session code display |
| `styles.css` | Add styles for session panel, party dashboard cards, event log, presence dots |

**New files added:**
- `firebase-config.js` — Firebase project config and SDK init
- `identity.js` — Anonymous Firebase Auth; stable device ID; player display name
- `session.js` — Session create/join/leave; Firestore read/write; real-time listeners
- `ui/party-dashboard.js` — GM party view render; live player cards; event log

**Unchanged:** `state.js`, `roll.js`, `constants.js`, `data.js`, `utils.js`, `mechanics.js`, `ui/roll-panel.js`, `ui/playbook-edge.js`, `ui/context.js`, `ui/rules-reference.js`

---

## Implementation Phases

---

### Phase 1 — Deploy to Netlify
**Effort: 30 minutes | Risk: None**

The app works exactly as-is. Hosting it online gives players a stable URL to bookmark.

Steps:
1. Push the repo to GitHub (if not already there)
2. Go to netlify.com → "Add new site" → "Import from Git" → select the repo
3. Build command: leave empty (no build step). Publish directory: `.`
4. Click Deploy. App is live at `https://your-name.netlify.app`
5. Optional: set a custom domain

No Firebase needed yet. Players can already use the app from any device.

---

### Phase 2 — Anonymous Identity
**Effort: 2–3 hours | Complexity: Low**

Give every browser a stable, silent identity that Firestore security rules can use. This is completely invisible to players — no sign-in prompt, no UI change.

**Create `firebase-config.js`:**
```js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.x.x/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.x.x/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.x.x/firebase-firestore.js';

const firebaseConfig = { /* paste from Firebase console */ };

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
```

**Create `identity.js`:**
```js
import { signInAnonymously, onAuthStateChanged } from '...firebase-auth.js';
import { auth } from './firebase-config.js';

let currentDeviceId = null;
let displayName = localStorage.getItem('masks_display_name') || '';

export async function initIdentity() {
  // Sign in anonymously (silent, no UI). Firebase persists this across visits.
  await signInAnonymously(auth);
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        currentDeviceId = user.uid;
        resolve(user.uid);
      }
    });
  });
}

export function getDeviceId() { return currentDeviceId; }
export function getDisplayName() { return displayName; }
export function setDisplayName(name) {
  displayName = name;
  localStorage.setItem('masks_display_name', name);
}
```

**In `app.js`**, call `await initIdentity()` early in the init sequence. Nothing else changes.

**Result:** Every browser has a stable anonymous UID. No user-visible change.

---

### Phase 3 — Session Codes
**Effort: 5–7 hours | Complexity: Medium**

The core feature. GM creates a session, players join with a code, everyone is linked.

#### Session Code Format

Human-readable, easy to read aloud or paste in Discord:
- Format: `[WORD]-[NUMBER]` e.g. `NOVA-42`, `BULL-17`, `MASKS-99`
- Word pool drawn from MASKS playbook names: NOVA, BULL, BEACON, DOOMED, JANUS, LEGACY, PROTEGE, etc.
- 3-digit number suffix, padded. Full code is always 7–10 chars.
- Codes are case-insensitive for entry, stored uppercase.

#### Create `session.js`

Key functions:

```js
// GM: create a new session
export async function createSession(sessionName)
  // → generates code, writes sessions/{code} to Firestore
  // → starts listening to players/ and events/ subcollections
  // → returns { sessionCode }

// Player: join an existing session
export async function joinSession(sessionCode, displayName)
  // → validates code exists and is active
  // → prompts for display name if not set
  // → writes to sessions/{code}/players/{deviceId}
  // → starts listening for GM broadcasts

// Either: leave/end current session
export async function leaveSession()
export async function endSession(sessionCode)  // GM only

// Push live character state to session (called after any state change)
export async function syncPlayerState()
  // → writes labels, conditions, potentialTrack, teamPool to players/{deviceId}

// Subscribe to session updates (used by GM dashboard)
export function onPlayersUpdate(sessionCode, callback)
export function onEventsUpdate(sessionCode, callback)
```

#### Session UI — Home / Play Views

Add a small session panel to the header (visible on all views once the app loads):

```
[ Session: NOVA-42 ]  [ Connected: 3 players ]  [ Leave ]
```

Or when not in a session:

```
[ GM: Create Session ]  [ Player: Join Session ]
```

**"Create Session" flow (GM):**
1. GM clicks "Create Session"
2. Prompt: enter a session name (e.g. "Friday Night Masks")
3. App generates code, writes to Firestore, shows: **"Session NOVA-42 is live"**
4. GM shares the code verbally or via Discord

**"Join Session" flow (Player):**
1. Player clicks "Join Session"
2. Prompt for display name (if not already set)
3. Prompt for session code
4. App validates code → joins → shows: **"Joined NOVA-42 — GM can now see you"**

#### Player State Sync

When a player is in a session, every state change that affects labels, conditions, potential, or team pool also calls `syncPlayerState()`. This is the only addition to the existing save flow — one extra function call after each mutation. Character data itself stays in localStorage; only the summary fields go to Firestore.

**Result:** GM creates a code, players join. The session is linked.

---

### Phase 4 — GM Party Dashboard
**Effort: 4–6 hours | Complexity: Medium**

The GM's live view of the whole party.

#### Create `ui/party-dashboard.js`

New section in the GM Console view. Shows a card per connected player, live-updated via Firestore `onSnapshot()`:

```
┌──────────────────────────────────────────────────────────────┐
│  ● Alex — The Nova              Last seen: just now          │
│  Labels:  D:+1  Fr:+2  Sa:-1  Su:+0  Mu:+1                 │
│  Conditions: [Afraid] [Guilty]                               │
│  Potential:  ●●●○○                                           │
│  Last Roll:  Unleash Your Powers  →  7-9   (3 min ago)      │
└──────────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────────┐
│  ● Jordan — The Bull            Last seen: just now          │
│  Labels:  D:+2  Fr:0  Sa:+1  Su:-1  Mu:+0                  │
│  Conditions: (none)                                          │
│  Potential:  ●○○○○                                           │
│  Last Roll:  Directly Engage  →  10+   (8 min ago)          │
└──────────────────────────────────────────────────────────────┘
```

- Green dot = active in last 2 minutes. Grey dot = away.
- Conditions shown as pills, only marked ones visible.
- "Last Roll" pulled from the events/ subcollection.
- Cards re-render on every Firestore snapshot — no polling.

#### Roll Broadcasting

When a player rolls (in `roll-panel.js` / `app.js` resolve function), if they're in a session, write a roll event to Firestore:

```js
// After resolving a roll:
if (inSession()) {
  broadcastEvent({
    type: 'roll',
    fromDisplayName: getDisplayName(),
    data: {
      moveName,
      total,
      tier,       // '10+', '7-9', '6-'
      diceSum,
      modifier,
    }
  });
}
```

GM sees this appear in the party dashboard event log in real time.

#### GM Broadcast to Players

Simple text field + "Broadcast" button in GM Console. Writes a `gm_broadcast` event to Firestore. Players see it as a toast notification:

```
┌──────────────────────────────────────┐
│  📣 GM: "The villain escapes into    │
│  the subway. You have one round."    │
└──────────────────────────────────────┘
```

**Result:** GM sees all player state live. Players receive GM announcements. The app is now a real play tool.

---

### Phase 5 — Polish & Quality of Life
**Effort: 3–5 hours**

These ship after the core session features are solid:

**Multiple characters per browser** — localStorage currently holds one character under a single key. Add a character picker: save characters as an array keyed by character ID, let players switch between them from the home screen. Useful for campaigns with alternates or for players who run different characters week to week.

**Nova burn cap** — verify and enforce that the Nova's burn value is replaced (not added to) when Burn Radically generates new burn. Cap burn at the value generated by the move (3 on 10+, 2 on miss), don't accumulate.

**Session roll history** — within an active session, show the GM a scrollable log of all rolls this session with timestamps, move names, and tiers. Persists until the session is ended.

**Session auto-rejoin** — if a player closes the tab mid-session, store the active session code in localStorage. On next visit, prompt: *"Rejoin NOVA-42?"* so they don't have to re-enter the code.

**Offline banner** — if Firestore is unreachable, show a subtle banner: *"Live sync unavailable — playing locally"*. The app still works; the GM just won't see updates until connection is restored.

**Presence timeout** — if a player's `lastSeen` timestamp is more than 5 minutes old, show their card greyed out with "Away" instead of a green dot.

---

## Session UX Flow (at the table)

```
1. GM opens app → clicks "Create Session" → names it "Friday Night"
2. App generates code: NOVA-42. GM reads it aloud or pastes in Discord.
3. Players open app → click "Join Session" → enter display name + code NOVA-42
4. GM console shows player cards appear as each person joins.
5. Play begins. Every roll a player makes shows up on the GM's dashboard instantly.
6. GM uses "Broadcast" to push hard moves or scene descriptions to all players.
7. End of session: GM clicks "End Session". Session is marked ended. Characters
   remain in each player's localStorage exactly as they were.
```

---

## Full Dependency Order

```
Phase 1 (Deploy to Netlify) — no dependencies, do this first
    ↓
Phase 2 (Anonymous Identity) — requires Firebase project setup
    ↓
Phase 3 (Session Codes) — requires Phase 2
    ↓
Phase 4 (Party Dashboard) — requires Phase 3
    ↓
Phase 5 (Polish) — requires Phase 4; items can ship independently
```

---

## Estimated Effort

| Phase | Effort |
|---|---|
| 1 — Deploy | ~30 min |
| 2 — Anonymous Identity | 2–3 hrs |
| 3 — Session Codes | 5–7 hrs |
| 4 — Party Dashboard | 4–6 hrs |
| 5 — Polish | 3–5 hrs |
| **Total** | **~15–22 hrs** |

Realistic target: 3 focused coding sessions.

---

## What NOT to Over-Engineer

- **No user accounts or passwords** — anonymous auth is silent and requires zero UI
- **No cloud storage for characters** — localStorage is the source of truth; Firestore only holds live session summaries
- **No conflict resolution** — players own their own state; GM owns GM data; no two people edit the same document
- **No WebSocket server** — Firestore handles all real-time pub/sub
- **No build system** — Firebase SDK loads via CDN `<script>` tags exactly like the existing app scripts
- **No migration headache** — existing localStorage characters work as-is; session link is additive
