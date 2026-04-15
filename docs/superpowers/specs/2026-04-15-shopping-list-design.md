# Shopping List PWA — Design Spec

**Date:** 2026-04-15  
**Status:** Approved

---

## Overview

A Progressive Web App (PWA) shopping list you install on your phone. You speak your shopping items into it while at home; it splits and adds them in real time. At the store you check items off by tapping. No backend, no account, no framework — just a fast, offline-capable web app.

---

## Architecture

**Stack:** Vanilla HTML/CSS/JS — no build step, no framework.

**Files:**
- `index.html` — app shell and UI
- `app.js` — all application logic
- `sw.js` — service worker for offline caching
- `manifest.json` — PWA metadata (name, icons, theme color, `display: standalone`)

**Hosting:** Any static host (GitHub Pages recommended). Installable from Safari (iOS) or Chrome (Android) via "Add to Home Screen."

**Persistence:** `localStorage` as a JSON array of items. No network requests after initial load.

---

## Data Model

```js
// Single item
{ id: string, text: string, checked: boolean, createdAt: number }

// Storage key: "shopping_list"
// Value: JSON.stringify(item[])
```

Order is insertion order. Checked items are sorted to the bottom on render only — storage order is never mutated.

---

## Voice Input

### Trigger
A prominent mic button (bottom-center of screen). Tap to start, tap again to stop. Auto-stops after 4 seconds of silence.

### Speech Recognition
Uses the browser's **Web Speech API** (`SpeechRecognition`) in continuous + interimResults mode.

- While speaking: a live interim transcript preview floats above the list (dimmed, italic).
- On each `isFinal` event: the finalized chunk is processed immediately.

### Item Splitting
Each finalized chunk is split into individual items by:
1. Split on: `,` · `and` · `also` · `plus` · `with`
2. Trim whitespace from each token.
3. Strip leading filler words: `a`, `an`, `the`, `some`, `any` — but keep the rest of the token.
4. Discard empty tokens.

Example: `"milk and a dozen eggs, also some bread"` → `["milk", "dozen eggs", "bread"]`

### Feedback
- Each item animates in (slide + fade from top) as it's added.
- A soft confirmation chime plays per item (generated via Web Audio API — no audio file).

---

## Check-off & List Management

| Gesture | Action |
|---|---|
| Tap item | Toggle checked (strikethrough + dimmed) |
| Swipe left on item | Delete item |
| Long-press item | Delete item (fallback for devices where swipe is tricky) |
| Tap "Clear done" button | Remove all checked items |

Checked items sort to the bottom of the list on every render. A distinct soft tick sound plays on check-off (different tone from the add chime).

---

## PWA Requirements

- `manifest.json`: `display: standalone`, appropriate `theme_color` and `background_color`, at least one icon size (192×192).
- Service worker: cache-first strategy for all app assets so it works fully offline.
- `<meta name="viewport">` and mobile-safe tap targets (min 44px).
- iOS Safari: `<meta name="apple-mobile-web-app-capable">` for full-screen install behavior.

---

## Audio

All sounds generated programmatically with Web Audio API (no external files):

- **Item added chime:** Short ascending tone (~100ms, ~880 Hz, sine wave, fast decay).
- **Item checked tick:** Shorter, lower tone (~60ms, ~440 Hz, sine wave, fast decay).

Sounds respect the device's silent/mute switch where the browser honors it (iOS Safari does not always — acceptable limitation).

---

## Out of Scope

- Multiple lists
- Item quantities or categories
- Cloud sync or sharing
- Undo
- LLM-based parsing
- Voice feedback / text-to-speech
