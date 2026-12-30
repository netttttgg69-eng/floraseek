// One pair of native listeners per active list, regardless of catalogue size.
// Snapshots keep their identity until the ordered list actually changes.
export function createListStore(key, eventName, read) {
  const subscribers = new Set();
  let ids;
  function snapshot() {
    return ids ??= read();
  }
  function refresh() {
    const next = read();
    if (ids?.length === next.length && next.every((id, i) => id === ids[i])) return;
    ids = next;
    subscribers.forEach(notify => notify());
  }
  function onStorage(event) {
    if (event.key === null || event.key === key) refresh();
  }
  function subscribe(notify) {
    if (!subscribers.size) {
      window.addEventListener(eventName, refresh);
      window.addEventListener("storage", onStorage);
      // Cover a www import or a tab update between render and subscribe.
      refresh();
    }
    subscribers.add(notify);
    return () => {
      subscribers.delete(notify);
      if (subscribers.size) return;
      window.removeEventListener(eventName, refresh);
      window.removeEventListener("storage", onStorage);
      ids = undefined;
    };
  }
  return { subscribe, snapshot };
}
