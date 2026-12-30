import { requireValid, validDate } from "./validation.js";

export function localDay(instant = new Date(), timeZone) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone,
  });
  const parts = Object.fromEntries(formatter.formatToParts(instant).map(({ type, value }) => [type, value]));
  return [parts.year.padStart(4, "0"), parts.month, parts.day].join("-");
}

// UTC is just a calendar arithmetic frame. A day is never 24 hours of elapsed
// local time and a saved date never moves when the device changes zones.
function midnight(day) {
  requireValid(day && validDate(day));
  return new Date(day + "T00:00:00Z");
}

function iso(date) {
  const day = date.toISOString().slice(0, 10);
  requireValid(validDate(day));
  return day;
}

export function tomorrow(day) {
  const date = midnight(day);
  date.setUTCDate(date.getUTCDate() + 1);
  return iso(date);
}

function inMonth(start, offset, anchor) {
  const end = new Date(start);
  end.setUTCMonth(start.getUTCMonth() + offset + 1, 0);
  end.setUTCDate(Math.min(anchor, end.getUTCDate()));
  return iso(end);
}

// Skip missed slots without inventing completions. An early check still
// consumes the current occurrence. Snoozing only changes its display date.
export function advance({ scheduledOn, every, unit, anchor }, today) {
  const start = midnight(scheduledOn);
  const through = midnight(today);
  requireValid(Number.isInteger(every) && every >= 1 && every <= 365);
  if (unit === "months") {
    requireValid(Number.isInteger(anchor) && anchor >= 1 && anchor <= 31);
    const elapsed = (through.getUTCFullYear() - start.getUTCFullYear()) * 12
      + through.getUTCMonth() - start.getUTCMonth();
    const offset = Math.max(1, Math.floor(elapsed / every)) * every;
    const candidate = inMonth(start, offset, anchor);
    return candidate > today ? candidate : inMonth(start, offset + every, anchor);
  }
  requireValid(unit === "days" || unit === "weeks");
  const days = every * (unit === "weeks" ? 7 : 1);
  const steps = Math.max(1, Math.floor((through - start) / (86400000 * days)) + 1);
  start.setUTCDate(start.getUTCDate() + steps * days);
  return iso(start);
}
