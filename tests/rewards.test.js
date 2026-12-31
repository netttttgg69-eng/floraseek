import assert from "node:assert/strict";
import test from "node:test";
import { fromLegacy, replay, transition, exportRewards, parseRewards, milestones } from "../src/rewards/ledger.js";
import { earnedSources } from "../src/rewards/eligibility.js";
import { FLOWERBUCK_THEMES } from "../src/utils/flowerBucks.js";
import { newEntry } from "../src/garden/journal.js";
import { scheduleDraft } from "../src/garden/care.js";

const ids = FLOWERBUCK_THEMES.map(theme => theme.id);
const claim = { type: "claim", id: "plant", source: "plant01" };
const unlock = { type: "unlock", id: "sunset-bloom" };

test("v1 migration and reward files preserve all four themes, claims, balance and partial activity", () => {
  for (const selectedTheme of ids) {
    const legacy = { balance: 119, totalEarned: 839, activeMilliseconds: 58800, unlockedThemes: ids, selectedTheme,
      dailyRewards: { claimedRewardIds: ["day-1", "legacy"], lastClaimDate: "2024-02-29", currentStreakDay: 1 },
      settings: { activeRewardIntervalMs: 90000, activeRewardAmount: 12, inactivityTimeoutMs: 120000, noRealWorldValue: true } };
    const raw = JSON.stringify(legacy);
    const ledger = fromLegacy(legacy);
    const restored = parseRewards(exportRewards(ledger));
    assert.deepEqual(restored.initial, legacy);
    assert.equal(replay(restored).balance, 119);
    assert.equal(replay(restored).selectedTheme, selectedTheme);
    assert.equal(JSON.stringify(legacy), raw);
  }
  assert.equal(replay(fromLegacy({ balance: 250 })).balance, 250);
  for (const broken of [null, { version: 9 }, { balance: -1 }, { balance: 1.2 }, { selectedTheme: "future" },
    { unlockedThemes: ["meadow", "unknown"] }, { dailyRewards: { newFlag: 1 } }]) assert.throws(() => fromLegacy(broken));
});

test("one receipt per milestone or purchase survives different sources, clocks, replays and export", () => {
  const start = fromLegacy({ balance: 90 });
  assert.throws(() => transition(start, unlock), { name: "InsufficientFunds" });
  assert.throws(() => transition(start, { type: "select", id: "moon-fern" }));
  const earned = transition(start, claim);
  assert.equal(transition(earned, { ...claim, source: "different" }), earned);
  const bought = transition(earned, unlock);
  assert.equal(replay(bought).balance, 0);
  assert.equal(replay(bought).totalEarned, 30);
  const restored = parseRewards(exportRewards(bought));
  const changed = transition(restored, { type: "select", id: "meadow" });
  assert.equal(transition(changed, unlock), changed);
  assert.equal(transition(changed, claim), changed);
  assert.equal(replay(changed).selectedTheme, "meadow");
  assert.equal(changed.events.length, 2);
  assert.equal(replay(transition(changed, { type: "select", id: "sunset-bloom" })).balance, 0);
});

test("activity credits only contiguous ticks, never a wall-clock jump, paused interval or replay", () => {
  const base = fromLegacy({ balance: 100, activeMilliseconds: 59000 });
  const tick = { type: "activity", ms: 1500, sequence: 1 };
  const first = transition(base, tick);
  assert.equal(replay(first).balance, 110);
  assert.equal(replay(first).activeMilliseconds, 500);
  assert.equal(transition(first, tick), first);
  assert.throws(() => transition(base, { ...tick, ms: 3600000 }));
  assert.throws(() => transition(base, { ...tick, sequence: 2 }));
  const paused = transition(first, { type: "enabled", value: false });
  assert.equal(transition(paused, { ...tick, sequence: 2 }), paused);
  assert.throws(() => transition(paused, claim));
  assert.equal(transition(parseRewards(exportRewards(first)), tick).sequence, 1);
  assert.throws(() => transition(fromLegacy({ balance: Number.MAX_SAFE_INTEGER }), claim));
});

test("invalid or newer ledgers, duplicated receipts and spending ahead of earnings are rejected", () => {
  const source = JSON.parse(exportRewards(transition(transition(fromLegacy({ balance: 90 }), claim), unlock)));
  for (const change of [
    x => x.version++, x => x.initial.balance = -1, x => x.initial.selectedTheme = "moon-fern",
    x => x.selectedTheme = "moon-fern", x => x.events.reverse(), x => x.events.push(x.events[0]),
    x => x.events[0].key = "achievement:water", x => x.events[1].amount = 0, x => x.elapsed = 100000,
    x => x.events[0].source = "", x => x.future = true, x => delete x.initial.dailyRewards,
  ]) {
    const broken = structuredClone(source);
    change(broken.ledger);
    assert.throws(() => parseRewards(JSON.stringify(broken)));
  }
});

test("only committed garden, plan and observation milestones qualify, never repeated care", () => {
  const visit = (id, date) => {
    const entry = newEntry(id, date);
    entry.payload.note = "PrivateNote";
    return entry;
  };
  const specimen = id => ({ id, payload: { gardenId: "home" } });
  const sources = { specimens: [], schedules: [], journal: [], careEvents: Array(100).fill({ action: "complete" }) };
  assert.deepEqual(earnedSources(sources), {});
  sources.specimens.push(specimen("ivy"), specimen("mint"));
  const check = scheduleDraft("ivy", "2025-01-01");
  check.payload.every = 2;
  sources.schedules.push(check);
  sources.journal.push(visit("ivy", "2025-01-01"), visit("ivy", "2025-01-01"), visit("mint", "2025-01-02"));
  assert.deepEqual(Object.keys(earnedSources(sources)), ["plant", "plan", "observation"]);
  const second = visit("ivy", "2025-01-02");
  sources.journal.push(second);
  const awards = earnedSources(sources);
  assert.equal(awards.growth, second.id);
  assert.deepEqual(Object.keys(awards), milestones.map(rule => rule.id));
  assert.ok(!JSON.stringify(awards).includes("PrivateNote"));
});
