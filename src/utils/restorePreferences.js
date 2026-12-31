import { plants } from "../data/plants.js";
import { languages, preferenceKey } from "../i18n/languages.js";
import { writeSavedPlantIds } from "./savedPlants.js";
import { writeComparisonPlantIds } from "./comparison.js";
import { FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY, writeFlowerBuckState } from "./flowerBucks.js";

const previousOrigin = "https://www.floraseek.org";
const importedKey = "floraseek.importedFromWww";

function parse(value) {
  try { return JSON.parse(value); } catch { return null; }
}

// localStorage is scoped to the host. Import known plant IDs once without
// replacing an existing shortlist or sending preferences to a server.
export function restorePreferences(origin) {
  if (location.origin !== origin || window !== window.top) return;
  let hasTheme;
  try {
    if (localStorage.getItem(importedKey)) return;
    hasTheme = Boolean(localStorage.getItem(FLOWERBUCKS_STORAGE_KEY));
  } catch { return; }

  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.referrerPolicy = "no-referrer";
  frame.src = previousOrigin + "/www-preferences.html";
  const timeout = window.setTimeout(cleanup, 5000);
  function cleanup() {
    window.clearTimeout(timeout);
    window.removeEventListener("message", receive);
    frame.remove();
  }
  function receive({ origin: sourceOrigin, source, data }) {
    if (sourceOrigin !== previousOrigin || source !== frame.contentWindow || data?.type !== "floraseek-preferences") return;
    cleanup();
    try {
      if (localStorage.getItem(importedKey)) return;
      const valid = new Set(plants.map(plant => plant.id));
      let complete = true;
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
      const theme = parse(data.theme);
      if (!hasTheme && theme && typeof theme === "object"
          && localStorage.getItem(LEDGER_KEY) === null && localStorage.getItem(STAGE_KEY) === null
          && !writeFlowerBuckState(theme)) complete = false;
      if (complete) localStorage.setItem(importedKey, "1");
    } catch { /* Quota and privacy settings must never block rendering. */ }
  }
  window.addEventListener("message", receive);
  document.body.appendChild(frame);
}
