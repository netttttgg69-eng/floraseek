import {
  FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY,
  claimAvailableDailyFlowerBuckReward, recordActiveFlowerBuckTime,
  selectFlowerBuckTheme, unlockFlowerBuckTheme, writeFlowerBuckState,
} from "../utils/flowerBucks.js";
import { exportRewards, fromLegacy, parseRewards, replay, requireReward, transition } from "./ledger.js";

// Keep each live transaction in one atomic storage item. Serialize the
// read/check/replace cycle across tabs, including before opting in.
async function exclusive(task) {
  if (globalThis.navigator?.locks?.request) return navigator.locks.request(LEDGER_KEY, task);
  // On browsers without Web Locks use an exclusive IndexedDB transaction
  // as a mutex. No garden rows are changed. Fail closed if neither works.
  const { openCompanion } = await import("../storage/companion.js");
  const db = await openCompanion();
  try {
    return await db.updateCollections(["achievements"], () => ({ changes: [], result: task() }));
  } finally {
    db.close();
  }
}

// The old host may respond after another tab has established its own
// rewards. Never overwrite that tab, even if there was no balance at startup.
export function importTransferredTheme(theme) {
  return exclusive(() => {
    if ([FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY].some(key => window.localStorage.getItem(key) !== null)) return true;
    return Boolean(writeFlowerBuckState(fromLegacy(theme).initial));
  });
}

export function readWallet(storage = window.localStorage) {
  const live = storage.getItem(LEDGER_KEY);
  if (live !== null) {
    const ledger = parseRewards(live);
    return { ledger, state: replay(ledger), pending: null };
  }
  const raw = storage.getItem(FLOWERBUCKS_STORAGE_KEY);
  const legacy = fromLegacy(raw === null ? {} : JSON.parse(raw));
  const pending = storage.getItem(STAGE_KEY);
  return { ledger: null, state: legacy.initial, raw, pending };
}

export function preview(wallet, file) {
  requireReward(!wallet.ledger && wallet.pending === null, "StaleReward");
  const candidate = file === undefined ? fromLegacy(wallet.state) : parseRewards(file);
  return { original: wallet.raw, candidate: exportRewards(candidate), imported: file !== undefined };
}

export function pendingPreview(wallet) {
  const pending = JSON.parse(wallet.pending);
  requireReward(pending && typeof pending.imported === "boolean" && typeof pending.candidate === "string"
    && (pending.original === null || typeof pending.original === "string")
    && Object.keys(pending).length === 3 && Object.hasOwn(pending, "original"));
  parseRewards(pending.candidate);
  return pending;
}

// Only an explicit confirmation reaches this code. A failed staging write
// leaves v1 authoritative. A verified live key always takes precedence over
// leftover staging bytes, even after a crash between publish and cleanup.
export function activate(storage, proposal) {
  const before = readWallet(storage);
  const staged = JSON.stringify(proposal);
  requireReward(!before.ledger && before.raw === proposal.original
    && (before.pending === null || before.pending === staged), "StaleReward");
  const ledger = parseRewards(proposal.candidate);
  if (!proposal.imported) {
    requireReward(proposal.candidate === exportRewards(fromLegacy(before.state)), "StaleReward");
  }
  storage.setItem(STAGE_KEY, staged);
  const verified = readWallet(storage);
  requireReward(!verified.ledger && verified.raw === proposal.original && verified.pending === staged, "StaleReward");
  const { candidate } = pendingPreview(verified);
  storage.setItem(LEDGER_KEY, candidate);
  try { storage.removeItem(STAGE_KEY); } catch { /* Live data is already committed. */ }
  return { ledger, state: replay(ledger), pending: null };
}

export function discard(storage, expected) {
  const wallet = readWallet(storage);
  requireReward(!wallet.ledger && wallet.pending !== null && wallet.pending === expected, "StaleReward");
  pendingPreview(wallet);
  storage.removeItem(STAGE_KEY);
  return readWallet(storage);
}

function legacyAction(current, action) {
  switch (action.type) {
    case "welcome":
      claimAvailableDailyFlowerBuckReward();
      break;
    case "activity":
      if (action.original === current.raw) recordActiveFlowerBuckTime(action.ms);
      break;
    case "unlock":
      if (!current.state.unlockedThemes.includes(action.id)) unlockFlowerBuckTheme(action.id);
      break;
    case "select":
      selectFlowerBuckTheme(action.id);
      break;
    default:
      requireReward(false, "StaleReward");
  }
  return readWallet();
}

export async function transact(action) {
  let source;
  if (action.type === "claim") {
    const { readSources } = await import("./eligibility.js");
    source = (await readSources())[action.id];
  }
  return exclusive(() => {
    const storage = window.localStorage;
    if (action.type === "activate") return activate(storage, action.proposal);
    if (action.type === "discard") return discard(storage, action.pending);
    const current = readWallet(storage);
    if (current.pending !== null) {
      if (["activity", "welcome"].includes(action.type)) return current;
      requireReward(false, "PendingImport");
    }
    if (!current.ledger) return legacyAction(current, action);
    if (action.type === "welcome" || (action.type === "activity" && !action.sequence)) return current;
    const updated = transition(current.ledger, { ...action, source });
    if (updated === current.ledger) return current;
    storage.setItem(LEDGER_KEY, exportRewards(updated));
    return { ledger: updated, state: replay(updated), pending: null };
  });
}
