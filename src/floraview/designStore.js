import { newId } from "../garden/validation.js";
import { openCompanion } from "../storage/companion.js";
import { checkRoom, checkScene, limits, sceneFor, roomFor } from "./scene.js";

function fail(name) {
  throw new DOMException("FloraView", name);
}

function current(row, expected) {
  if (!row || row.deleted || row.revision !== expected.revision) fail("VersionError");
  return checkScene(row.payload);
}

async function withLibrary(task) {
  const db = await openCompanion();
  try { return await task(db); }
  finally { db.close(); }
}

export function listDesigns() {
  return withLibrary(async db => (await db.snapshot("designs")).filter(row => !row.deleted)
    .sort((a, b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id)));
}

export function readDesign(expected) {
  return withLibrary(async db => {
    const scene = current(await db.get("designs", expected.id), expected);
    let room;
    if (scene.background === "local") {
      const record = await db.get("designPhotos", expected.id);
      room = record?.payload;
    }
    return { scene, room };
  });
}

const keyFor = name => name.normalize("NFC").toLowerCase();
const live = map => [...map.values()].filter(row => !row.deleted);

// Run the entire plan inside one read-write transaction. Each retained PNG
// belongs to exactly one design, under the same ID in a different collection.
export function planDesign({ designs, designPhotos }, action) {
  const { type, source, name, keep } = action;
  const create = type === "save" || type === "duplicate";
  const id = create ? action.id : source.id;
  const original = type === "save" ? null : current(designs.get(source.id), source);
  const changes = [];
  if (type === "remove") {
    changes.push({ kind: "designs", id, expectedRevision: source.revision, payload: null });
    const photo = designPhotos.get(id);
    if (photo && !photo.deleted) {
      checkRoom(photo.payload);
      changes.push({ kind: "designPhotos", id, expectedRevision: photo.revision, payload: null });
    }
    return { changes };
  }
  if (!create && type !== "rename") fail("InvalidDesign");
  if (create && (designs.has(id) || designPhotos.has(id))) fail("VersionError");
  const rows = live(designs);
  if (create && rows.length >= limits.designs) fail("DesignLimitError");
  const payload = checkScene(type === "save" ? action.scene : { ...original, name });
  if (rows.some(row => row.id !== id && keyFor(row.payload.name) === keyFor(payload.name))) fail("NameTakenError");
  if (type === "duplicate" && !keep && payload.background === "local") payload.background = null;
  if (create && payload.background === "local") {
    const room = type === "save" ? action.room : designPhotos.get(source.id)?.payload;
    if (!room) fail("MissingRoomError");
    checkRoom(room);
    const used = live(designPhotos).reduce((total, row) => total + checkRoom(row.payload).blob.size, 0);
    if (used + room.blob.size > limits.total) fail("RoomLimitError");
    changes.push({ kind: "designPhotos", id, expectedRevision: 0, payload: room });
  }
  changes.push({ kind: "designs", id, expectedRevision: create ? 0 : source.revision, payload });
  return { changes, result: { id, name: payload.name } };
}

export async function writeDesign(action) {
  let request = action;
  if (action.type === "save") {
    const scene = sceneFor(action.name, action.photo, action.items, action.keep);
    // Decode and encode before obtaining the write lock.
    const room = scene.background === "local" ? await roomFor(action.photo) : null;
    request = { type: "save", scene, room, id: newId() };
  } else if (action.type === "duplicate") {
    request = { ...action, id: newId() };
  }
  const kinds = action.type === "rename" ? ["designs"] : ["designs", "designPhotos"];
  return withLibrary(db => db.updateCollections(kinds, rows => planDesign(rows, request)));
}
