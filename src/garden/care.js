import { advance, tomorrow } from "./calendar.js";
import { fields, idPattern, newId, requireValid, validDate } from "./validation.js";

export const types = ["water", "feed", "other"];
export const units = ["days", "weeks", "months"];
export const seasons = ["", "spring", "summer", "autumn", "winter"];
export const growthStages = ["", "active", "dormant"];
export const dueOn = ({ payload }) => payload.snoozedUntil || payload.scheduledOn;

const identifier = value => typeof value === "string" && idPattern.test(value);
const day = value => value && validDate(value);
const checkLabel = ({ type, label }) => types.includes(type) && typeof label === "string"
  && label.length <= 80 && (type !== "other" || label.trim().length > 0);

export function checkSettings({ id, payload }) {
  fields(payload, ["specimenId", "paused", "season", "growth"]);
  requireValid(identifier(id) && payload.specimenId === id && typeof payload.paused === "boolean"
    && seasons.includes(payload.season) && growthStages.includes(payload.growth));
  return { id, payload };
}

export function checkSchedule({ id, payload }) {
  fields(payload, ["specimenId", "type", "label", "every", "unit", "scheduledOn", "anchor",
    "snoozedUntil", "sequence", "enabled"]);
  const { specimenId, every, unit, scheduledOn, anchor, snoozedUntil, sequence, enabled } = payload;
  requireValid(identifier(id) && identifier(specimenId) && checkLabel(payload)
    && Number.isInteger(every) && every > 0 && every <= 365 && units.includes(unit)
    && day(scheduledOn) && Number.isInteger(anchor) && anchor >= 1 && anchor <= 31
    && validDate(snoozedUntil) && (!snoozedUntil || snoozedUntil > scheduledOn)
    && Number.isSafeInteger(sequence) && sequence >= 0 && typeof enabled === "boolean");
  // An anchor can differ from the stored day only in a short month.
  if (unit === "months") {
    const last = new Date(scheduledOn);
    last.setUTCMonth(last.getUTCMonth() + 1, 0);
    requireValid(Number(scheduledOn.slice(-2)) === Math.min(anchor, last.getUTCDate()));
  }
  return { id, payload };
}

function eventId({ specimenId, scheduleId, sequence }) {
  return [specimenId, scheduleId, sequence].join(":");
}

export function checkEvent({ id, payload }) {
  fields(payload, ["specimenId", "scheduleId", "sequence", "type", "label", "action", "on", "due"]);
  requireValid(identifier(payload.specimenId) && identifier(payload.scheduleId)
    && Number.isSafeInteger(payload.sequence) && payload.sequence >= 1 && id === eventId(payload)
    && checkLabel(payload) && ["complete", "skip"].includes(payload.action)
    && day(payload.on) && day(payload.due));
  return { id, payload };
}

export function defaultSettings(id) {
  return { id, revision: 0, payload: { specimenId: id, paused: false, season: "", growth: "" } };
}

export function scheduleDraft(specimenId, today) {
  return { id: newId(), revision: 0, payload: {
    specimenId, type: "water", label: "", every: "", unit: "days", scheduledOn: today,
    anchor: Number(today.slice(-2)), snoozedUntil: "", sequence: 0, enabled: true,
  } };
}

export function editSchedule(record, { type, label, every, unit, scheduledOn, enabled }) {
  const previous = record.payload;
  const reschedule = scheduledOn !== previous.scheduledOn || unit !== previous.unit;
  return checkSchedule({ id: record.id, payload: {
    ...previous, type, label: label.trim(), every: Number(every), unit, scheduledOn, enabled,
    anchor: reschedule ? Number(scheduledOn.slice(-2)) : previous.anchor,
    snoozedUntil: reschedule ? "" : previous.snoozedUntil,
  } });
}

// Materialize both indexes once per snapshot. Keep disabled checks reachable
// from the plant. Only active checks belong in the date-ordered queue.
export function indexCare(specimens, settings, schedules) {
  const byPlant = new Map(specimens.map(plant => [plant.id, {
    plant, settings: defaultSettings(plant.id), checks: [],
  }]));
  for (const record of settings) {
    checkSettings(record);
    byPlant.get(record.id).settings = record;
  }
  const byDue = [];
  for (const record of schedules) {
    checkSchedule(record);
    const owner = byPlant.get(record.payload.specimenId);
    owner.checks.push(record);
    if (!owner.plant.payload.archived && !owner.settings.payload.paused && record.payload.enabled) {
      byDue.push(record);
    }
  }
  const compare = (a, b) => dueOn(a).localeCompare(dueOn(b)) || a.id.localeCompare(b.id);
  for (const owner of byPlant.values()) owner.checks.sort(compare);
  return { byPlant, byDue: byDue.sort(compare) };
}

export function careChange(owner, { action, record, values }, today) {
  const { plant, settings } = owner;
  requireValid(!plant.payload.archived && settings.id === plant.id);
  const guards = [{ kind: "specimens", id: plant.id, expectedRevision: plant.revision }];
  const preference = { kind: "careSettings", id: plant.id, expectedRevision: settings.revision };
  if (action === "settings") {
    const { payload } = checkSettings({ id: plant.id, payload: { ...settings.payload, ...values } });
    return { guards, changes: [{ ...preference, payload }] };
  }
  guards.push(preference);
  requireValid(record.payload.specimenId === plant.id);
  const update = { kind: "schedules", id: record.id, expectedRevision: record.revision };
  if (action === "edit") {
    return { guards, changes: [{ ...update, ...editSchedule(record, values) }] };
  }
  const { payload } = checkSchedule(record);
  requireValid(!settings.payload.paused && payload.enabled && record.revision > 0);
  if (action === "snooze") {
    const snoozedUntil = tomorrow(dueOn(record) > today ? dueOn(record) : today);
    return { guards, changes: [{ ...update, payload: { ...payload, snoozedUntil } }] };
  }
  if (action === "unsnooze") {
    requireValid(payload.snoozedUntil);
    return { guards, changes: [{ ...update, payload: { ...payload, snoozedUntil: "" } }] };
  }
  const sequence = payload.sequence + 1;
  const event = {
    specimenId: plant.id, scheduleId: record.id, sequence, type: payload.type, label: payload.label,
    action, on: today, due: dueOn(record),
  };
  const next = { ...payload, sequence, scheduledOn: advance(payload, today), snoozedUntil: "" };
  return { guards, changes: [
    { ...update, payload: next },
    { kind: "careEvents", expectedRevision: 0, ...checkEvent({ id: eventId(event), payload: event }) },
  ] };
}
