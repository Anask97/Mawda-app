# مودّة · Mawadda

A warm, cinematic evening connection **game** for married couples. Arabic-first (full RTL) with an English toggle.
Not therapy — a small nightly ritual two spouses look forward to.

> "I can't wait to see what she guessed about me."

## Run it

Requires Node.js ≥ 22.5 (uses the built-in `node:sqlite`, no native builds).

```bash
npm install
npm run build      # build the client into dist/
npm start          # http://localhost:8787  (SQLite file in ./data/)
```

Development (API with watch + Vite dev server with proxy):

```bash
npm run dev        # http://localhost:5173
npm test           # server tests: privacy, reveal, resting garden, chapters, demo
```

Single-browser preview (no server — the real routes and game engine run in the page on sql.js, data in localStorage):

```bash
npm run build:preview   # → dist-preview/, a static folder you can host anywhere
```

On the welcome screen, **"Try it with a demo couple"** creates a sample couple (Omar & Layla) with a short
garden history, a resting stretch, a memory in Our Story, a wrapped du'a in the gift box, and tonight's card
already played by the "partner" — so the reveal happens the moment you play. Settings → "switch to Layla's side"
lets you play from both sides.

## The one principle: pull without punishment

These are enforced in the server, not just the UI:

| Rule | Where |
| --- | --- |
| A partner's answer is never returned until **both** have played | `roundView()` in `server/game.js` |
| Nothing ever says whether the partner has or hasn't played — the partner's view is byte-identical either way | tested in `tests/game.test.js` |
| Catch-up cards are shown based only on *your* state, so they leak nothing | `todayView()` |
| The garden never dies: missed days make it **rest**, then welcome you back; the counter never decreases | `gardenSummary()` |
| No points between spouses, no leaderboard; matches are framed as "you really know her" / "something new to learn" | `src/screens/Reveal.jsx` |
| No AI anywhere. Words are written, owned and sent only by their author | — |
| Gifts (appreciation, du'a) stay wrapped until the recipient unwraps them; they arrive "this evening" (18:00 local) | `submitEntry()`, `/api/gifts` |
| Private reflections and gratitude notes are owner-only; a note is shared only if its author gifts it | `/api/private/*` |
| "Rewrite it" is fully client-side: nothing saved, nothing sent | `src/screens/Private.jsx` |
| The support page is static, never notifies anyone, never claims to detect anything | `src/screens/Support.jsx` |

## What's inside

- **Six rotating game types**: Guess Me (signature), This-or-That / Who's-more-likely (5 quick-fire), Scenario Cards,
  Memory Lane (→ Our Story timeline), Appreciation Toss (wrapped gift), Du'a Exchange — plus the private Rewrite It drill.
- **Content bank** (`shared/content.js`): 135 bilingual items, 44 guidance lines (micro-tips and sourced Qur'an/hadith
  reflections), 17 off-screen nudges. Gender-aware templates (`{u:…|…}`, `{p:…|…}`, `{pn}`) so Arabic addresses each
  spouse correctly, and the guess step shows the prompt *as your spouse sees it*. Items rotate per couple without repeats.
- **Journey**: 7 chapters × 5 evenings (Communication → Knowing Each Other → Appreciation → In-laws & Boundaries →
  Facing Challenges → Keeping the Spark → Faith Together), then the Open Garden. Any chapter can be opened early.
- **The garden**: hand-built SVG tree, one bloom per evening played together, coloured by game type, swaying under
  a moon with fireflies; rests (buds close, mist) when evenings are missed. Tap a bloom to relive that night.
- **Private space**: 60-second muhasabah, gratitude notes (keep or gift), gift box.
- **Motion & feel**: 3D flip reveal, gold bloom + haptic + synthesized chime on a match, envelope and wax-seal,
  gift wrap/unwrap, du'a light rising. Respects `prefers-reduced-motion`. Fonts bundled locally (Amiri, IBM Plex Sans
  Arabic, Cormorant Garamond, Inter) — no third-party requests.
- **Realtime**: visibility-aware polling, so the reveal appears without a refresh.

## Between us — the depth layer

The evening game builds closeness; **"Between us"** (`بيننا`) is for the hard moments. Built from the research
file (Gottman, PREP, Finkel, the >100% effort effect, the "unfinished transition" in roles, muhasabah, shura, 4:35).
No AI: matching is transparent rules, and every word a spouse sees was written by the other spouse.

- **The mirror** — a private, structured reflection on one hard moment:
  - It starts with three safety questions. These are never saved, and any "yes" stops the exercise: someone who is afraid is never asked to look for their share.
  - Then it walks through:
    - facts only (the "camera test");
    - feelings and needs;
    - the story I told myself;
    - which of the **four horsemen** showed up *from me*, and how I move when it gets heavy (push, withdraw, attack, appease);
    - **my part in the cycle**, and a gentle request.
  - It ends with your cycle (from your side only), the antidote to each horseman, the >100% reminder, and **"a case like yours"**. That case is one of 13 illustrative couples drawn as a loop, with what helped them and a sourced reflection, matched by topic, horsemen and pattern.
  - There is a quick-exit button. The mirror stays on the device unless you share part of it.
- **A calm conversation** — invite your spouse, sharing only the sections you tick:
  - They do their own mirror first.
  - Both sides open together, section by section, followed by a speaker–listener + shura guide and a note on flooding (take a 20-minute break).
  - Nothing ever says whether the other has shared.
- **Understanding each other**:
  - The *love menu*: five kinds of love, rate your own and guess your spouse's top two. Framed as a menu rather than a single "language", per Impett et al. 2024.
  - *Load & roles*: who carries each visible and invisible task now, and who should. It shows the >100% effect and the topics worth a shura conversation.
  - Both are sealed until both of you answer.
- **Private, device-only**:
  - A conflict-style self-reflection inspired by the four horsemen. It is not a diagnostic test.
  - A monthly relationship pulse: the 3-item Kansas Marital Satisfaction scale, with your own trend.

Server: `server/depth.js` (same privacy rule as rounds, tested in `tests/depth.test.js`). Content: `shared/depth.js`.

## Structure

```
shared/   content bank + template renderer (used by server and client)
server/   Express API, SQLite schema, game engine, auth (scrypt, httpOnly session cookie), demo seeder
src/      React client — screens/, components/ (Garden, UI), i18n, sound/haptics
tests/    node:test API tests
```

## Data & privacy

Minimal data: a display name, username, password hash, and "husband/wife" (only for correct Arabic grammar).
No email or phone. Accounts can be fully deleted from Settings.
