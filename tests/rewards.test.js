import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { activate, discard, pendingPreview, preview, readWallet } from "../src/rewards/wallet.js";
import { FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY } from "../src/utils/flowerBucks.js";
import test from "node:test";
import { fromLegacy, replay, transition, exportRewards, parseRewards, milestones } from "../src/rewards/ledger.js";
import { earnedSources } from "../src/rewards/eligibility.js";
import { startActivity } from "../src/rewards/activity.js";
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


function memory(raw) {
  const store = new Map([[FLOWERBUCKS_STORAGE_KEY, raw]]);
  return {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: key => store.delete(key),
  };
}

test("staging is consent-only, source checked and recoverable on either side of publication", () => {
  const original = ' { "balance": 170, "dailyRewards":{"claimedRewardIds":["day-1"]} } ';
  const storage = memory(original);
  const plan = preview(readWallet(storage));
  assert.equal(storage.getItem(STAGE_KEY), null);
  storage.setItem(FLOWERBUCKS_STORAGE_KEY, original + " ");
  assert.throws(() => activate(storage, plan), { name: "StaleReward" });
  storage.setItem(FLOWERBUCKS_STORAGE_KEY, original);
  const write = storage.setItem;
  storage.setItem = (key, value) => {
    if (key === LEDGER_KEY) throw new DOMException("Quota", "QuotaExceededError");
    write(key, value);
  };
  assert.throws(() => activate(storage, plan), { name: "QuotaExceededError" });
  const interrupted = readWallet(storage);
  assert.equal(interrupted.ledger, null);
  assert.equal(interrupted.state.balance, 170);
  assert.deepEqual(pendingPreview(interrupted), plan);
  assert.equal(discard(storage, interrupted.pending).pending, null);
  assert.equal(storage.getItem(FLOWERBUCKS_STORAGE_KEY), original);
  assert.throws(() => activate(storage, plan));
  storage.setItem = write;
  storage.removeItem = () => { throw new Error("Interrupted cleanup"); };
  const result = activate(storage, pendingPreview(readWallet(storage)));
  assert.equal(result.state.balance, 170);
  assert.deepEqual(readWallet(storage), result);
  assert.throws(() => activate(storage, plan), { name: "StaleReward" });
  assert.equal(storage.getItem(FLOWERBUCKS_STORAGE_KEY), original);
});

test("restoring rewards on a new device neither adds its old balance nor permits replay or replacement", () => {
  const existing = transition(transition(fromLegacy({ balance: 190 }), claim), unlock);
  const file = exportRewards(existing);
  const device = memory('{"balance":10}');
  const proposal = preview(readWallet(device), file);
  const imported = activate(device, proposal);
  assert.equal(imported.state.balance, 100);
  assert.equal(imported.state.selectedTheme, "sunset-bloom");
  assert.equal(transition(imported.ledger, claim), imported.ledger);
  assert.equal(transition(imported.ledger, unlock), imported.ledger);
  assert.throws(() => preview(readWallet(device), file));
  assert.throws(() => activate(device, proposal));
  assert.equal(device.getItem(LEDGER_KEY), file);
  assert.equal(device.getItem(FLOWERBUCKS_STORAGE_KEY), '{"balance":10}');
});

test("newer data, malformed sources and staging corruption never publish or replace original bytes", () => {
  const store = memory('{"balance":30}');
  const plan = preview(readWallet(store));
  const write = store.setItem;
  store.setItem = (key, value) => write(key, key === STAGE_KEY ? "invalid" : value);
  assert.throws(() => activate(store, plan));
  assert.equal(store.getItem(LEDGER_KEY), null);
  assert.throws(() => discard(store, "invalid"));
  write(LEDGER_KEY, '{"version":9}');
  assert.throws(() => readWallet(store));
  assert.throws(() => activate(store, plan));
  assert.equal(store.getItem(LEDGER_KEY), '{"version":9}');
  for (const input of ['{"balance":"123"}', '{"version":3}', "null", "{"]) {
    assert.throws(() => readWallet(memory(input)));
  }
});

test("reward controls, theme names, rules, notices and variables have both translations", async () => {
  const read = path => readFile(new URL("../src/" + path, import.meta.url), "utf8");
  const texts = FLOWERBUCK_THEMES.flatMap(theme => [theme.name, theme.description]);
  const internal = ["InsufficientFunds", "StaleReward", "NotEligible", "InvalidRewardData", "FlowerBucks"];
  for (const path of ["components/FlowerBuckDisplay.jsx", "rewards/RewardPanel.jsx", "rewards/Themes.jsx", "rewards/ledger.js"]) {
    for (const [, key] of (await read(path)).matchAll(/"([A-Z{][^"\n]*)"/g)) {
      if (!internal.includes(key)) texts.push(key);
    }
  }
  const variables = text => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const locale of ["fr", "zh-Hans"]) {
    const dictionary = {};
    for (const part of ["interface", "site-info"]) {
      Object.assign(dictionary, JSON.parse(await read("i18n/catalogs/" + locale + "/" + part + ".json")));
    }
    for (const key of texts) {
      assert.ok(dictionary[key], locale + " " + key);
      assert.deepEqual(variables(dictionary[key]), variables(key));
    }
  }
});

test("browsing uses monotonic active time across clock changes, suspension and input gaps", t => {
  let now = 0;
  let wall = 1_700_000_000_000;
  let tick;
  const tab = new EventTarget();
  const doc = new EventTarget();
  tab.setInterval = callback => { tick = callback; return 1; };
  tab.clearInterval = () => { tick = undefined; };
  doc.visibilityState = "visible";
  doc.hasFocus = () => true;
  globalThis.document = doc;
  globalThis.window = tab;
  t.after(() => { delete globalThis.document; delete globalThis.window; });
  t.mock.method(performance, "now", () => now);
  t.mock.method(Date, "now", () => wall);
  let ledger = fromLegacy({ activeMilliseconds: 55000, settings: { inactivityTimeoutMs: 10000 } });
  const read = () => ({ state: replay(ledger), ledger, pending: null });
  const stop = startActivity(read, action => { ledger = transition(ledger, action); });
  const advance = ms => { now += ms; tick(); };
  wall += 86400000;
  advance(5000);
  wall -= 2 * 86400000;
  advance(5000);
  assert.equal(read().state.balance, 10);
  assert.equal(ledger.elapsed, 10000);
  advance(5000); // idle
  tab.dispatchEvent(new Event("keydown"));
  advance(3600000); // suspended
  doc.visibilityState = "hidden";
  doc.dispatchEvent(new Event("visibilitychange"));
  advance(5000);
  doc.visibilityState = "visible";
  doc.dispatchEvent(new Event("visibilitychange"));
  doc.hasFocus = () => false;
  advance(5000);
  assert.equal(ledger.elapsed, 10000);
  doc.hasFocus = () => true;
  tab.dispatchEvent(new Event("focus"));
  advance(5000);
  assert.equal(ledger.elapsed, 15000);
  assert.equal(ledger.sequence, 3);
  stop();
  assert.equal(tick, undefined);
});
