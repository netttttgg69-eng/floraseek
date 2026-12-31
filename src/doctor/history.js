import { openCompanion } from "../storage/companion.js";
import { fields, idPattern, newId, requireValid, validDate } from "../garden/validation.js";
import { checkEntry, chronological } from "../garden/journal.js";
import { photoLimits } from "../garden/journalPhotos.js";
import { checkAnswers, version } from "./guidance.js";

// @ cannot occur in a garden specimen ID.
export const standalone = "@standalone";
export const maxNote = 1200;

async function withStorage(operation) {
  const db = await openCompanion();
  try { return await operation(db); }
  finally { db.close(); }
}

export function checkObservation({ id, payload }) {
  fields(payload, ["version", "day", "specimenId", "journalId", "journalRevision", "answers", "note", "photo"]);
  const { day, specimenId, journalId, journalRevision, answers, note, photo } = payload;
  requireValid(typeof id === "string" && idPattern.test(id) && payload.version === version
    && day && validDate(day) && typeof specimenId === "string"
    && (specimenId === standalone || idPattern.test(specimenId))
    && typeof note === "string" && note.length <= maxNote);
  requireValid(journalId === "" ? journalRevision === 0 :
    specimenId !== standalone && typeof journalId === "string" && journalId.startsWith(specimenId + ":")
    && idPattern.test(journalId.slice(specimenId.length + 1))
    && Number.isSafeInteger(journalRevision) && journalRevision > 0);
  requireValid(photo === null || (photo instanceof Blob && photo.type === "image/jpeg"
    && photo.size > 0 && photo.size <= photoLimits.stored));
  checkAnswers(answers);
  return payload;
}

export function observationBatch({ specimen, journal, answers, note, day, photo, keep }) {
  const specimenId = specimen?.id ?? standalone;
  const payload = {
    version, day, specimenId, journalId: journal?.id ?? "", journalRevision: journal?.revision ?? 0,
    answers, note, photo: keep && photo ? photo : null,
  };
  const id = newId();
  checkObservation({ id, payload });
  const guards = [];
  if (specimen) {
    requireValid(specimenId !== standalone && Number.isSafeInteger(specimen.revision) && specimen.revision > 0);
    guards.push({ kind: "specimens", id: specimenId, expectedRevision: specimen.revision });
  }
  if (journal) {
    checkEntry(journal);
    requireValid(journal.payload.specimenId === specimenId);
    guards.push({ kind: "journal", id: journal.id, expectedRevision: journal.revision });
  }
  return { guards, changes: [{ kind: "doctor", id, expectedRevision: 0, payload }] };
}

export function saveObservation(input) {
  const batch = observationBatch(input);
  return withStorage(db => db.commitBatch(batch));
}

export function deleteObservation(row) {
  checkObservation(row);
  return withStorage(db => db.commit({
    kind: "doctor", id: row.id, expectedRevision: row.revision, payload: null,
  }));
}

export async function readObservations() {
  const rows = await withStorage(db => db.snapshot("doctor"));
  const items = [];
  let unsupported = false;
  for (const row of rows) {
    if (row.deleted) continue;
    try {
      checkObservation(row);
      items.push(row);
    } catch { unsupported = true; }
  }
  items.sort((a, b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id));
  return { items, unsupported };
}

// Load one plant's journal only when a reference is requested. Do not open
// journal photos or copy text into an observation.
export async function journalOptions(specimenId) {
  requireValid(typeof specimenId === "string" && idPattern.test(specimenId));
  const rows = await withStorage(db => db.children("journal", specimenId));
  rows.forEach(checkEntry);
  return rows.sort(chronological).reverse();
}

export async function resolveJournal(payload) {
  const row = await withStorage(db => db.get("journal", payload.journalId));
  if (!row || row.deleted || row.revision !== payload.journalRevision) return null;
  checkEntry(row);
  return row.payload.specimenId === payload.specimenId ? row : null;
}
