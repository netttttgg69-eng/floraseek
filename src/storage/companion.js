// No import-time database access. Only consumers of future features should open it.
export const databaseName = "floraseek-companion";
const databaseVersion = 1;
const schema = 1;

// Minimum identifying information, independent of future UI and business rules.
export const collectionKeys = Object.freeze({
  gardens: "name",
  specimens: "gardenId",
  schedules: "specimenId",
  journal: "specimenId",
  designs: "name",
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
    throw new Error("Companion revision conflict");
  }
  return checked({
    schema, kind, id, revision: expectedRevision + 1, updatedAt: now,
    deleted: payload === null, payload,
  });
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
      checkKey(kind, after === "" ? "start" : after);
      if (!Number.isInteger(limit) || limit < 1 || limit > 250) throw new RangeError("Invalid page size");
      // IndexedDB orders array keys after strings, so [] is above every valid ID.
      const range = IDBKeyRange.bound([kind, after], [kind, []], true, true);
      return transact("readonly", (store, receive) => receive(store.getAll(range, limit), rows => rows.map(checked)));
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
