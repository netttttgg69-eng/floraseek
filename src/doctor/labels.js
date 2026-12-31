import { byId } from "../garden/catalogue.js";
import { displayDate } from "../garden/careLabels.js";

export function plantLabel(t, plant) {
  if (!plant) return t("No linked plant");
  const { nickname, catalogueId } = plant.payload;
  return nickname.trim() || t(byId.get(catalogueId)?.name ?? catalogueId);
}

export function entryLabel(locale, entry) {
  return [displayDate(locale, entry.payload.on), entry.payload.note.trim().slice(0, 65)].filter(Boolean).join(" · ");
}
