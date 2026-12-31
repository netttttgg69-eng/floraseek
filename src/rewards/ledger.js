import { FLOWERBUCK_THEMES, isFlowerBuckV1, normalizeState } from "../utils/flowerBucks.js";

export const milestones = [
  { id: "plant", title: "First roots", description: "Add a plant to My Garden.", amount: 30 },
  { id: "plan", title: "Plan ahead", description: "Set up a care check for a plant. No care action is needed.", amount: 30 },
  { id: "observation", title: "Field notes", description: "Save your first Growth Journal entry.", amount: 30 },
  { id: "growth", title: "Look back", description: "Keep observations on two different dates for the same plant.", amount: 30 },
];

export function requireReward(valid, name = "InvalidRewardData") {
  if (!valid) throw new DOMException("FlowerBucks", name);
}

function shape(value, keys) {
  requireReward(value && typeof value === "object" && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key)));
}

function amount(value) {
  requireReward(Number.isSafeInteger(value) && value >= 0);
  return value;
}

function themeFor(id) {
  const theme = FLOWERBUCK_THEMES.find(option => option.id === id);
  requireReward(theme);
  return theme;
}

// A validated opening balance is a snapshot, never a credit to add twice.
export function fromLegacy(value) {
  requireReward(isFlowerBuckV1(value));
  const initial = normalizeState(value);
  requireReward(!value.selectedTheme || value.selectedTheme === initial.selectedTheme);
  return {
    version: 2, initial, selectedTheme: initial.selectedTheme, enabled: true,
    elapsed: 0, sequence: 0, events: [],
  };
}

function activity(initial, elapsed) {
  if (elapsed === 0) return { earned: 0, remainder: initial.activeMilliseconds };
  const { activeRewardAmount, activeRewardIntervalMs } = initial.settings;
  const total = amount(initial.activeMilliseconds + elapsed);
  return {
    earned: amount(Math.floor(total / activeRewardIntervalMs) * activeRewardAmount),
    remainder: total % activeRewardIntervalMs,
  };
}

// Replay every receipt against funds available at the time of the purchase.
// Activity uses a contiguous sequence and cumulative elapsed time so the
// receipt list stays bounded even after years of five-second ticks.
export function replay(ledger) {
  shape(ledger, ["version", "initial", "selectedTheme", "enabled", "elapsed", "sequence", "events"]);
  const { initial, events, sequence, elapsed } = ledger;
  requireReward(ledger.version === 2 && typeof ledger.enabled === "boolean" && isFlowerBuckV1(initial));
  const normalized = normalizeState(initial);
  shape(initial, Object.keys(normalized));
  for (const key of ["dailyRewards", "settings"]) shape(initial[key], Object.keys(normalized[key]));
  requireReward(initial.selectedTheme === normalized.selectedTheme && initial.settings.noRealWorldValue
    && initial.unlockedThemes.length === normalized.unlockedThemes.length
    && normalized.unlockedThemes.every(id => initial.unlockedThemes.includes(id))
    && initial.dailyRewards.claimedRewardIds.length === normalized.dailyRewards.claimedRewardIds.length);
  for (const key of Object.keys(normalized.settings)) requireReward(initial.settings[key] === normalized.settings[key]);
  amount(sequence);
  amount(elapsed);
  requireReward(elapsed >= sequence && elapsed <= sequence * 5000 && Array.isArray(events)
    && events.length <= milestones.length + FLOWERBUCK_THEMES.length - 1);
  const unlockedThemes = [...initial.unlockedThemes];
  const seen = new Set();
  let previous = 0;
  let points = 0;
  let spent = 0;
  for (const event of events) {
    shape(event, ["key", "source", "elapsed"]);
    requireReward(!seen.has(event.key) && amount(event.elapsed) >= previous && event.elapsed <= elapsed);
    previous = event.elapsed;
    seen.add(event.key);
    const rule = milestones.find(option => event.key === "achievement:" + option.id);
    if (rule) {
      requireReward(typeof event.source === "string" && /^[a-zA-Z0-9_-]{1,128}(:[a-zA-Z0-9_-]{1,128})?$/.test(event.source));
      points += rule.amount;
    } else {
      const theme = themeFor(event.source);
      requireReward(event.key === "theme:" + theme.id && !unlockedThemes.includes(theme.id));
      spent += theme.cost;
      requireReward(initial.balance + activity(initial, event.elapsed).earned + points >= spent, "InsufficientFunds");
      unlockedThemes.push(theme.id);
    }
  }
  const { earned, remainder } = activity(initial, elapsed);
  requireReward(unlockedThemes.includes(ledger.selectedTheme));
  return {
    ...initial, selectedTheme: ledger.selectedTheme, unlockedThemes,
    balance: amount(initial.balance + earned + points - spent),
    totalEarned: amount(initial.totalEarned + earned + points),
    activeMilliseconds: remainder, activityEarned: earned, achievementEarned: points, spent,
  };
}

export function transition(ledger, action) {
  const state = replay(ledger);
  let next;
  switch (action.type) {
    case "enabled":
      next = { ...ledger, enabled: action.value };
      break;
    case "activity": {
      if (!ledger.enabled || action.sequence <= ledger.sequence) return ledger;
      requireReward(action.sequence === ledger.sequence + 1 && amount(action.ms) > 0 && action.ms <= 5000, "StaleReward");
      next = { ...ledger, sequence: action.sequence, elapsed: ledger.elapsed + action.ms };
      break;
    }
    case "claim": {
      const key = "achievement:" + action.id;
      if (ledger.events.some(event => event.key === key)) return ledger;
      requireReward(ledger.enabled && milestones.some(rule => rule.id === action.id) && action.source, "NotEligible");
      next = { ...ledger, events: [...ledger.events, { key, source: action.source, elapsed: ledger.elapsed }] };
      break;
    }
    case "unlock": {
      const theme = themeFor(action.id);
      if (state.unlockedThemes.includes(theme.id)) return ledger;
      requireReward(state.balance >= theme.cost, "InsufficientFunds");
      const receipt = { key: "theme:" + theme.id, source: theme.id, elapsed: ledger.elapsed };
      next = { ...ledger, selectedTheme: theme.id, events: [...ledger.events, receipt] };
      break;
    }
    case "select":
      requireReward(state.unlockedThemes.includes(action.id), "NotEligible");
      next = { ...ledger, selectedTheme: action.id };
      break;
    default:
      requireReward(false);
  }
  replay(next);
  return next;
}

export function exportRewards(ledger) {
  replay(ledger);
  return JSON.stringify({ format: "floraseek-flowerbucks", ledger }, null, 2);
}

export function parseRewards(text) {
  const data = JSON.parse(text);
  shape(data, ["format", "ledger"]);
  requireReward(data.format === "floraseek-flowerbucks");
  replay(data.ledger);
  return data.ledger;
}
