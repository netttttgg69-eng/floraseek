// Open only on demand. Public routes and prerendering never access IndexedDB.
export const databaseName = "floraseek-companion";
const databaseVersion = 1;
const schema = 1;

// Minimum identifying information, independent of future UI and business rules.
export const collectionKeys = Object.freeze({
  gardens: "name",
  specimens: "gardenId",
  schedules: "specimenId",
  careSettings: "specimenId",
  careEvents: "scheduleId",
  journal: "specimenId",
  journalPhotos: "type",
  designs: "name",
  designPhotos: "type",
  achievements: "ruleId",
  seasonal: "gardenId",
  doctor: "specimenId",
});

function string(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function checkKey(kind, id) {
  if (!Object.hasOwn(collectionKeys, kind) || !string(kind) || !string(id)) {
    throw new TypeError("Invalid companion key");
  }
}

function checkPayload(kind, payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)
      || !string(payload[collectionKeys[kind]])) throw new TypeError("Invalid companion payload");
}

function checked(record) {
  if (record === undefined) return undefined;
  if (record.schema !== schema) throw new Error("Unsupported companion schema");
  checkKey(record.kind, record.id);
  if (!Number.isSafeInteger(record.revision) || record.revision < 1 ||
      !Number.isSafeInteger(record.updatedAt) || typeof record.deleted !== "boolean") {
    throw new TypeError("Invalid companion record");
  }
  if (record.deleted) {
    if (record.payload !== null) throw new TypeError("Invalid tombstone");
  } else {
    checkPayload(record.kind, record.payload);
  }
  return record;
}

// Full replacement with an explicit revision, never last-writer-wins.
// A null payload creates a tombstone so stale edits cannot recreate a record.
export function nextRecord(previous, { kind, id, expectedRevision, payload }, now = Date.now()) {
  checkKey(kind, id);
  checked(previous);
  if ((previous && (previous.kind !== kind || previous.id !== id)) ||
      expectedRevision !== (previous?.revision ?? 0) || (!previous && payload === null)) {
    throw new DOMException("Companion revision conflict", "VersionError");
  }
  return checked({
    schema, kind, id, revision: expectedRevision + 1, updatedAt: now,
    deleted: payload === null, payload,
  });
}

function collectionRange(kind, after = "") {
  checkKey(kind, after === "" ? "start" : after);
  // IndexedDB orders array keys after strings, so [] is above every valid ID.
  return IDBKeyRange.bound([kind, after], [kind, []], true, true);
}

function childRange(kind, parentId) {
  checkKey(kind, parentId);
  return IDBKeyRange.bound([kind, parentId + ":"], [kind, parentId + ";"], false, true);
}

function repository(db) {
  db.onversionchange = () => db.close();

  // Resolve only after commit. An individual request may succeed before a
  // transaction aborts due to quota, a stale revision or invalid input.
  function transact(mode, run) {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("records", mode);
      const store = transaction.objectStore("records");
      let result;
      let failure;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(failure || transaction.error);
      function receive(request, callback) {
        request.onsuccess = () => {
          try {
            result = callback(request.result);
          } catch (error) {
            failure = error;
            transaction.abort();
          }
        };
      }
      run(store, receive);
    });
  }

  return {
    close: () => db.close(),
    async get(kind, id) {
      checkKey(kind, id);
      return transact("readonly", (store, receive) => receive(store.get([kind, id]), checked));
    },
    // A bounded page, including tombstones. Continue with the final ID.
    async page(kind, { after = "", limit = 50 } = {}) {
      if (!Number.isInteger(limit) || limit < 1 || limit > 250) throw new RangeError("Invalid page size");
      const range = collectionRange(kind, after);
      return transact("readonly", (store, receive) => receive(store.getAll(range, limit), rows => rows.map(checked)));
    },
    // Export from a single consistent snapshot, even while another tab writes.
    async snapshot(kind) {
      const range = collectionRange(kind);
      return transact("readonly", (store, receive) => receive(store.getAll(range), rows => rows.map(checked)));
    },
    async snapshotMany(kinds, parents = {}) {
      const result = {};
      return transact("readonly", (store, receive) => {
        for (const kind of kinds) {
          const range = parents[kind] ? childRange(kind, parents[kind]) : collectionRange(kind);
          receive(store.getAll(range), rows => {
            result[kind] = rows.map(checked).filter(row => !row.deleted);
            return result;
          });
        }
      });
    },
    // A leading parent ID and separator allow an indexed read without a
    // version upgrade. Parent IDs cannot contain the separator.
    async children(kind, parentId) {
      const range = childRange(kind, parentId);
      return transact("readonly", (store, receive) => receive(store.getAll(range),
        rows => rows.map(checked).filter(row => !row.deleted)));
    },
    // Cross-record constraints such as last-photo-reference checks must
    // observe the same transaction as the writes. The plan is synchronous.
    async updateCollections(kinds, plan) {
      const ranges = kinds.map(kind => collectionRange(kind));
      if (!ranges.length) throw new TypeError("Missing collections");
      return transact("readwrite", (store, receive) => {
        const snapshot = {};
        kinds.forEach((kind, index) => {
          receive(store.getAll(ranges[index]), rows => {
            snapshot[kind] = new Map(rows.map(row => [row.id, checked(row)]));
            if (index !== kinds.length - 1) return;
            const { changes, result } = plan(snapshot);
            const keys = new Set();
            for (const change of changes) {
              const key = change.kind + ":" + change.id;
              if (keys.has(key)) throw new TypeError("Duplicate write");
              keys.add(key);
              const previous = snapshot[change.kind].get(change.id);
              const row = nextRecord(previous, change);
              if (previous) store.put(row);
              else store.add(row);
            }
            return result;
          });
        });
      });
    },
    // Additive restore. Recheck all IDs in the same write transaction as the
    // inserts so a concurrent edit, even a tombstone, always wins.
    async insertMissing(kind, entries, dependents = []) {
      const range = collectionRange(kind);
      const records = structuredClone(entries).map(({ id, payload }) =>
        nextRecord(undefined, { kind, id, payload, expectedRevision: 0 }));
      const children = structuredClone(dependents).map(({ parentId, ...entry }) =>
        ({ parentId, record: nextRecord(undefined, { ...entry, expectedRevision: 0 }) }));
      return transact("readwrite", (store, receive) => {
        receive(store.getAllKeys(range), keys => {
          const existing = new Set(keys.map(key => key[1]));
          const added = new Set();
          for (const record of records) {
            if (existing.has(record.id)) continue;
            store.add(record);
            existing.add(record.id);
            added.add(record.id);
          }
          // Import a whole family or none of it. An unexpected child key
          // collision aborts every insert instead of merging histories.
          for (const { parentId, record } of children) {
            if (added.has(parentId)) store.add(record);
          }
          return added.size;
        });
      });
    },
    // Guards check related revisions without bumping them. Queue every
    // write inside a request callback so a synchronous error also aborts.
    async commitBatch(batch) {
      const { guards, changes } = structuredClone(batch);
      const inputs = [...guards, ...changes];
      const keys = new Set();
      for (const { kind, id } of inputs) {
        checkKey(kind, id);
        keys.add(kind + ":" + id);
      }
      if (!changes.length || keys.size !== inputs.length) throw new TypeError("Invalid batch");
      return transact("readwrite", (store, receive) => {
        const writes = [];
        inputs.forEach((input, index) => {
          receive(store.get([input.kind, input.id]), previous => {
            if (index < guards.length) {
              if (checked(previous)?.deleted || (previous?.revision ?? 0) !== input.expectedRevision) {
                throw new DOMException("Companion revision conflict", "VersionError");
              }
            } else {
              writes.push(nextRecord(previous, input));
            }
            // IndexedDB returns request results in issue order.
            if (index === inputs.length - 1) {
              for (const row of writes) store.put(row);
              return writes;
            }
          });
        });
      });
    },
    async commit(change) {
      const input = structuredClone(change);
      checkKey(input.kind, input.id);
      return transact("readwrite", (store, receive) => {
        receive(store.get([input.kind, input.id]), previous => {
          const record = nextRecord(previous, input);
          store.put(record);
          return record;
        });
      });
    },
  };
}

export async function openCompanion(factory = globalThis.indexedDB) {
  if (!factory) throw new Error("IndexedDB unavailable");
  return new Promise((resolve, reject) => {
    const request = factory.open(databaseName, databaseVersion);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Close older Floraseek tabs and retry"));
    };
    request.onupgradeneeded = event => {
      if (blocked) return request.transaction.abort();
      if (event.oldVersion === 0) {
        request.result.createObjectStore("records", { keyPath: ["kind", "id"] });
      }
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(repository(request.result));
    };
  });
}
