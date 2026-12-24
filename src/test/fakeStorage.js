/* Small test helpers shared by unit tests.
   Tests inject fake storage instead of using a DOM, so no jsdom is needed. */

export function createFakeStorage(initial = {}) {
  const items = new Map(Object.entries(initial));
  const writes = [];
  const control = {
    failGet: false,
    failSet: false,
    failKeys: new Set(),
  };

  return {
    control,
    writes,
    getItem(key) {
      if (control.failGet) {
        throw new Error('Simulated read failure');
      }
      return items.has(key) ? items.get(key) : null;
    },
    setItem(key, value) {
      if (control.failSet || control.failKeys.has(key)) {
        throw new Error('Simulated write failure');
      }
      writes.push({ key, value: String(value) });
      items.set(key, String(value));
    },
    removeItem(key) {
      items.delete(key);
    },
    read(key) {
      return items.has(key) ? items.get(key) : null;
    },
    writeCount(key) {
      return writes.filter((write) => write.key === key).length;
    },
  };
}

export function createFakeEventTarget() {
  const listeners = new Map();
  return {
    addEventListener(type, listener) {
      if (!listeners.has(type)) {
        listeners.set(type, []);
      }
      listeners.get(type).push(listener);
    },
    dispatch(type) {
      for (const listener of listeners.get(type) ?? []) {
        listener({ type });
      }
    },
  };
}

export function makeEnvelopeText(data, schemaVersion = 1) {
  return JSON.stringify({ schemaVersion, data });
}
