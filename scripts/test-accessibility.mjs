// Local production files only. These checks supplement physical device and speech tests.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import axe from "axe-core";
import { languages } from "../src/i18n/languages.js";
import { backup, errors, open, origin } from "./garden-browser.mjs";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const violations = [];
const review = new Set();
let scanned = 0;
let resized = 0;

async function scan(page, label) {
  const report = await page.evaluate(async values => {
    await document.fonts.ready;
    const result = await window.axe.run({
      runOnly: { type: "tag", values }, resultTypes: ["violations"],
    });
    return {
      issues: result.violations.map(rule => [rule.id, rule.nodes[0].target, rule.nodes[0].failureSummary]),
      incomplete: result.incomplete.map(rule => rule.id),
    };
  }, tags);
  for (const issue of report.issues) violations.push([label, ...issue]);
  for (const rule of report.incomplete) review.add(rule);
  scanned++;
}

async function resize(page, label) {
  const original = page.viewportSize();
  for (const [width, height, percent] of [
    [320, 560, 100], [390, 844, 100], [667, 320, 100], [320, 640, 150],
    [320, 640, 200], [390, 844, 200], [667, 320, 200],
  ]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(size => {
      const root = document.documentElement;
      root.style.fontSize = size + "%";
      const problems = [];
      // Mobile innerWidth can grow to include the overflow it should detect.
      if (root.scrollWidth > root.clientWidth + 1) problems.push("page");
      for (const el of document.querySelectorAll(".nav, main h1, main h2, button, summary")) {
        if (el.clientWidth && el.scrollWidth > el.clientWidth + 3) problems.push(el.className || el.localName);
      }
      return problems;
    }, percent);
    assert.deepEqual(overflow, [], label + " " + width + "px at " + percent + "% text");
    resized++;
  }
  await page.evaluate(() => document.documentElement.style.removeProperty("font-size"));
  await page.setViewportSize(original);
}

// A Safari pointer click can open a dialog without focusing the trigger first.
async function openDialog(button) {
  await button.evaluate(node => node.click());
  await button.page().locator("dialog[open]").waitFor();
}

async function dismiss(button) {
  const page = button.page();
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "detached" });
  await button.evaluate(node => {
    if (document.activeElement !== node) throw Error("Lost dialog trigger " + node.textContent);
  });
}

async function check({ code, prefix }, width) {
  const profile = await mkdtemp(join(tmpdir(), "flora-accessibility-"));
  let context;
  try {
    context = await open(profile, width);
    context.setDefaultTimeout(18000);
    const page = await context.newPage();
    await page.route(origin + "/api/medium", r => r.fulfill({ json: { articles: [], expiresAt: Date.now() + 60000 } }));
    const label = code + " " + width;
    for (const route of ["/my-garden", "/", "/finder", "/plants/amsonia-tabernaemontana", "/find-my-plant",
      "/floraview", "/blog", "/about", "/contact", "/saved-plants", "/compare"]) {
      await page.goto(prefix + route);
      await page.locator("html[data-flower-theme] main h1").first().waitFor();
      if (route === "/my-garden") await page.locator(".garden-empty").waitFor();
      if (route === "/floraview") await page.locator(".fv-sample").first().waitFor();
      if (route === "/blog") {
        await page.getByRole("group", { name: /\S/ }).and(page.locator(".blog-category-filters")).waitFor();
      }
      if (route === "/saved-plants") await page.locator(".plant-card .plant-title-link").waitFor();
      await page.addScriptTag({ content: axe.source });
      await scan(page, label + route);
      if (route === "/about") {
        const targets = page.locator(".photo-credits li > a");
        assert.ok(await targets.count());
        // Include offscreen credits deferred by content-visibility.
        const small = await targets.evaluateAll(links => links.filter(link => {
          const box = link.getBoundingClientRect();
          return box.width < 24 || box.height < 24;
        }).map(link => link.pathname));
        assert.deepEqual(small, [], label + " credit profile targets");
      }
      if (width < 500) await resize(page, label + route);

      if (route === "/my-garden") {
        const opener = backup(page);
        await openDialog(opener);
        await scan(page, label + " backup");
        await dismiss(opener);
        const doctor = page.locator("header .garden-doctor");
        await openDialog(doctor);
        await page.locator(".doctor-form").waitFor();
        await scan(page, label + " doctor");
        await dismiss(doctor);
        const add = page.locator(".garden-empty .primary");
        await openDialog(add);
        await page.locator(".garden-dialog input[type=search]").fill("Amsonia");
        const result = page.locator(".garden-options button");
        assert.equal(await result.count(), 1);
        const name = await result.locator("span > i").evaluate(i => i.parentElement.firstChild.textContent);
        assert.equal(await result.getByRole("img").count(), 0);
        assert.equal(await page.getByRole("button", { name: name + " Amsonia tabernaemontana", exact: true }).count(), 1);
        // Escape in a non-empty native search field clears the query first.
        await result.focus();
        await dismiss(add);
      }
      if (route.startsWith("/plants/")) {
        await page.locator(".profile-save-button").click();
        await page.locator(".profile-compare-button").click();
        await page.locator(".profile-actions .garden-link").click();
        const form = page.locator(".garden-form");
        await form.waitFor();
        await scan(page, label + " new plant");
        await form.locator('[name="nickname"]').fill("Window A");
        await page.setViewportSize({ width: 667, height: 320 });
        assert.equal(await form.locator('[name="nickname"]').inputValue(), "Window A");
        await form.locator('[type="submit"]').click();
        await page.setViewportSize({ width, height: 890 });
        await page.locator(".garden-card").waitFor();
        await scan(page, label + " populated garden");
        for (const kind of ["care", "journal"]) {
          const opener = page.locator(".garden-card .garden-" + kind);
          await openDialog(opener);
          await page.locator("." + kind + "-dialog .primary").first().waitFor();
          await scan(page, label + " " + kind);
          await dismiss(opener);
        }
      }
    }
    console.log(label, "checked");
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
  }
}

await check(languages[0], 1440);
for (const language of languages) await check(language, language.code === "fr" ? 320 : 390);
console.log("axe", axe.version, scanned, "states,", resized, "reflow checks. Manual review flags", [...review].sort());
assert.deepEqual(errors, []);
assert.deepEqual(violations, []);
