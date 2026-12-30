import { useCallback, useEffect, useRef, useState } from "react";
import { openCompanion } from "../storage/companion.js";
import { readGarden, restoreGarden, saveSpecimen } from "./records.js";

export default function useGarden() {
  const db = useRef(null);
  const channel = useRef(null);
  const generation = useRef(null);
  const [records, setRecords] = useState(null);
  const [unavailable, setUnavailable] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const refresh = useCallback(async () => {
    if (!db.current) return;
    const request = Symbol();
    generation.current = request;
    try {
      const snapshot = await readGarden(db.current);
      if (request === generation.current) {
        setRecords(snapshot);
        setUnavailable(false);
      }
    } catch {
      if (request === generation.current) setUnavailable(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    openCompanion().then(connection => {
      if (!active) return connection.close();
      db.current = connection;
      refresh();
    }).catch(() => { if (active) setUnavailable(true); });
    // The message is only an invalidation signal. Never broadcast records.
    try {
      channel.current = new BroadcastChannel("floraseek-garden-changed");
      channel.current.onmessage = refresh;
    } catch { /* Focus and page restoration also refresh the snapshot. */ }
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      active = false;
      generation.current = null;
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
      channel.current?.close();
      channel.current = null;
      db.current?.close();
      db.current = null;
    };
  }, [attempt, refresh]);

  async function write(operation, input) {
    const result = await operation(db.current, input);
    // Notification is best-effort. A committed change is still successful
    // if the browser closes its message channel during navigation.
    try { channel.current?.postMessage("changed"); } catch { /* Refresh on focus. */ }
    await refresh();
    return result;
  }

  return {
    records, unavailable, refresh,
    retry: () => setAttempt(n => n + 1),
    save: record => write(saveSpecimen, record),
    restore: entries => write(restoreGarden, entries),
    snapshot: () => readGarden(db.current),
  };
}
