import { displayDate, plantTitle } from "../garden/careLabels.js";

export function plantLabel(t, plant) {
  if (!plant) return t("No linked plant");
  return plantTitle(t, plant);
}

export function entryLabel(locale, entry) {
  return [displayDate(locale, entry.payload.on), entry.payload.note.trim().slice(0, 65)].filter(Boolean).join(" · ");
}
