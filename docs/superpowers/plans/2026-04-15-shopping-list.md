# Shopping List PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a voice-input PWA shopping list that splits spoken items in real time and lets you check them off by tapping.

**Architecture:** Vanilla ES-module JS with no build step. Seven focused source modules wired together in `app.js`. Pure-logic modules (`splitter.js`, `storage.js`) are unit-tested with Vitest; browser-API modules are manually tested in Chrome/Safari.

**Tech Stack:** HTML5, CSS, ES Modules, Web Speech API, Web Audio API, localStorage, Vitest (dev-only)

---

## File Map

| File | Responsibility |
|---|---|
| `index.html` | App shell, all CSS, `<script type="module">` entry |
| `manifest.json` | PWA metadata (name, icons, display, theme) |
| `icon.svg` | App icon (SVG cart, works for any size) |
| `sw.js` | Service worker — cache-first offline support |
| `src/storage.js` | `loadList()` / `saveList(items)` — localStorage only |
| `src/splitter.js` | `splitIntoItems(text)` — pure splitting function |
| `src/audio.js` | `playChime()` / `playTick()` — Web Audio API tones |
| `src/list.js` | `renderList(items, onToggle, onDelete)` — DOM only |
| `src/speech.js` | `SpeechEngine` class — Web Speech API wrapper |
| `src/app.js` | Main entry: wires all modules, handles state |
| `vitest.config.js` | Vitest config (jsdom environment) |
| `package.json` | `vitest` devDependency only, `"type": "module"` |
| `tests/splitter.test.js` | Unit tests for `splitIntoItems` |
| `tests/storage.test.js` | Unit tests for `loadList` / `saveList` |

---

## Task 1: Project Scaffold

**Files:**
- Create: `index.html`
- Create: `manifest.json`
- Create: `icon.svg`
- Create: `package.json`
- Create: `vitest.config.js`

- [ ] **Step 1: Create `package.json`**

```json
{
  "type": "module",
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "devDependencies": {
    "vitest": "^2.0.0"
  }
}
```

- [ ] **Step 2: Create `vitest.config.js`**

```js
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'jsdom',
  },
});
```

- [ ] **Step 3: Install dependencies**

Run: `npm install`
Expected: `node_modules/` created, no errors.

- [ ] **Step 4: Create `icon.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="20" fill="#4caf50"/>
  <circle cx="38" cy="78" r="6" fill="white"/>
  <circle cx="66" cy="78" r="6" fill="white"/>
  <polyline points="12,18 26,18 40,62 70,62 82,32 32,32"
    stroke="white" stroke-width="6" fill="none"
    stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

- [ ] **Step 5: Create `manifest.json`**

```json
{
  "name": "Shopping List",
  "short_name": "Shopping",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#4caf50",
  "icons": [
    { "src": "icon.svg", "sizes": "any", "type": "image/svg+xml" }
  ]
}
```

- [ ] **Step 6: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="theme-color" content="#4caf50">
  <link rel="manifest" href="manifest.json">
  <title>Shopping List</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #f0f0f0;
      color: #222;
      overscroll-behavior: none;
    }

    #app {
      display: flex;
      flex-direction: column;
      height: 100dvh;
      max-width: 480px;
      margin: 0 auto;
      background: #f0f0f0;
    }

    header {
      padding: 14px 16px;
      background: #4caf50;
      color: white;
    }

    header h1 {
      font-size: 1.2rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }

    #interim-preview {
      padding: 8px 16px;
      font-style: italic;
      color: #888;
      background: white;
      font-size: 0.9rem;
      border-bottom: 1px solid #e0e0e0;
      min-height: 36px;
    }

    #interim-preview.hidden { display: none; }

    #item-list {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      list-style: none;
      padding: 6px 0;
    }

    .item {
      padding: 15px 16px;
      background: white;
      border-bottom: 1px solid #ececec;
      font-size: 1rem;
      line-height: 1.4;
      cursor: pointer;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      transition: opacity 0.2s, transform 0.15s;
      touch-action: pan-y;
    }

    .item.checked {
      text-decoration: line-through;
      opacity: 0.35;
    }

    .item.new {
      animation: slideIn 0.2s ease-out;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-8px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    footer {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: white;
      border-top: 1px solid #e0e0e0;
      padding-bottom: max(12px, env(safe-area-inset-bottom));
    }

    #clear-done-btn {
      flex: 1;
      padding: 11px 0;
      border: 1px solid #ddd;
      border-radius: 10px;
      background: white;
      font-size: 0.9rem;
      color: #666;
      cursor: pointer;
    }

    #clear-done-btn:active { background: #f5f5f5; }

    #mic-btn {
      width: 56px;
      height: 56px;
      flex-shrink: 0;
      border-radius: 50%;
      background: #4caf50;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
      -webkit-tap-highlight-color: transparent;
    }

    #mic-btn.active {
      background: #e53935;
      animation: pulse 1.2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(229,57,53,0.4); }
      50%       { transform: scale(1.06); box-shadow: 0 0 0 8px rgba(229,57,53,0); }
    }
  </style>
</head>
<body>
  <div id="app">
    <header><h1>Shopping List</h1></header>
    <div id="interim-preview" class="hidden"></div>
    <ul id="item-list"></ul>
    <footer>
      <button id="clear-done-btn">Clear done</button>
      <button id="mic-btn" aria-label="Start voice input">🎤</button>
    </footer>
  </div>
  <script type="module" src="src/app.js"></script>
</body>
</html>
```

- [ ] **Step 7: Commit scaffold**

```bash
git add index.html manifest.json icon.svg package.json vitest.config.js
git commit -m "feat: project scaffold — HTML shell, manifest, vitest config"
```

---

## Task 2: Service Worker

**Files:**
- Create: `sw.js`

- [ ] **Step 1: Create `sw.js`**

```js
const CACHE = 'shopping-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/src/app.js',
  '/src/storage.js',
  '/src/splitter.js',
  '/src/audio.js',
  '/src/list.js',
  '/src/speech.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
```

- [ ] **Step 2: Commit**

```bash
git add sw.js
git commit -m "feat: service worker — cache-first offline support"
```

---

## Task 3: Storage Module

**Files:**
- Create: `src/storage.js`
- Create: `tests/storage.test.js`

- [ ] **Step 1: Create `tests/storage.test.js`**

```js
import { describe, it, expect, beforeEach } from 'vitest';
import { loadList, saveList } from '../src/storage.js';

beforeEach(() => localStorage.clear());

describe('loadList', () => {
  it('returns empty array when nothing stored', () => {
    expect(loadList()).toEqual([]);
  });

  it('returns stored items', () => {
    const items = [{ id: '1', text: 'milk', checked: false, createdAt: 1 }];
    localStorage.setItem('shopping_list', JSON.stringify(items));
    expect(loadList()).toEqual(items);
  });

  it('returns empty array when stored value is corrupted JSON', () => {
    localStorage.setItem('shopping_list', 'not-json{{');
    expect(loadList()).toEqual([]);
  });
});

describe('saveList', () => {
  it('persists items to localStorage', () => {
    const items = [{ id: '2', text: 'eggs', checked: true, createdAt: 2 }];
    saveList(items);
    expect(JSON.parse(localStorage.getItem('shopping_list'))).toEqual(items);
  });

  it('overwrites previous value', () => {
    saveList([{ id: '1', text: 'milk', checked: false, createdAt: 1 }]);
    saveList([]);
    expect(JSON.parse(localStorage.getItem('shopping_list'))).toEqual([]);
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

Run: `npm test`
Expected: FAIL with "Cannot find module '../src/storage.js'"

- [ ] **Step 3: Create `src/storage.js`**

```js
const KEY = 'shopping_list';

export function loadList() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveList(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}
```

- [ ] **Step 4: Run tests — expect PASS**

Run: `npm test`
Expected: all 5 storage tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/storage.js tests/storage.test.js
git commit -m "feat: storage module with unit tests"
```

---

## Task 4: Splitter Module

**Files:**
- Create: `src/splitter.js`
- Create: `tests/splitter.test.js`

- [ ] **Step 1: Create `tests/splitter.test.js`**

```js
import { describe, it, expect } from 'vitest';
import { splitIntoItems } from '../src/splitter.js';

describe('splitIntoItems', () => {
  it('returns single item for plain text', () => {
    expect(splitIntoItems('milk')).toEqual(['milk']);
  });

  it('splits on "and"', () => {
    expect(splitIntoItems('milk and eggs')).toEqual(['milk', 'eggs']);
  });

  it('splits on comma', () => {
    expect(splitIntoItems('milk, eggs, bread')).toEqual(['milk', 'eggs', 'bread']);
  });

  it('splits on "also"', () => {
    expect(splitIntoItems('milk also eggs')).toEqual(['milk', 'eggs']);
  });

  it('splits on "plus"', () => {
    expect(splitIntoItems('milk plus eggs')).toEqual(['milk', 'eggs']);
  });

  it('splits on "with"', () => {
    expect(splitIntoItems('pasta with sauce')).toEqual(['pasta', 'sauce']);
  });

  it('strips leading filler words', () => {
    expect(splitIntoItems('some milk and a dozen eggs')).toEqual(['milk', 'dozen eggs']);
  });

  it('strips "the" and "an"', () => {
    expect(splitIntoItems('the bread and an apple')).toEqual(['bread', 'apple']);
  });

  it('handles mixed separators', () => {
    expect(splitIntoItems('milk and a dozen eggs, also some bread'))
      .toEqual(['milk', 'dozen eggs', 'bread']);
  });

  it('returns empty array for empty string', () => {
    expect(splitIntoItems('')).toEqual([]);
  });

  it('discards tokens that are only whitespace', () => {
    expect(splitIntoItems('  and  ')).toEqual([]);
  });

  it('is case-insensitive for separators', () => {
    expect(splitIntoItems('milk AND eggs')).toEqual(['milk', 'eggs']);
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

Run: `npm test`
Expected: FAIL with "Cannot find module '../src/splitter.js'"

- [ ] **Step 3: Create `src/splitter.js`**

```js
const SPLIT_RE = /\band\b|\balso\b|\bplus\b|\bwith\b|,/gi;
const FILLER_RE = /^(?:a|an|the|some|any)\s+/i;

export function splitIntoItems(text) {
  return text
    .split(SPLIT_RE)
    .map(t => t.trim().replace(FILLER_RE, '').trim())
    .filter(t => t.length > 0);
}
```

- [ ] **Step 4: Run tests — expect PASS**

Run: `npm test`
Expected: all 12 splitter tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/splitter.js tests/splitter.test.js
git commit -m "feat: splitter module with unit tests"
```

---

## Task 5: Audio Module

**Files:**
- Create: `src/audio.js`

No unit tests — Web Audio API is a browser API. Manually verified in Task 9.

- [ ] **Step 1: Create `src/audio.js`**

```js
let ctx = null;

function getCtx() {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function playTone(freq, duration) {
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.type = 'sine';
  osc.frequency.value = freq;
  const t = ac.currentTime;
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.start(t);
  osc.stop(t + duration);
}

/** Short ascending chime — plays when an item is added. */
export function playChime() {
  playTone(880, 0.15);
}

/** Short tick — plays when an item is checked/unchecked. */
export function playTick() {
  playTone(440, 0.08);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/audio.js
git commit -m "feat: audio module — Web Audio API chime and tick"
```

---

## Task 6: List Rendering

**Files:**
- Create: `src/list.js`

No unit tests — DOM manipulation. Manually verified in Task 9.

Note: the list is cleared by removing children one by one (never setting innerHTML) to avoid any XSS risk and to keep the approach reviewable.

- [ ] **Step 1: Create `src/list.js`**

```js
/**
 * Renders items into #item-list.
 * Checked items sort to the bottom.
 * Calls onToggle(id) on tap, onDelete(id) on swipe-left or long-press.
 * Pass newId to apply the slide-in animation to the newly added item.
 */
export function renderList(items, onToggle, onDelete, newId = null) {
  const ul = document.getElementById('item-list');

  // Clear existing children without using innerHTML
  while (ul.firstChild) ul.removeChild(ul.firstChild);

  const sorted = [
    ...items.filter(i => !i.checked),
    ...items.filter(i => i.checked),
  ];

  for (const item of sorted) {
    ul.appendChild(createItemEl(item, onToggle, onDelete, item.id === newId));
  }
}

function createItemEl(item, onToggle, onDelete, isNew) {
  const li = document.createElement('li');
  li.className = 'item' + (item.checked ? ' checked' : '') + (isNew ? ' new' : '');
  li.dataset.id = item.id;
  li.textContent = item.text; // textContent — never innerHTML

  // Tap → toggle
  li.addEventListener('click', () => onToggle(item.id));

  // Long-press → delete (600 ms)
  let pressTimer = null;
  li.addEventListener('pointerdown', () => {
    pressTimer = setTimeout(() => {
      pressTimer = null;
      onDelete(item.id);
    }, 600);
  });
  const cancelPress = () => { clearTimeout(pressTimer); pressTimer = null; };
  li.addEventListener('pointerup', cancelPress);
  li.addEventListener('pointercancel', cancelPress);

  // Swipe-left → delete (>80 px horizontal, <40 px vertical drift)
  let touchStartX = null;
  let touchStartY = null;
  li.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  li.addEventListener('touchend', e => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
    touchStartX = null;
    touchStartY = null;
    if (dx < -80 && dy < 40) {
      cancelPress();
      onDelete(item.id);
    }
  });

  return li;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/list.js
git commit -m "feat: list rendering — tap toggle, swipe/long-press delete"
```

---

## Task 7: Speech Engine

**Files:**
- Create: `src/speech.js`

No unit tests — Web Speech API is browser-only. Manually verified in Task 9.

- [ ] **Step 1: Create `src/speech.js`**

```js
import { splitIntoItems } from './splitter.js';

const SILENCE_MS = 4000;

export class SpeechEngine {
  /**
   * @param {{ onItem: (text: string) => void,
   *           onInterim: (text: string) => void,
   *           onStop: () => void }} callbacks
   */
  constructor({ onItem, onInterim, onStop }) {
    this.onItem = onItem;
    this.onInterim = onInterim;
    this.onStop = onStop;
    this._recognition = null;
    this._silenceTimer = null;
    this._active = false;
  }

  start() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert('Speech recognition is not supported in this browser.\nTry Chrome or Safari.');
      return;
    }

    this._active = true;
    const r = new SR();
    r.continuous = true;
    r.interimResults = true;
    r.lang = 'en-US';
    this._recognition = r;

    r.onresult = event => {
      this._resetSilence();
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          splitIntoItems(result[0].transcript).forEach(text => this.onItem(text));
        } else {
          interim += result[0].transcript;
        }
      }
      this.onInterim(interim);
    };

    // Restart automatically if the browser ends recognition while still active
    r.onend = () => {
      if (this._active) r.start();
    };

    r.onerror = event => {
      // 'no-speech' and 'aborted' are benign; anything else stops recording
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        this.stop();
      }
    };

    r.start();
    this._resetSilence();
  }

  stop() {
    this._active = false;
    clearTimeout(this._silenceTimer);
    if (this._recognition) {
      this._recognition.onend = null; // prevent auto-restart
      this._recognition.stop();
      this._recognition = null;
    }
    this.onInterim('');
    this.onStop();
  }

  _resetSilence() {
    clearTimeout(this._silenceTimer);
    this._silenceTimer = setTimeout(() => this.stop(), SILENCE_MS);
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/speech.js
git commit -m "feat: speech engine — continuous recognition, 4s silence timeout"
```

---

## Task 8: App Entry Point

**Files:**
- Create: `src/app.js`

- [ ] **Step 1: Create `src/app.js`**

```js
import { loadList, saveList } from './storage.js';
import { renderList } from './list.js';
import { playChime, playTick } from './audio.js';
import { SpeechEngine } from './speech.js';

// ── State ──────────────────────────────────────────────────────────────────
let items = loadList();

function save() { saveList(items); }
function render(newId = null) { renderList(items, toggleItem, deleteItem, newId); }

// ── Item operations ────────────────────────────────────────────────────────
function addItem(text) {
  const item = { id: crypto.randomUUID(), text, checked: false, createdAt: Date.now() };
  items.unshift(item);
  save();
  render(item.id);
  playChime();
}

function toggleItem(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  item.checked = !item.checked;
  save();
  render();
  playTick();
}

function deleteItem(id) {
  items = items.filter(i => i.id !== id);
  save();
  render();
}

// ── Voice ──────────────────────────────────────────────────────────────────
const micBtn = document.getElementById('mic-btn');
const interimEl = document.getElementById('interim-preview');
let engine = null;
let recording = false;

function startRecording() {
  recording = true;
  micBtn.classList.add('active');
  engine = new SpeechEngine({
    onItem: text => addItem(text),
    onInterim: text => {
      interimEl.textContent = text;
      interimEl.classList.toggle('hidden', !text);
    },
    onStop: stopRecording,
  });
  engine.start();
}

function stopRecording() {
  if (!recording) return;
  recording = false;
  micBtn.classList.remove('active');
  interimEl.textContent = '';
  interimEl.classList.add('hidden');
  if (engine) { engine.stop(); engine = null; }
}

micBtn.addEventListener('click', () => {
  if (recording) stopRecording(); else startRecording();
});

// ── Clear done ─────────────────────────────────────────────────────────────
document.getElementById('clear-done-btn').addEventListener('click', () => {
  items = items.filter(i => !i.checked);
  save();
  render();
});

// ── Init ───────────────────────────────────────────────────────────────────
render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
```

- [ ] **Step 2: Run all tests — expect PASS**

Run: `npm test`
Expected: all storage + splitter tests pass (app.js has no unit tests — it's the browser entry point).

- [ ] **Step 3: Commit**

```bash
git add src/app.js
git commit -m "feat: app entry point — wires all modules, service worker registration"
```

---

## Task 9: Manual Browser Verification

No code changes. Open the app in Chrome (DevTools → mobile emulation, or a real phone) and verify each behaviour.

- [ ] **Step 1: Serve the app locally**

Run: `npx serve .`
Open: `http://localhost:3000` in Chrome.

- [ ] **Step 2: Seed test data and verify rendering**

Open DevTools Console and run:
```js
localStorage.setItem('shopping_list', JSON.stringify([
  { id: '1', text: 'milk', checked: false, createdAt: 1 },
  { id: '2', text: 'eggs', checked: true,  createdAt: 2 },
]));
location.reload();
```
Expected: "milk" appears first (unchecked), "eggs" below it (checked + dimmed + strikethrough).

- [ ] **Step 3: Verify tap-to-toggle**

Tap "milk". Expected: moves to bottom, gets strikethrough + dimmed. Tap again → returns to top, unchecked.

- [ ] **Step 4: Verify swipe-to-delete**

Swipe left on an item (>80 px, mostly horizontal). Expected: item removed, list re-renders.

- [ ] **Step 5: Verify long-press-to-delete**

Hold an item for ~0.7 s without moving. Expected: item removed.

- [ ] **Step 6: Verify "Clear done"**

Check off 2 items, tap "Clear done". Expected: checked items removed, unchecked items remain.

- [ ] **Step 7: Verify voice input**

Tap mic button (turns red + pulses). Say: "milk and a dozen eggs, also some bread".
Expected:
- Interim text appears in preview area while speaking.
- Three items animate in: "milk", "dozen eggs", "bread".
- A chime plays for each item.
- Mic auto-stops after 4 seconds of silence.

- [ ] **Step 8: Verify audio**

Tap mic, say one item — expect chime. Tap item to check it — expect tick (lower pitch).

- [ ] **Step 9: Verify PWA install prompt**

In Chrome DevTools → Application → Manifest: name, icon, `display: standalone` should all appear. Application → Service Workers: worker should be activated.

- [ ] **Step 10: Verify offline**

DevTools → Network → check "Offline". Reload. Expected: app loads from cache, list is intact.

- [ ] **Step 11: Commit verification note**

```bash
git commit --allow-empty -m "chore: manual browser verification complete"
```

---

## Task 10: GitHub Pages Deployment

- [ ] **Step 1: Create GitHub repository**

Go to github.com → New repository → name it `shopping` → public → no README (repo already has commits).

- [ ] **Step 2: Push to GitHub**

```bash
git remote add origin https://github.com/<YOUR_USERNAME>/shopping.git
git branch -M main
git push -u origin main
```
Replace `<YOUR_USERNAME>` with your GitHub username.

- [ ] **Step 3: Enable GitHub Pages**

Repo Settings → Pages → Source: "Deploy from a branch" → Branch: `main` / `/ (root)` → Save.
Expected: app live at `https://<YOUR_USERNAME>.github.io/shopping/` after ~60 seconds.

- [ ] **Step 4: Fix sub-path if needed**

GitHub Pages serves under `/shopping/` not `/`. Update two files:

`manifest.json` — change `start_url`:
```json
"start_url": "/shopping/"
```

`sw.js` — prefix every ASSETS entry with `/shopping/`:
```js
const ASSETS = [
  '/shopping/',
  '/shopping/index.html',
  '/shopping/manifest.json',
  '/shopping/icon.svg',
  '/shopping/src/app.js',
  '/shopping/src/storage.js',
  '/shopping/src/splitter.js',
  '/shopping/src/audio.js',
  '/shopping/src/list.js',
  '/shopping/src/speech.js',
];
```

Also update the `register` call in `src/app.js`:
```js
navigator.serviceWorker.register('/shopping/sw.js').catch(() => {});
```

- [ ] **Step 5: Commit and push sub-path fix**

```bash
git add manifest.json sw.js src/app.js
git commit -m "fix: update paths for GitHub Pages sub-path deployment"
git push
```

- [ ] **Step 6: Install on phone**

iOS Safari: open URL → Share → "Add to Home Screen".
Android Chrome: open URL → three-dot menu → "Add to Home Screen".
Expected: app icon on home screen, opens full-screen with no browser chrome.
