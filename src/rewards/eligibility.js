import { checkSchedule } from "../garden/care.js";
import { checkEntry, chronological } from "../garden/journal.js";
import { openCompanion } from "../storage/companion.js";

// Check only committed records. No action, photo, care history or frequency
// of watering is evaluated. Store a qualifying ID, never the note or photo.
export function earnedSources({ specimens, schedules, journal }) {
  const parents = new Set(specimens.filter(row => row.payload.gardenId === "home").map(row => row.id));
  const result = {};
  if (parents.size) result.plant = parents.values().next().value;
  for (const row of schedules) {
    checkSchedule(row);
    if (parents.has(row.payload.specimenId)) { result.plan = row.id; break; }
  }
  const seen = new Map();
  journal.forEach(checkEntry);
  for (const row of [...journal].sort(chronological)) {
    const { specimenId, on } = row.payload;
    if (!parents.has(specimenId)) continue;
    result.observation ??= row.id;
    if (seen.has(specimenId) && seen.get(specimenId) !== on) {
      result.growth = row.id;
      break;
    }
    seen.set(specimenId, on);
  }
  return result;
}

export async function readSources() {
  const db = await openCompanion();
  try {
    return earnedSources(await db.snapshotMany(["specimens", "schedules", "journal"]));
  } finally {
    db.close();
  }
}
