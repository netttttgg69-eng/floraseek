import { plants } from "../data/plants.js";
import { languages, preferenceKey } from "../i18n/languages.js";
import { writeSavedPlantIds } from "./savedPlants.js";
import { writeComparisonPlantIds } from "./comparison.js";
import { FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY } from "../rewards/shared.js";

const previousOrigin = "https://www.floraseek.org";
const importedKey = "floraseek.importedFromWww";

// A new visitor may already have a balance on the old host. Give the
// existing bridge a chance to finish before issuing a welcome reward.
export let rewardTransfer;

function parse(value) {
  try { return JSON.parse(value); } catch { return null; }
}

// localStorage is scoped to the host. Import known plant IDs once without
// replacing an existing shortlist or sending preferences to a server.
export function restorePreferences(origin) {
  if (location.origin !== origin || window !== window.top) return;
  let finish = () => {};
  try {
    if (localStorage.getItem(importedKey)) return;
    if ([FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY].every(key => localStorage.getItem(key) === null)) {
      rewardTransfer = new Promise(resolve => { finish = resolve; });
    }
  } catch { return; }

  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.referrerPolicy = "no-referrer";
  frame.src = previousOrigin + "/www-preferences.html";
  const timeout = window.setTimeout(() => { cleanup(); finish(); }, 5000);
  function cleanup() {
    window.clearTimeout(timeout);
    window.removeEventListener("message", receive);
    frame.remove();
  }
  async function receive({ origin: sourceOrigin, source, data }) {
    if (sourceOrigin !== previousOrigin || source !== frame.contentWindow || data?.type !== "floraseek-preferences") return;
    cleanup();
    try {
      if (localStorage.getItem(importedKey)) return;
      const valid = new Set(plants.map(plant => plant.id));
      let complete = true;
      const theme = parse(data.theme);
      if (rewardTransfer && theme && typeof theme === "object") {
        try {
          const { importTransferredTheme } = await import("../rewards/wallet.js");
          complete = await importTransferredTheme(theme);
        } catch { complete = false; }
      }
      const merge = (raw, write) => {
        const ids = parse(raw);
        if (!Array.isArray(ids)) return;
        const additions = ids.filter(id => valid.has(id));
        if (additions.length && !write(current => [...current, ...additions])) complete = false;
      };
      merge(data.saved, writeSavedPlantIds);
      merge(data.compared, writeComparisonPlantIds);
      if (!localStorage.getItem(preferenceKey) && languages.some(({ code }) => code === data.language)) {
        localStorage.setItem(preferenceKey, data.language);
      }
      if (complete) localStorage.setItem(importedKey, "1");
    } catch { /* Quota and privacy settings must never block rendering. */ }
    finally { finish(); }
  }
  window.addEventListener("message", receive);
  document.body.appendChild(frame);
}
