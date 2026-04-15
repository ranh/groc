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
  const e = engine;
  engine = null;
  if (e) e.stop();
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
