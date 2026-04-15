import { JSDOM } from 'jsdom';

// Ensure jsdom's localStorage is properly initialized
// In jsdom 2, the window.localStorage is a proper Storage object
if (typeof window !== 'undefined') {
  // jsdom creates window.localStorage, but we need to make sure it's properly accessible
  // Assign it to global so tests can access localStorage directly
  if (window.localStorage && typeof window.localStorage.clear !== 'function') {
    // jsdom's localStorage is broken - create our own
    const storage = {};
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem(key) {
          return storage[key] || null;
        },
        setItem(key, value) {
          storage[key] = String(value);
        },
        removeItem(key) {
          delete storage[key];
        },
        clear() {
          Object.keys(storage).forEach(key => delete storage[key]);
        },
        get length() {
          return Object.keys(storage).length;
        },
        key(index) {
          return Object.keys(storage)[index] || null;
        },
      },
      writable: false,
      configurable: true,
    });
  }
}
