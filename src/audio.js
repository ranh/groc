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
