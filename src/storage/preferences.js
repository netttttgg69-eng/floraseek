// The existing keys are a public contract with www-preferences.html.
// Reads never repair data. A failed write must not emit a success event.
export const PREFERENCE_ERROR = "floraseek-preference-error";

export function readPreference(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writePreference(key, eventName, transform, accepts, { quiet = false } = {}) {
  if (typeof window === "undefined") return null;
  let value;
  try {
    const storage = window.localStorage;
    const raw = storage.getItem(key);
    const previous = raw === null ? undefined : JSON.parse(raw);
    if (raw !== null && !accepts(previous)) throw new Error("Unrecognized preference format");
    value = transform(previous);
    if (!accepts(value)) throw new Error("Invalid preference");
    if (value === previous) return previous;
    storage.setItem(key, JSON.stringify(value));
  } catch {
    if (!quiet) window.dispatchEvent(new CustomEvent(PREFERENCE_ERROR));
    return null;
  }
  window.dispatchEvent(new CustomEvent(eventName, { detail: value }));
  return value;
}

export function uniqueIds(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === "string"))] : [];
}

export function idList(key, eventName) {
  const read = () => uniqueIds(readPreference(key, []));
  const valid = ids => Array.isArray(ids) && ids.every(id => typeof id === "string");
  function write(idsOrUpdate) {
    return writePreference(key, eventName, previous => {
      const ids = typeof idsOrUpdate === "function" ? idsOrUpdate(uniqueIds(previous)) : idsOrUpdate;
      if (!valid(ids)) throw new Error("Invalid list");
      return uniqueIds(ids);
    }, valid);
  }
  return { read, write };
}
