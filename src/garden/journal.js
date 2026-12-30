import { fields, idPattern, newId, requireValid, validDate } from "./validation.js";

export const maxNote = 4000;
export const measures = ["heightCm", "spreadCm", "leafCount"];
export const photoPattern = /^[0-9a-f]{64}$/;

export function newEntry(specimenId, on) {
  return {
    id: specimenId + ":" + newId(), revision: 0,
    payload: { specimenId, on, createdAt: Date.now(), note: "", heightCm: null, spreadCm: null,
      leafCount: null, photoId: "", careEventId: "" },
  };
}

export function checkEntry({ id, payload }) {
  fields(payload, ["specimenId", "on", "createdAt", "note", ...measures, "photoId", "careEventId"]);
  const { specimenId, on, createdAt, note, photoId, careEventId } = payload;
  requireValid(typeof specimenId === "string" && idPattern.test(specimenId)
    && typeof id === "string" && id.startsWith(specimenId + ":") && idPattern.test(id.slice(specimenId.length + 1))
    && on && validDate(on) && Number.isSafeInteger(createdAt) && createdAt >= 0
    && typeof note === "string" && note.length <= maxNote
    && typeof photoId === "string" && (!photoId || photoPattern.test(photoId))
    && typeof careEventId === "string" && (!careEventId || (careEventId.startsWith(specimenId + ":")
      && /^[a-zA-Z0-9_-]{1,128}:[a-zA-Z0-9_-]{1,128}:[1-9]\d{0,15}$/.test(careEventId))));
  for (const key of measures) {
    const value = payload[key];
    requireValid(value === null || (Number.isFinite(value) && value >= 0 && value <= 99999
      && (key === "leafCount" ? Number.isInteger(value) : Number(value.toFixed(2)) === value)));
  }
  requireValid(note.trim() || photoId || measures.some(key => payload[key] !== null));
  return { id, payload };
}

// Store the date the person observed. Do not derive it from a UTC timestamp.
// The independent creation instant breaks same-day ties even after a restore.
export function chronological(a, b) {
  return a.payload.on.localeCompare(b.payload.on) || a.payload.createdAt - b.payload.createdAt
    || a.id.localeCompare(b.id, "en");
}

export function measurementChange(before, after, key) {
  const start = before.payload[key];
  const end = after.payload[key];
  return start === null || end === null ? null : Number((end - start).toFixed(2));
}
