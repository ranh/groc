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
    if (this._active) return;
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
