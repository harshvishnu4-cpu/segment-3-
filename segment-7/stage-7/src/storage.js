// Progress kept on this device only (localStorage). If the browser will not
// store it, the stage carries on from memory and says so once.

export function createStore(key) {
  let available = true;
  try {
    const probe = `${key}.probe`;
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
  } catch {
    available = false;
  }
  return {
    available: () => available,
    load() {
      if (!available) return null;
      try {
        return JSON.parse(localStorage.getItem(key));
      } catch {
        return null;
      }
    },
    save(value) {
      if (!available) return;
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        available = false; // full or blocked: carry on from memory
      }
    },
    clear() {
      try {
        localStorage.removeItem(key);
      } catch {
        /* nothing to clear */
      }
    },
  };
}
