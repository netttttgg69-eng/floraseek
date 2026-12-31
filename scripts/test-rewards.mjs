// Production files served from dist. Each case owns an isolated profile and synthetic records.
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { languages } from "../src/i18n/languages.js";
import { newSpecimen } from "../src/garden/records.js";
import { newEntry } from "../src/garden/journal.js";
import { FLOWERBUCKS_STORAGE_KEY as v1, LEDGER_KEY as live, STAGE_KEY as stage } from "../src/utils/flowerBucks.js";
import { replay, parseRewards, fromLegacy, exportRewards } from "../src/rewards/ledger.js";
import { errors, open, fits, visitGarden, backup, close, preview, download } from "./garden-browser.mjs";

const legacy = JSON.stringify({
  balance: 90, totalEarned: 330, selectedTheme: "moon-fern", unlockedThemes: ["meadow", "moon-fern"],
  dailyRewards: { claimedRewardIds: ["day-1"] }, settings: { activeRewardIntervalMs: 600000 },
});
const garden = {
  format: "floraseek-garden", version: 3,
  specimens: [{ id: "Ivy", payload: { ...newSpecimen("pothos").payload, nickname: "MyIvy", notes: "PrivateNote" } }],
  careSettings: [], careEvents: [], journalPhotos: [],
  schedules: [{ id: "water", payload: { specimenId: "Ivy", type: "water", label: "Soil", every: 1,
    unit: "weeks", scheduledOn: "2024-03-07", anchor: 29, snoozedUntil: "", sequence: 0, enabled: true } }],
  journal: ["2024-03-01", "2024-03-02"].map(on => {
    const { id, payload } = newEntry("Ivy", on);
    return { id, payload: { ...payload, note: "PrivateNote" } };
  }),
};

async function isolated(width, run) {
  const profile = await mkdtemp(join(tmpdir(), "floraseek-rewards-"));
  let context;
  try {
    context = await open(profile, width);
    return await run(context, await context.newPage());
  } finally {
    await context?.close();
    await rm(profile, { force: true, recursive: true });
  }
}

const read = (page, key) => page.evaluate(k => localStorage.getItem(k), key);
const state = async page => replay(parseRewards(await read(page, live)));
const section = (page, name) => page.locator('[data-section="' + name + '"]').click();
const show = page => page.locator(".flowerbuck-balance-button").press("Enter");
const choice = (page, index) => page.locator(".flowerbuck-theme-card").nth(index);
const review = page => page.locator(".reward-review .primary").click();
const expectTheme = (page, id) => page.waitForSelector('html[data-flower-theme="' + id + '"]');
const file = (page, data) => page.locator('.reward-activity input').setInputFiles({
  name: "rewards.json", mimeType: "application/json", buffer: Buffer.from(data),
});
async function seed(page) {
  await page.addInitScript(([key, raw]) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, raw);
  }, [v1, legacy]);
}
async function installGarden(page) {
  await backup(page).click();
  await preview(page, garden);
  await page.locator(".garden-backup .primary").click();
  await page.waitForSelector(".garden-tabs");
}
async function blockPublish(page) {
  await page.evaluate(key => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, value) {
      if (k === key) throw new DOMException("Full", "QuotaExceededError");
      return write.call(this, k, value);
    };
  }, live);
}

// Hold both requests behind a shared gate so both tabs act on the same old UI.
async function race(first, second, control) {
  await first.evaluate(key => new Promise(resolve => {
    navigator.locks.request(key, () => new Promise(release => {
      window.releaseLock = release;
      resolve();
    }));
  }), live);
  try {
    await Promise.all([first, second].map(page => control(page).evaluate(button => button.click())));
    await first.waitForFunction(async key =>
      (await navigator.locks.query()).pending.filter(lock => lock.name === key).length >= 2, live);
  } finally {
    await first.evaluate(() => window.releaseLock());
  }
  for (const tab of [first, second]) await tab.waitForSelector('.reward-content[aria-busy="false"]');
}

async function earn({ code, prefix }, width) {
  return isolated(width, async (context, page) => {
    await seed(page);
    // Exercise the fallback in a browser that can use IndexedDB without Web Locks.
    if (code === "fr") await page.addInitScript(() => Object.defineProperty(navigator, "locks", { value: undefined }));
    await visitGarden(page, prefix);
    await installGarden(page);
    await expectTheme(page, "moon-fern");
    await show(page);
    await choice(page, 1).waitFor();
    assert.ok(await choice(page, 1).isDisabled());
    await fits(page, "themes-" + code);
    await section(page, "achievements");
    assert.equal(await page.locator(".reward-rule .primary").count(), 0);
    await page.locator(".reward-enable").click();
    await fits(page, "review-" + code);
    await page.locator(".reward-review button").first().click();
    assert.equal(await read(page, live), null);
    assert.equal(await read(page, stage), null);
    await page.locator(".reward-enable").click();
    await review(page);
    const claims = page.locator(".reward-rule .primary");
    await claims.nth(3).waitFor();
    await fits(page, "milestones-" + code);
    const prior = await read(page, v1);
    assert.equal((await state(page)).balance, 90);
    if (code === "en") {
      const other = await context.newPage();
      await visitGarden(other, prefix);
      await show(other);
      await section(other, "achievements");
      await other.waitForSelector(".reward-rule .primary");
      await race(page, other, tab => tab.locator(".reward-rule .primary").first());
      assert.equal((await state(page)).balance, 120);
      for (const tab of [page, other]) await section(tab, "themes");
      await race(page, other, tab => choice(tab, 1));
      for (const tab of [page, other]) await expectTheme(tab, "sunset-bloom");
      assert.equal((await state(page)).balance, 0);
      assert.equal(parseRewards(await read(page, live)).events.length, 2);
      await other.close();
      await section(page, "achievements");
    } else {
      await claims.first().click();
      await section(page, "themes");
      await choice(page, 1).click();
      await expectTheme(page, "sunset-bloom");
      await section(page, "achievements");
    }
    await claims.nth(2).waitFor();
    for (let count = 3; count > 0; count--) {
      await claims.first().click();
      await claims.nth(count - 1).waitFor({ state: "detached" });
    }
    await page.locator(".reward-pause").click();
    await page.waitForSelector(".reward-paused");
    await section(page, "activity");
    await fits(page, "activity-" + code);
    const exporting = page.waitForEvent("download");
    await page.locator(".reward-activity button").first().click();
    const data = await readFile(await (await exporting).path(), "utf8");
    assert.doesNotMatch(data, /PrivateNote|MyIvy|Soil/);
    const ledger = parseRewards(data);
    assert.equal(ledger.events.length, 5);
    assert.equal(ledger.enabled, false);
    assert.equal(replay(ledger).balance, 90);
    assert.equal(await read(page, v1), prior);
    await page.keyboard.press("Escape");
    await page.waitForSelector(".flowerbuck-balance-button:focus");
    const plantData = await download(page);
    assert.equal(plantData.journal.length, 2);
    assert.equal(plantData.careEvents.length, 0);
    assert.doesNotMatch(JSON.stringify(plantData), /achievement:|flowerbucks/i);
    assert.equal(await read(page, live), data);
    console.log(code, width, "consent, four claims, spending, pause, backup separation and layout passed");
    return data;
  });
}

async function recover(data) {
  await isolated(390, async (_, page) => {
    await visitGarden(page, "");
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.balance === 10, v1);
    await show(page);
    await section(page, "activity");
    await file(page, '{"version":99}');
    await page.waitForSelector(".reward-content [role=alert]");
    assert.equal(await read(page, live), null);
    await blockPublish(page);
    for (const discard of [true, false]) {
      await file(page, data);
      await review(page);
      await page.waitForSelector(".reward-content [role=alert]");
      assert.ok(await read(page, stage));
      assert.equal(await read(page, live), null);
      const old = await read(page, v1);
      await page.reload();
      await show(page);
      await page.waitForSelector(".reward-review");
      if (discard) {
        await page.locator(".reward-review button").first().click();
        await section(page, "activity");
        assert.equal(await read(page, live), null);
        await blockPublish(page);
      } else {
        await review(page);
        await page.waitForSelector(".reward-review [tabindex]");
        await review(page);
        await expectTheme(page, "sunset-bloom");
        assert.equal(await read(page, live), data);
      }
      assert.equal(await read(page, stage), null);
      assert.equal(await read(page, v1), old);
    }
    await close(page);
    await installGarden(page);
    await show(page);
    await section(page, "achievements");
    await page.locator(".reward-pause").click();
    await page.waitForSelector(".reward-paused", { state: "detached" });
    await page.waitForSelector(".reward-rule .reward-amount svg");
    assert.equal(await page.locator(".reward-rule .reward-amount svg").count(), 4);
    assert.equal((await state(page)).balance, 90);
    await section(page, "themes");
    await blockPublish(page);
    await choice(page, 0).click();
    await page.waitForSelector(".reward-content [role=alert]");
    await expectTheme(page, "sunset-bloom");
    assert.equal((await state(page)).balance, 90);
    await close(page);
    await page.reload();
    await page.evaluate(key => localStorage.setItem(key, '{"version":99}'), live);
    await visitGarden(page, "");
    await show(page);
    await page.waitForSelector(".flowerbuck-panel [role=alert]");
    await close(page);
    await page.waitForSelector(".garden-card");
    assert.equal(await read(page, live), '{"version":99}');
    console.log("Restored device, interrupted import rollback and retry, failed writes and unknown data passed");
  });
}

// Both purchases are affordable when requested. Only one can commit.
await isolated(768, async (context, first) => {
  const second = await context.newPage();
  await first.addInitScript(([key, raw]) => localStorage.setItem(key, raw),
    [live, exportRewards(fromLegacy({ balance: 360 }))]);
  for (const page of [first, second]) {
    await visitGarden(page, "");
    await show(page);
    await choice(page, 3).waitFor();
    assert.ok(await choice(page, 3).isEnabled());
  }
  await race(first, second, tab => choice(tab, tab === first ? 2 : 3));
  const after = await state(first);
  assert.equal(after.balance, 360 - after.spent);
  assert.ok([240, 360].includes(after.spent));
  assert.equal(after.unlockedThemes.length, 2);
  const loser = after.spent === 240 ? second : first;
  await loser.waitForSelector(".reward-content [role=alert]");
  for (const page of [first, second]) await expectTheme(page, after.selectedTheme);
  console.log("Simultaneous competing theme purchases never overdraw the available balance");
});

for (const [i, language] of languages.entries()) {
  const data = await earn(language, [1440, 320, 390][i]);
  if (i === 0) await recover(data);
}
assert.deepEqual(errors, []);
