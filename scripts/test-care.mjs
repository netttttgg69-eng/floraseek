// Local production build, synthetic v1 garden and disposable browser profiles.
// Replace notifications before app code runs. Never request real OS permissions.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { languages } from "../src/i18n/languages.js";
import { newSpecimen } from "../src/garden/records.js";
import { errors, open, fits, visitGarden, card, tabs, backup, close, download, preview } from "./garden-browser.mjs";

const seed = {
  version: 1, format: "floraseek-garden",
  specimens: ["Orchid", "Ivy"].map(id => ({
    id, payload: { ...newSpecimen("tradescantia-zebrina").payload, nickname: id, notes: "PrivateNote" },
  })),
};
const checks = page => page.locator(".care-check");
const care = page => card(page, "Ivy").locator(".garden-care");
const tools = page => page.locator(".care-tools button");
const queue = page => page.locator(".care-queue");
const form = page => page.locator(".care-dialog form");
const save = page => form(page).locator('[type="submit"]').press("Enter");
const dates = page => page.locator(".care-row time").evaluateAll(nodes => nodes.map(node => node.dateTime));
const clickAction = (page, n) => checks(page).first().locator(".garden-actions button").nth(n).tap();
const field = (page, name) => form(page).locator('[name="' + name + '"]');

async function visit(context, prefix, permission) {
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date("2025-01-31T12:00:00"));
  await page.addInitScript(choice => {
    window.alertLog = { requests: 0, titles: [] };
    window.Notification = choice === "unavailable" ? undefined : class {
      static permission = "default";
      static async requestPermission() {
        window.alertLog.requests++;
        this.permission = choice;
        return choice;
      }
      constructor(title) { window.alertLog.titles.push(title); }
      close() {}
    };
  }, permission);
  await visitGarden(page, prefix);
  return page;
}

async function restore(page, data) {
  await backup(page).click();
  await preview(page, data);
  await page.locator(".garden-backup .primary").click();
  await page.waitForSelector(".garden-tabs");
}

async function exercise({ code, prefix }, width) {
  const profile = await mkdtemp(join(tmpdir(), "floraseek-care-"));
  let context;
  try {
    context = await open(profile, width);
    let page = await visit(context, prefix, "denied");
    await restore(page, seed);
    assert.equal((await download(page)).version, 1);
    await queue(page).locator("summary").press("Enter");
    assert.deepEqual(await dates(page), []);
    await care(page).press("Enter");
    await tools(page).first().click();
    await page.locator(".care-evidence a").waitFor();
    assert.equal(await page.locator(".care-evidence p").count(), 1);
    assert.equal(await field(page, "every").inputValue(), "");
    await page.locator(".care-example").click();
    assert.equal(await field(page, "every").inputValue(), "3");
    await form(page).locator(".secondary").last().click();
    await tools(page).nth(2).tap();
    await field(page, "season").selectOption("winter");
    await save(page);
    await tools(page).first().tap();
    await page.locator(".care-evidence p").filter({ hasText: " · " }).waitFor();
    assert.equal(await page.locator(".care-evidence a").count(), 1);
    assert.equal(await field(page, "scheduledOn").inputValue(), "2025-01-31");
    await field(page, "every").fill("1");
    await field(page, "unit").selectOption("months");
    await fits(page, code + "-care-form");
    await save(page);
    await checks(page).waitFor();
    assert.equal(await checks(page).count(), 1);
    await fits(page, code + "-care-checks");
    await page.keyboard.press("Escape");
    await page.waitForSelector(".garden-care:focus");
    assert.deepEqual(await dates(page), ["2025-01-31"]);
    assert.equal(await page.evaluate(() => window.alertLog.requests), 0);
    await page.locator(".care-alerts button").tap();
    assert.deepEqual(await page.evaluate(() => window.alertLog), { requests: 1, titles: [] });
    await fits(page, code + "-care-queue");
    await page.locator(".care-row").tap();
    await clickAction(page, 1);
    await page.waitForSelector('.care-check time[datetime="2025-02-01"]');
    await tools(page).nth(1).click();
    assert.equal(await page.locator(".care-history li").count(), 0);
    await page.locator(".garden-return").click();
    await clickAction(page, 3);
    await page.waitForSelector('.care-check time[datetime="2025-01-31"]');
    await clickAction(page, 1);
    await page.waitForSelector('.care-check time[datetime="2025-02-01"]');
    await clickAction(page, 0);
    await checks(page).locator(".primary").tap();
    await page.waitForSelector('.care-check time[datetime="2025-02-28"]');
    await clickAction(page, 0);
    await checks(page).locator(".garden-actions .secondary").click();
    await page.waitForSelector('.care-check time[datetime="2025-02-28"]');
    await clickAction(page, 2);
    await checks(page).locator(".primary").tap();
    await page.waitForSelector('.care-check time[datetime="2025-03-31"]');
    await tools(page).nth(1).click();
    await page.locator(".care-history li").nth(1).waitFor();
    await fits(page, code + "-care-history");
    await page.locator(".garden-return").click();
    await tools(page).last().click();
    await page.locator(".care-row").waitFor({ state: "detached" });
    await close(page);
    await page.waitForSelector(".care-queue summary:focus");
    const paused = await download(page);
    assert.equal(paused.version, 2);
    assert.deepEqual(paused.careSettings[0].payload, { specimenId: "Ivy", paused: true, season: "winter", growth: "" });
    assert.deepEqual(paused.careEvents.map(e => e.payload.action), ["complete", "skip"]);
    assert.equal(paused.careEvents[0].payload.due, "2025-02-01");
    assert.equal(paused.schedules[0].payload.scheduledOn, "2025-03-31");
    await context.close();

    context = await open(profile, width);
    page = await visit(context, prefix, "granted");
    assert.deepEqual(await download(page), paused);
    await care(page).click();
    await tools(page).last().click();
    await page.locator(".care-check .garden-actions").waitFor();
    for (const [type, label] of [["feed", ""], ["other", "Inspect leaves"]]) {
      await tools(page).first().tap();
      await field(page, "type").selectOption(type);
      await field(page, "label").fill(label);
      await page.locator(".care-example").tap();
      await save(page);
      await form(page).waitFor({ state: "detached" });
    }
    assert.equal(await checks(page).count(), 3);
    await close(page);
    await queue(page).locator("summary").click();
    assert.deepEqual(await dates(page), ["2025-01-31", "2025-01-31", "2025-03-31"]);
    await page.locator(".care-alerts button").tap();
    await page.waitForFunction(() => window.alertLog.titles.length === 1);
    await page.locator(".care-alerts button").tap();
    await page.locator(".care-alerts button").tap();
    const log = await page.evaluate(() => window.alertLog);
    assert.equal(log.requests, 1);
    assert.equal(log.titles.length, 1);
    assert.doesNotMatch(log.titles[0], /Ivy|Inspect leaves|PrivateNote/);
    const other = await visit(context, prefix, "unavailable");
    await queue(other).locator("summary").click();
    assert.ok(await other.locator(".care-alerts button").isDisabled());
    await care(page).click();
    await care(other).click();
    for (const tab of [page, other]) {
      await checks(tab).filter({ hasText: "Inspect leaves" }).locator(".care-line button").click();
    }
    await field(page, "label").fill("My draft");
    await field(other, "label").fill("Review leaves");
    await field(other, "enabled").uncheck();
    await save(other);
    await form(page).locator("[role=alert]").waitFor();
    assert.equal(await field(page, "label").inputValue(), "My draft");
    assert.ok(await form(page).locator('[type="submit"]').isDisabled());
    await close(page);
    await other.close();
    assert.deepEqual(await dates(page), ["2025-01-31", "2025-03-31"]);
    await card(page, "Ivy").locator("button").last().click();
    await card(page, "Ivy").waitFor({ state: "detached" });
    assert.deepEqual(await dates(page), []);
    await tabs(page).last().click();
    await card(page, "Ivy").locator("button").last().click();
    await page.locator(".care-row").first().waitFor();
    await tabs(page).first().click();
    const file = await download(page);
    assert.equal(file.careEvents.length, 2);
    assert.equal(file.schedules.length, 3);
    assert.equal(file.schedules.filter(s => !s.payload.enabled).length, 1);
    await context.close();

    context = await open(join(profile, "restore"), width);
    page = await visit(context, prefix, "denied");
    await restore(page, file);
    const restored = await download(page);
    for (const key of ["specimens", "careSettings", "schedules", "careEvents"]) {
      const sort = rows => rows.slice().sort((a, b) => a.id.localeCompare(b.id));
      assert.deepEqual(sort(restored[key]), sort(file[key]));
    }
    await backup(page).click();
    await preview(page, file);
    await page.locator(".garden-backup [role=status]").waitFor();
    assert.equal(await page.locator(".garden-backup .primary").count(), 0);
    await preview(page, { ...file, careEvents: [] });
    await page.locator(".garden-backup [role=alert]").waitFor();
    await close(page);
    await care(page).tap();
    await page.locator('.care-check:has(time[datetime="2025-03-31"]) .garden-actions button').first().tap();
    await checks(page).locator(".primary").tap();
    await page.waitForSelector('.care-check time[datetime="2025-04-30"]');
    await close(page);
    assert.equal((await download(page)).careEvents.length, 3);
    console.log(code, width, "care actions, conditions, alerts, conflict, archive, restart and v1/v2 restore passed");
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
  }
}

for (const [i, locale] of languages.entries()) await exercise(locale, [1440, 320, 390][i]);
assert.deepEqual(errors, []);
