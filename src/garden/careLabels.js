import { plantChoice } from "../i18n/plantChoice.js";
import { byId } from "./catalogue.js";

export const labels = {
  water: "Watering", feed: "Feeding", other: "Other care",
  days: "Days", weeks: "Weeks", months: "Months",
  "": "Unspecified", spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter",
  active: "Active growth", dormant: "Dormant",
};

export function checkTitle(t, { type, label }) {
  return label || t(labels[type]);
}

export function plantTitle(t, { payload }) {
  const { nickname, catalogueId } = payload;
  const plant = byId.get(catalogueId);
  return nickname.trim() || (plant ? plantChoice(t, plant) : catalogueId);
}

export function displayDate(locale, day) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(day));
}

export function frequency(t, { every, unit }) {
  const single = { days: "Daily", weeks: "Weekly", months: "Monthly" };
  const multiple = { days: "Every {n} days", weeks: "Every {n} weeks", months: "Every {n} months" };
  return every === 1 ? t(single[unit]) : t(multiple[unit], { n: every });
}

export function dueLabel({ locale, t }, day, today) {
  if (day === today) return t("Due today");
  return t(day < today ? "Overdue · {date}" : "Next · {date}", { date: displayDate(locale, day) });
}
