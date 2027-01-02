// Inspect the production build locally. The analytics stub queues calls in memory only.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { languages } from "../src/i18n/languages.js";
import { backup, errors, fits, open, origin, visitGarden } from "./garden-browser.mjs";

async function focused(locator) {
  await locator.waitFor();
  assert.ok(await locator.evaluate(node => node === document.activeElement), String(locator));
}

async function inside(locator) {
  const rect = await locator.boundingBox();
  assert.ok(rect && rect.x >= -1 && rect.x + rect.width <= locator.page().viewportSize().width + 1,
    String(locator) + " " + JSON.stringify(rect));
}

async function semantics(page, modal = false) {
  const client = await page.context().newCDPSession(page);
  const { nodes } = await client.send("Accessibility.getFullAXTree");
  await client.detach();
  const visible = nodes.filter(node => !node.ignored);
  const roles = name => visible.filter(node => node.role.value === name);
  for (const role of ["button", "link", "searchbox", "textbox", "navigation", "dialog"]) {
    assert.ok(roles(role).every(node => node.name?.value.trim()), page.url() + " unnamed " + role);
  }
  if (modal) {
    assert.equal(roles("dialog").length, 1);
    assert.equal(roles("navigation").length, 0, "Background navigation should be inert");
  } else {
    assert.equal(roles("main").length, 1);
    assert.equal(roles("heading").filter(h => h.properties.some(p => p.name === "level" && p.value.value === 1)).length, 1, page.url());
  }
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0, "Reduced motion");
}

async function discovery(context, { prefix, code }) {
  const page = await context.newPage();
  await page.route(origin + "/api/medium", route => route.fulfill({ json: { articles: [], expiresAt: Date.now() + 60000 } }));
  await page.setViewportSize({ width: 320, height: 790 });
  for (const route of ["/", "/finder", "/plants/pothos", "/find-my-plant", "/compare", "/floraview", "/blog"]) {
    await page.goto(prefix + route);
    await page.waitForSelector("html[data-flower-theme]");
    await semantics(page);
    await fits(page, code + "-" + (route.slice(1).replaceAll("/", "-") || "home"));
    if (route === "/") {
      for (const width of [320, 390, 608]) {
        await page.setViewportSize({ width, height: 790 });
        const heading = await page.locator(".hero-intro").boundingBox();
        const leaf = await page.locator(".hero-emblem").boundingBox();
        assert.ok(heading.x + heading.width <= leaf.x, code + " leaf overlaps headline at " + width);
      }
      await page.setViewportSize({ width: 320, height: 790 });
    }
  }
  await page.close();
  console.log(code, "discovery, profile, quiz, comparison, FloraView and blog landmarks and controls passed");
}

async function keyboardChanges(context, { prefix, code }) {
  const page = await context.newPage();
  await page.goto(prefix + "/find-my-plant");
  await page.waitForSelector("html[data-flower-theme] .quiz-option");
  const progress = page.locator(".quiz-progress > span");
  const question = page.locator(".quiz-question h2");
  for (const action of ["last", "first"]) {
    const step = await progress.innerText();
    await page.locator(".quiz-actions button")[action]().press("Enter");
    await focused(question);
    const next = await progress.innerText();
    assert.notEqual(next, step);
    assert.ok(await page.getByRole("heading", { name: next }).and(question).count(), code + " missing step in focused question");
  }

  const seedComparison = () => page.evaluate(() => localStorage.setItem("floraseek-comparison",
    JSON.stringify(["pothos", "snake-plant", "amsonia-tabernaemontana"])));
  await seedComparison();
  await page.goto(prefix + "/compare");
  const region = page.locator(".comparison-scroller");
  const buttons = region.locator(".comparison-remove");
  await buttons.first().waitFor();
  assert.equal(await buttons.count(), 3);
  for (const [width, height] of [[320, 710], [667, 320], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const scale of [100, 200]) {
      await page.evaluate(size => { document.documentElement.style.fontSize = size + "%"; }, scale);
      await region.focus();
      const controls = region.locator("thead :is(button, a)");
      const count = await controls.count();
      assert.equal(count, 6);
      for (let i = 0; i < count * 2 - 1; i++) {
        await page.keyboard.press(i < count ? "Tab" : "Shift+Tab");
        const control = controls.nth(i < count ? i : count * 2 - i - 2);
        await focused(control);
        if (i === 0) {
          // Keep the entire outline on the opaque control, away from the photograph.
          assert.ok(await buttons.first().evaluate(el => {
            const style = getComputedStyle(el);
            return el.matches(":focus-visible") && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2 &&
              parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth) < 0;
          }), code + " comparison focus ring overlaps the photo");
        }
        assert.ok(await control.evaluate(el => {
          const rect = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
        }), `${code} ${width}px ${scale}% comparison focus obscured at step ${i}`);
      }
    }
  }
  await buttons.nth(1).press("Enter");
  await focused(buttons.nth(1));
  await buttons.last().press("Enter");
  await focused(buttons.first());
  const single = {
    en: "1 plant selected for comparison",
    fr: "1 plante sélectionnée pour la comparaison",
    "zh-Hans": "已选择 1 种植物进行对比",
  };
  assert.equal(await page.locator(".desktop-nav").getByRole("link", { name: single[code] }).count(), 1,
    code + " singular comparison link");
  await buttons.first().press("Enter");
  const emptyHeading = page.locator(".compare-page .empty-state > h2");
  await focused(emptyHeading);
  await seedComparison();
  await page.reload();
  await buttons.first().waitFor();
  await page.locator(".compare-page .page-heading-actions button").press("Enter");
  await focused(emptyHeading);
  await page.close();
  console.log(code, "quiz step labels, comparison focus visibility, removal and clear passed");
}

async function navigation(page, { prefix, code }) {
  await visitGarden(page, prefix);
  assert.equal(await page.locator("html").getAttribute("lang"), code);
  await semantics(page);
  await page.keyboard.press("Tab");
  const skip = page.locator(".skip-link");
  await focused(skip);
  await inside(skip);
  assert.ok((await skip.boundingBox()).y >= 0);
  assert.equal((await skip.innerText()) === "Skip to main content", code === "en");
  await page.keyboard.press("Enter");
  await focused(page.locator("#main-content"));
  await page.keyboard.press("Tab");
  await focused(backup(page));
  await page.keyboard.press("Enter");
  await page.locator(".garden-backup").waitFor();
  await semantics(page, true);
  await page.keyboard.press("Escape");
  await focused(backup(page));

  // Equivalent layout widths for 1280px at 200% and 400%, plus phone and tablet widths.
  for (const width of [1440, 768, 640, 390, 320]) {
    await page.setViewportSize({ width, height: width === 640 ? 450 : 790 });
    await fits(page, "garden-" + code + "-" + width);
    const language = page.locator(".language-selector button");
    await language.press("ArrowDown");
    await focused(page.locator(".language-selector [aria-current=true]"));
    await inside(page.locator("#site-languages"));
    await page.keyboard.press("Escape");
    await focused(language);
    if (width === 1440) continue;

    const search = page.locator('[aria-controls="mobile-search-panel"]');
    const openLabel = await search.getAttribute("aria-label");
    await search.press("Enter");
    await focused(page.locator("#mobile-search-panel input"));
    assert.notEqual(await search.getAttribute("aria-label"), openLabel);
    await page.keyboard.type("pothos");
    await page.locator(".mobile-search .search-results").waitFor();
    await page.keyboard.press("Escape");
    await focused(search);
    assert.equal(await search.getAttribute("aria-expanded"), "false");

    const menu = page.locator('[aria-controls="mobile-navigation"]');
    await menu.tap();
    await focused(page.locator("#mobile-navigation a").first());
    await fits(page, "menu-" + code + "-" + width);
    await page.keyboard.press("Escape");
    await focused(menu);
    await menu.press("Enter");
    await focused(page.locator("#mobile-navigation a").first());
    await page.keyboard.press("Shift+Tab");
    await focused(menu);
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    await backup(page).tap();
    await page.locator(".garden-backup").waitFor();
    await fits(page, "backup-" + code + "-" + width);
    await page.locator(".fs-dismiss").tap();
  }
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
  assert.equal(await page.evaluate(() => visualViewport.scale), 2);
  await backup(page).tap();
  await page.locator(".garden-backup").waitFor();
  await page.keyboard.press("Escape");
  await client.detach();
  console.log(code, "landmarks, named controls, keyboard, touch, reduced motion, reflow and 2x visual zoom passed");
}

async function privacy(context, { prefix }) {
  const page = await context.newPage();
  await page.goto(prefix + "/saved-plants?x=test#%[");
  await page.waitForSelector("html[data-flower-theme]");
  await semantics(page);
  assert.equal(await page.evaluate(() => typeof window.va), "undefined");
  await page.goto(prefix + "/finder?q=test#%[");
  await page.waitForFunction(() => window.vaq?.some(([type]) => type === "beforeSend"));
  const result = await page.evaluate(prefix => {
    const filter = window.vaq.find(([type]) => type === "beforeSend")[1];
    const visit = path => filter({ type: "pageview", url: location.origin + prefix + path, extra: "omit" });
    return [visit("/finder?q=test#room"), visit("/saved-plants?q=test"), visit("/my-garden#entry"), visit("/404")];
  }, prefix);
  assert.deepEqual(result, [{ type: "pageview", url: origin + prefix + "/finder" }, null, null, null]);
  await page.locator('.desktop-nav a[href$="/my-garden"]').click();
  await page.locator(".garden-empty").waitFor();
  assert.equal(await page.evaluate(() => window.vaq.find(([type]) => type === "beforeSend")[1]({
    type: "event", url: location.href,
  })), null);
  await page.close();
}

const profile = await mkdtemp(join(tmpdir(), "floraseek-release-"));
let context;
try {
  context = await open(profile, 1440);
  context.setDefaultTimeout(15000);
  for (const locale of languages) {
    const page = await context.newPage();
    await navigation(page, locale);
    await page.close();
    await privacy(context, locale);
    await discovery(context, locale);
    await keyboardChanges(context, locale);
  }
  for (const [name, value] of [["globalPrivacyControl", true], ["doNotTrack", "1"]]) {
    const page = await context.newPage();
    await page.addInitScript(([name, value]) => Object.defineProperty(navigator, name, { value }), [name, value]);
    await page.goto("/finder");
    await page.waitForSelector("html[data-flower-theme]");
    assert.equal(await page.evaluate(() => typeof window.va), "undefined");
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log("Public URL filtering, opt-outs and direct and client-side private routes passed.");
} finally {
  await context?.close();
  await rm(profile, { recursive: true, force: true });
}
