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
