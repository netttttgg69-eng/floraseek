import { FLOWERBUCKS_EVENT, FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY } from "../utils/flowerBucks.js";
import { startActivity } from "./activity.js";
import { readWallet, transact } from "./wallet.js";

export function connect(publish, isReviewing) {
  let wallet;
  let active = true;
  function refresh() {
    if (!active) return;
    try {
      wallet = readWallet();
    } catch {
      wallet = null;
    }
    publish(wallet);
  }
  function storage(event) {
    if (!event.key || [LEDGER_KEY, STAGE_KEY, FLOWERBUCKS_STORAGE_KEY].includes(event.key)) refresh();
  }
  async function send(action) {
    try {
      return await transact(action);
    } finally {
      // Re-read the authoritative key even if another tab just won a race.
      refresh();
    }
  }
  const quiet = action => send(action).catch(() => { /* Earning never interrupts browsing. */ });
  window.addEventListener("storage", storage);
  window.addEventListener(FLOWERBUCKS_EVENT, refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
  refresh();
  if (wallet && !wallet.ledger && !wallet.pending) quiet({ type: "welcome" });
  const stop = startActivity(() => isReviewing() ? null : wallet, quiet);
  return {
    send, refresh,
    disconnect() {
      active = false;
      stop();
      window.removeEventListener("storage", storage);
      window.removeEventListener(FLOWERBUCKS_EVENT, refresh);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    },
  };
}
