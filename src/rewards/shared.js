// Keep the header and preference bridge independent of wallet mutations.
export const FLOWERBUCKS_STORAGE_KEY = "floraseek-flowerbucks-state-v1";
export const LEDGER_KEY = "floraseek-flowerbucks-ledger-v2";
export const STAGE_KEY = LEDGER_KEY + "-pending";

export function toSafeInteger(value, fallback = 0) {
  if (typeof value !== "number" && typeof value !== "string") return fallback;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : fallback;
}

export function formatFlowerBucks(amount, locale = "en") {
  return new Intl.NumberFormat(locale).format(toSafeInteger(amount));
}
