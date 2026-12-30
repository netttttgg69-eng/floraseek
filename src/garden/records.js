import { checkEvent, checkSchedule, checkSettings, indexCare } from "./care.js";
import { fields, idPattern, newId, requireValid, validDate } from "./validation.js";
export { validDate };

// One implicit home garden. A specimen ID identifies a particular owned plant,
// independently of its species, language, nickname and archive status.
const kind = "specimens";
const format = "floraseek-garden";
const careKinds = ["careSettings", "schedules", "careEvents"];
export const backupKinds = [kind, ...careKinds];
export const limits = { nickname: 100, location: 160, notes: 4000 };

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
    id: newId(),
    revision: 0,
    payload: { gardenId: "home", catalogueId, nickname: "", location: "", acquiredOn: "", notes: "", archived: false },
  };
}

export async function readGarden(db) {
  const { specimens: records, careSettings, schedules } = await db.snapshotMany([kind, "careSettings", "schedules"]);
  records.forEach(checkSpecimen);
  records.sort((a, b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id));
  return { records, care: indexCare(records, careSettings, schedules) };
}

export function saveSpecimen(db, record) {
  const { id, payload } = checkSpecimen(record);
  return db.commit({ kind, id, expectedRevision: record.revision, payload });
}

export async function readHistory(db, id) {
  const rows = await db.children("careEvents", id);
  rows.forEach(checkEvent);
  return rows.sort((a, b) => b.payload.on.localeCompare(a.payload.on)
    || b.updatedAt - a.updatedAt || b.payload.sequence - a.payload.sequence);
}

// Revisions are local concurrency tokens. Never accept them from a file.
// Validate the complete graph, including a gap-free event stream per check.
export function validateGarden(data, fromFile) {
  const hasCare = careKinds.some(key => Object.hasOwn(data, key));
  fields(data, hasCare ? backupKinds : [kind]);
  function collection(name, validateRow) {
    requireValid(Array.isArray(data[name]));
    const rows = new Map();
    for (const row of data[name]) {
      if (fromFile) fields(row, ["id", "payload"]);
      const entry = validateRow(row);
      requireValid(!rows.has(entry.id));
      rows.set(entry.id, entry);
    }
    return rows;
  }
  const plants = collection(kind, checkSpecimen);
  const specimens = [...plants.values()];
  if (!hasCare) return { specimens };
  const settings = collection("careSettings", checkSettings);
  const schedules = collection("schedules", checkSchedule);
  const events = collection("careEvents", checkEvent);
  for (const id of settings.keys()) requireValid(plants.has(id));
  const counts = new Map();
  for (const { payload } of events.values()) {
    const parent = schedules.get(payload.scheduleId)?.payload;
    requireValid(parent?.specimenId === payload.specimenId && payload.sequence <= parent.sequence);
    counts.set(payload.scheduleId, (counts.get(payload.scheduleId) ?? 0) + 1);
  }
  for (const { id, payload } of schedules.values()) {
    requireValid(plants.has(payload.specimenId) && (counts.get(id) ?? 0) === payload.sequence);
  }
  return { specimens, careSettings: [...settings.values()], schedules: [...schedules.values()], careEvents: [...events.values()] };
}

export function exportGarden(snapshot) {
  const data = validateGarden(snapshot, false);
  const withCare = careKinds.some(key => data[key]?.length);
  const backup = withCare ? { format, version: 2, ...data } : { format, version: 1, specimens: data.specimens };
  return JSON.stringify(backup, null, 2);
}

export function parseGarden(text) {
  const { format: name, version, ...data } = JSON.parse(text);
  requireValid(name === format && (version === 1 || version === 2));
  fields(data, version === 1 ? [kind] : backupKinds);
  return validateGarden(data, true);
}

export function restoreGarden(db, data) {
  const backup = validateGarden(data, true);
  const children = careKinds.flatMap(key => (backup[key] ?? []).map(row => ({
    kind: key, parentId: row.payload.specimenId, ...row,
  })));
  return db.insertMissing(kind, backup.specimens, children);
}
