// One implicit home garden. A specimen ID identifies a particular owned plant,
// independently of its species, language, nickname and archive status.
const kind = "specimens";
const format = "floraseek-garden";
const version = 1;
export const limits = { nickname: 100, location: 160, notes: 4000 };
const idPattern = /^[a-zA-Z0-9_-]{1,128}$/;

function requireValid(condition) {
  if (!condition) throw new TypeError("Invalid garden data");
}

function fields(value, keys) {
  requireValid(value && typeof value === "object" && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key)));
}

export function validDate(value) {
  if (value === "") return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function checkSpecimen({ id, payload }) {
  fields(payload, ["gardenId", "catalogueId", "nickname", "location", "acquiredOn", "notes", "archived"]);
  requireValid(typeof id === "string" && idPattern.test(id) && payload.gardenId === "home"
    && typeof payload.catalogueId === "string" && idPattern.test(payload.catalogueId)
    && typeof payload.archived === "boolean" && validDate(payload.acquiredOn));
  for (const [key, max] of Object.entries(limits)) {
    requireValid(typeof payload[key] === "string" && payload[key].length <= max);
  }
  return { id, payload };
}

export function newSpecimen(catalogueId) {
  return {
    // randomUUID is unavailable on some mobile LAN previews.
    id: crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)),
      byte => byte.toString(16).padStart(2, "0")).join(""),
    revision: 0,
    payload: { gardenId: "home", catalogueId, nickname: "", location: "", acquiredOn: "", notes: "", archived: false },
  };
}

export async function readGarden(db) {
  const records = (await db.snapshot(kind)).filter(record => !record.deleted);
  records.forEach(checkSpecimen);
  return records.sort((a, b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id));
}

export function saveSpecimen(db, record) {
  const { id, payload } = checkSpecimen(record);
  return db.commit({ kind, id, expectedRevision: record.revision, payload });
}

// Backups contain only this garden. Database revisions are local concurrency
// tokens and are never accepted from a file.
export function exportGarden(records) {
  const specimens = records.map(checkSpecimen);
  return JSON.stringify({ format, version, specimens }, null, 2);
}

export function parseGarden(text) {
  const backup = JSON.parse(text);
  fields(backup, ["format", "version", "specimens"]);
  requireValid(backup.format === format && backup.version === version && Array.isArray(backup.specimens));
  const seen = new Set();
  return backup.specimens.map(entry => {
    fields(entry, ["id", "payload"]);
    requireValid(!seen.has(entry.id));
    seen.add(entry.id);
    return checkSpecimen(entry);
  });
}

export function restoreGarden(db, entries) {
  return db.insertMissing(kind, entries.map(checkSpecimen));
}
