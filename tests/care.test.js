import assert from "node:assert/strict";
import test from "node:test";
import { advance, localDay, tomorrow } from "../src/garden/calendar.js";
import { careChange, defaultSettings, dueOn, editSchedule, indexCare, scheduleDraft } from "../src/garden/care.js";
import { newSpecimen } from "../src/garden/records.js";

test("calendar months preserve the intended day through short months and leap years", () => {
  function next(scheduledOn, anchor, every = 1, through = scheduledOn) {
    return advance({ scheduledOn, unit: "months", every, anchor }, through);
  }
  assert.equal(next("2025-01-31", 31), "2025-02-28");
  assert.equal(next("2025-02-28", 31), "2025-03-31");
  assert.equal(next("2024-01-30", 30), "2024-02-29");
  assert.equal(next("2024-02-29", 29, 12), "2025-02-28");
  assert.equal(next("2025-02-28", 29, 12, "2027-03-01"), "2028-02-29");
  assert.equal(next("2024-12-31", 31, 2, "2025-04-29"), "2025-04-30");
  assert.equal(next("2024-12-31", 31, 2, "2025-04-30"), "2025-06-30");
  assert.throws(() => next("9999-12-31", 31));
});

test("spring gaps, repeated hours and crossing midnight change only the local day", () => {
  const ny = s => localDay(new Date(s), "America/New_York");
  assert.equal(ny("2025-03-09T04:59Z"), "2025-03-08");
  assert.equal(ny("2025-03-09T07:01Z"), "2025-03-09");
  assert.equal(ny("2025-03-10T04:01Z"), "2025-03-10");
  assert.equal(ny("2025-11-02T05:30Z"), ny("2025-11-02T06:30Z"));
  assert.equal(tomorrow("2025-11-02"), "2025-11-03");
  const instant = new Date("2025-03-10T02:00Z");
  assert.equal(localDay(instant, "Asia/Tokyo"), "2025-03-10");
  assert.equal(localDay(instant, "America/Los_Angeles"), "2025-03-09");
  assert.equal(advance({ scheduledOn: "2025-03-08", every: 2, unit: "days" }, "2025-03-09"), "2025-03-10");
  assert.equal(advance({ scheduledOn: "2025-11-01", every: 1, unit: "weeks" }, "2025-11-01"), "2025-11-08");
});

function fixture() {
  const plant = { ...newSpecimen("fern"), revision: 1 };
  const draft = scheduleDraft(plant.id, "2025-01-31");
  const values = { ...draft.payload, every: 1, unit: "months" };
  const record = { ...editSchedule(draft, values), revision: 1 };
  const owner = { plant, settings: defaultSettings(plant.id) };
  return { owner, record, draft, values };
}

test("snooze defers the outstanding check, skip and completion consume one slot even when overdue", () => {
  const { owner, record } = fixture();
  const snooze = careChange(owner, { action: "snooze", record }, "2025-03-01").changes;
  assert.equal(snooze.length, 1);
  assert.equal(dueOn(snooze[0]), "2025-03-02");
  assert.equal(snooze[0].payload.scheduledOn, "2025-01-31");
  const deferred = { ...snooze[0], revision: 2 };
  const undo = careChange(owner, { action: "unsnooze", record: deferred }, "2025-03-02").changes;
  assert.equal(undo.length, 1);
  assert.deepEqual(undo[0].payload, record.payload);
  for (const action of ["skip", "complete"]) {
    const { guards, changes } = careChange(owner, { action, record: deferred }, "2025-03-02");
    assert.deepEqual(guards.map(g => g.expectedRevision), [1, 0]);
    assert.equal(changes.length, 2);
    assert.equal(changes[0].expectedRevision, 2);
    assert.equal(dueOn(changes[0]), "2025-03-31");
    assert.equal(changes[1].expectedRevision, 0);
    assert.equal(changes[1].payload.due, "2025-03-02");
    assert.equal(changes[1].payload.action, action);
    assert.equal(changes[1].id, owner.plant.id + ":" + record.id + ":1");
  }
  assert.equal(dueOn(careChange(owner, { action: "complete", record }, "2025-01-29").changes[0]), "2025-02-28");
});

test("drafts require a chosen interval, preserve anchors on rename and reset them on date changes", () => {
  const { record, draft, values } = fixture();
  for (const every of ["", -1, 1.25, 366, "x"]) assert.throws(() => editSchedule(draft, { ...values, every }));
  assert.throws(() => editSchedule(draft, { ...values, type: "other" }));
  const feb = { ...record, payload: { ...record.payload, scheduledOn: "2025-02-28", snoozedUntil: "2025-03-02" } };
  assert.equal(editSchedule(feb, { ...feb.payload, label: "Test" }).payload.anchor, 31);
  const revised = editSchedule(feb, { ...values, scheduledOn: "2025-02-14" });
  assert.equal(revised.payload.anchor, 14);
  assert.equal(revised.payload.snoozedUntil, "");
});

test("parent and due indexes isolate specimens, dormant checks, paused plants and archived plants", () => {
  const { owner, record } = fixture();
  const other = fixture();
  const earlier = { ...record, id: "earlier", payload: { ...record.payload, scheduledOn: "2024-12-31" } };
  other.record.payload.enabled = false;
  const index = () => indexCare([owner.plant, other.owner.plant], [owner.settings], [record, other.record, earlier]);
  assert.deepEqual(index().byDue, [earlier, record]);
  assert.deepEqual(index().byPlant.get(other.owner.plant.id).checks, [other.record]);
  for (const flag of [owner.settings.payload, owner.plant.payload]) {
    const key = "paused" in flag ? "paused" : "archived";
    flag[key] = true;
    assert.deepEqual(index().byDue, []);
    assert.throws(() => careChange(owner, { action: "complete", record }, "2025-02-01"));
    flag[key] = false;
    assert.equal(index().byDue.length, 2);
  }
  assert.throws(() => careChange(other.owner, { action: "complete", record }, "2025-02-01"));
});

test("v2 backups retain paused checks and history and reject malformed families before writes", async () => {
  const { exportGarden, parseGarden, restoreGarden } = await import("../src/garden/records.js");
  const { owner, record } = fixture();
  const [schedule, event] = careChange(owner, { action: "complete", record }, "2025-01-31").changes;
  owner.settings.payload.paused = true;
  const text = exportGarden({
    specimens: [owner.plant], careSettings: [owner.settings], schedules: [schedule], careEvents: [event],
  });
  const backup = JSON.parse(text);
  assert.equal(backup.version, 2);
  assert.equal(exportGarden(parseGarden(text)), text);
  assert.ok(!text.includes("revision") && !text.includes("expectedRevision"));
  restoreGarden({ insertMissing(kind, entries, children) {
    assert.equal(kind, "specimens");
    assert.deepEqual(entries, backup.specimens);
    assert.equal(children.length, 3);
    assert.ok(children.every(child => child.parentId === owner.plant.id));
  } }, parseGarden(text));
  for (const corrupt of [
    b => b.version = 3, b => b.version = 1, b => delete b.schedules,
    b => b.schedules.push(b.schedules[0]), b => b.schedules[0].payload.every = 0,
    b => b.schedules[0].payload.scheduledOn = "2025-02-29",
    b => b.schedules[0].payload.anchor = 15,
    b => b.schedules[0].payload.specimenId = "different",
    b => b.careSettings[0].payload.season = "unknown", b => b.careSettings[0].payload.paused = 2,
    b => b.careEvents.push(b.careEvents[0]), b => b.careEvents.pop(),
    b => b.careEvents[0].payload.sequence++, b => b.careEvents[0].payload.action = "snooze",
    b => b.careEvents[0].revision = 1, b => b.careEvents[0].payload.on = "",
    b => b.specimens.pop(), b => b.schedules.pop(),
  ]) {
    const broken = structuredClone(backup);
    corrupt(broken);
    assert.throws(() => parseGarden(JSON.stringify(broken)), TypeError);
  }
});

test("catalogue hints retain citations and apply winter and dormancy only when chosen", async () => {
  const { careEvidence } = await import("../src/garden/evidence.js");
  const { profiles } = await import("../src/data/discovery.js");
  const evidence = profiles.find(p => p.traits.wateringFrequency?.includes("Less often in winter")).evidence;
  const winter = careEvidence(evidence, "water", { season: "winter" });
  assert.ok(winter.some(e => e.values.includes("Less often in winter") && e.taxon && e.source.startsWith("https:")));
  assert.ok(!careEvidence(evidence, "water", {}).some(e => e.values.includes("Less often in winter")));
  const dormant = profiles.find(p => p.traits.wateringFrequency?.includes("Less often during dormancy")).evidence;
  const tips = growth => careEvidence(dormant, "water", { growth }).flatMap(e => e.values);
  assert.ok(!tips("").includes("Less often during dormancy"));
  assert.ok(tips("dormant").includes("Less often during dormancy"));
  assert.deepEqual(careEvidence(undefined, "feed", {}), []);
});
