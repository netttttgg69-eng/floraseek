import { backupKinds, exportGarden, parseGarden, restoreGarden, validateGarden } from "./records.js";
import { checkEntry } from "./journal.js";
import { checkCapacity, checkPhoto, photoLimits, photoUsage, readPhotoFile, writePhotoFile } from "./journalPhotos.js";
import { photoChanges } from "./journalStore.js";
import { fields, requireValid } from "./validation.js";

export const fullBackupKinds = [...backupKinds, "journal", "journalPhotos"];

function validate(data, fromFile) {
  fields(data, fullBackupKinds);
  const { journal, journalPhotos, ...base } = data;
  const garden = validateGarden(base, fromFile);
  const parents = new Set(garden.specimens.map(row => row.id));
  const events = new Map(garden.careEvents.map(row => [row.id, row.payload.specimenId]));
  const ids = new Set();
  const referenced = new Set();
  requireValid(Array.isArray(journal) && Array.isArray(journalPhotos));
  const entries = journal.map(row => {
    if (fromFile) fields(row, ["id", "payload"]);
    const entry = checkEntry(row);
    const { specimenId, careEventId, photoId } = entry.payload;
    requireValid(parents.has(specimenId) && !ids.has(entry.id));
    requireValid(!careEventId || events.get(careEventId) === specimenId);
    if (photoId) referenced.add(photoId);
    ids.add(entry.id);
    return entry;
  });
  const photos = journalPhotos.map(row => {
    const photo = checkPhoto(row);
    requireValid(referenced.delete(photo.id));
    return photo;
  });
  if (referenced.size) throw new DOMException("Incomplete journal", "MissingPhotoError");
  checkCapacity(photoUsage(photos));
  return { ...garden, journal: entries, journalPhotos: photos };
}

// A single-plant download is a complete, independently restorable family.
function forPlant(data, id) {
  const result = {};
  for (const kind of fullBackupKinds) {
    if (kind === "journalPhotos") continue;
    result[kind] = data[kind].filter(row => (kind === "specimens" ? row.id : row.payload.specimenId) === id);
  }
  requireValid(result.specimens.length === 1);
  const photos = new Set(result.journal.map(row => row.payload.photoId));
  result.journalPhotos = data.journalPhotos.filter(row => photos.has(row.id));
  return result;
}

export async function encodeBackup(snapshot, specimenId) {
  const data = specimenId ? forPlant(snapshot, specimenId) : snapshot;
  const { journal, journalPhotos, ...base } = data;
  if (!journal.length && !journalPhotos.length) return exportGarden(base);
  const checked = validate(data, false);
  const photos = [];
  for (const row of checked.journalPhotos) photos.push(await writePhotoFile(row));
  return JSON.stringify({ format: "floraseek-garden", version: 3, ...checked, journalPhotos: photos }, null, 2);
}

export async function decodeBackup(text) {
  const { format, version, ...data } = JSON.parse(text);
  if (version !== 3) return parseGarden(text);
  requireValid(format === "floraseek-garden" && Array.isArray(data.journalPhotos)
    && data.journalPhotos.length <= photoLimits.count);
  let bytes = 0;
  const photos = [];
  // Decode sequentially to avoid simultaneous full-size images.
  for (const row of data.journalPhotos) {
    const photo = await readPhotoFile(row);
    bytes += photo.payload.blob.size;
    checkCapacity({ bytes, count: photos.length + 1 });
    photos.push(photo);
  }
  return validate({ ...data, journalPhotos: photos }, true);
}

// Existing plant families are never merged. An absent attachment can be
// repaired only when the existing entry expects exactly that content ID.
function repairs(backup, entries, photos) {
  const ids = new Set();
  for (const row of backup.journal) {
    const { photoId } = row.payload;
    if (photoId && entries.get(row.id)?.payload?.photoId === photoId && !photos.get(photoId)?.payload) ids.add(photoId);
  }
  return ids;
}

export async function repairCount(db, backup) {
  if (!backup.journalPhotos?.length) return 0;
  const { journal, journalPhotos } = await db.snapshotMany(["journal", "journalPhotos"]);
  const index = rows => new Map(rows.map(row => [row.id, row]));
  return repairs(backup, index(journal), index(journalPhotos)).size;
}

export async function restoreBackup(db, data) {
  if (!data.journal) return { count: await restoreGarden(db, data), repaired: 0 };
  const backup = validate(data, true);
  return db.updateCollections(fullBackupKinds, current => {
    const added = new Set(backup.specimens.filter(row => !current.specimens.has(row.id)).map(row => row.id));
    const needed = repairs(backup, current.journal, current.journalPhotos);
    const repaired = needed.size;
    const changes = [];
    for (const kind of [...backupKinds, "journal"]) {
      for (const row of backup[kind]) {
        if (!added.has(kind === "specimens" ? row.id : row.payload.specimenId)) continue;
        if (kind === "journal" && row.payload.photoId) needed.add(row.payload.photoId);
        changes.push({ kind, expectedRevision: 0, ...row });
      }
    }
    const photos = backup.journalPhotos.filter(row => needed.has(row.id));
    changes.push(...photoChanges(current.journalPhotos, photos));
    return { changes, result: { count: added.size, repaired } };
  });
}

export async function downloadBackup(snapshot, specimenId) {
  const text = await encodeBackup(await snapshot(), specimenId);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  link.download = specimenId ? "floraseek-journal.json" : "floraseek-garden.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
