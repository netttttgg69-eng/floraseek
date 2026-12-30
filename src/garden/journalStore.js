import { checkEvent } from "./care.js";
import { checkEntry, chronological } from "./journal.js";
import { checkCapacity, checkPhoto, photoUsage } from "./journalPhotos.js";
import { requireValid } from "./validation.js";

export async function readJournal(db, specimenId) {
  const { journal, journalPhotos, careEvents } = await db.snapshotMany(
    ["journal", "journalPhotos", "careEvents"], { journal: specimenId, careEvents: specimenId });
  journal.forEach(checkEntry);
  careEvents.forEach(checkEvent);
  const photos = new Map(journalPhotos.map(row => [row.id, checkPhoto(row)]));
  careEvents.sort((a, b) => b.payload.on.localeCompare(a.payload.on) || b.updatedAt - a.updatedAt);
  return {
    entries: journal.sort(chronological), photos, usage: photoUsage(journalPhotos),
    events: new Map(careEvents.map(row => [row.id, row.payload])),
  };
}

function conflict() {
  throw new DOMException("Journal changed", "VersionError");
}

// Apply additions after removals to allow a same-size replacement at the cap.
// A tombstone may be reused only for the exact same photo content ID.
export function photoChanges(current, additions, removeId = "") {
  const usage = photoUsage(current.values());
  const changes = [];
  const removed = current.get(removeId);
  if (removed && !removed.deleted) {
    usage.bytes -= removed.payload.blob.size;
    usage.count--;
    changes.push({ kind: "journalPhotos", id: removeId, expectedRevision: removed.revision, payload: null });
  }
  for (const photo of additions) {
    const { id, payload } = checkPhoto(photo);
    const previous = current.get(id);
    if (previous && !previous.deleted) continue;
    usage.bytes += payload.blob.size;
    usage.count++;
    changes.push({ kind: "journalPhotos", id, expectedRevision: previous?.revision ?? 0, payload });
  }
  if (additions.length) checkCapacity(usage);
  return changes;
}

export function saveEntry(db, { plant, entry, photo, remove = false }) {
  const { id, revision, payload } = entry;
  requireValid(!plant.payload.archived && payload.specimenId === plant.id && id.startsWith(plant.id + ":"));
  if (!remove) checkEntry(entry);
  const change = { kind: "journal", id, expectedRevision: revision, payload: remove ? null : payload };
  const eventId = remove ? "" : payload.careEventId;
  const photoId = remove ? "" : payload.photoId;
  // A new text observation needs no attachment scan or photo APIs.
  if (revision === 0 && !photoId && !eventId && !remove) {
    return db.commitBatch({ guards: [{ kind: "specimens", id: plant.id, expectedRevision: plant.revision }], changes: [change] });
  }
  const kinds = ["specimens", "journal", "journalPhotos"];
  if (eventId) kinds.push("careEvents");
  return db.updateCollections(kinds, rows => {
    const parent = rows.specimens.get(plant.id);
    const previous = rows.journal.get(id);
    if (!parent || parent.deleted || parent.revision !== plant.revision || parent.payload.archived
        || previous?.deleted || (previous?.revision ?? 0) !== revision) conflict();
    if (previous) {
      checkEntry(previous);
      requireValid(previous.payload.specimenId === plant.id && payload.createdAt === previous.payload.createdAt);
    }
    if (eventId && rows.careEvents.get(eventId)?.payload?.specimenId !== plant.id) conflict();
    if (photoId && !rows.journalPhotos.get(photoId)?.payload && photo?.id !== photoId) conflict();
    const old = previous?.payload.photoId;
    const release = old && old !== photoId && !Array.from(rows.journal.values()).some(row =>
      row.id !== id && row.payload?.photoId === old);
    const media = photoChanges(rows.journalPhotos, photo && photoId === photo.id ? [photo] : [], release ? old : "");
    return { changes: [...media, change] };
  });
}
